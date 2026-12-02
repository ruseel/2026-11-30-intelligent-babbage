(ns bench.run
  "Run tasks through pi RPC and write a run directory the TS grader reads.

  Layout (same as the TS path, packages/samsung-bench/runs/<id>/):
    meta.json                      the plan: run id, adapter, suite, task ids, model, config
    transcripts/<taskId>.json      one transcript per task (see bench.transcript)
    sessions/<taskId>/*.jsonl      pi's own session log (bb only)
    stderr/<taskId>.log, stats/<taskId>.json   pi's stderr and the extension's samsung.com request counts (bb only)
  Grading (grades.json, eval.json) is added by bench.grade.

  Data shape — opts (a map, shared by every function here):
    {:repo \"/path/to/repo\"          repo root (default \".\"); the extension is <repo>/scripts/pi-samsung-ext.ts
     :runs-dir \".../runs\"           default <repo>/packages/samsung-bench/runs
     :provider \"fireworks\" :model \"accounts/fireworks/models/deepseek-v4p1-flash-1017\"
     :timeout-ms 180000 :concurrency 2
     :pi-cmd [\"bb\" \"fake_pi.clj\" ...]   replaces `pi <args>` entirely (tests)}

  REPL
    (def opts {:repo \".\"})
    (def task (first (bench.task/load-suite \"packages/samsung-bench\" \"kr\" [\"k01\"])))
    (ask-task! \"scratch\" task opts)          ; => transcript map, nothing written
    (run-suite! \"my-run\" [task] opts)        ; writes meta.json + transcripts/"
  (:require [babashka.process :as p]
            [bench.rpc :as rpc]
            [bench.transcript :as transcript]
            [cheshire.core :as json]
            [clojure.java.io :as io]
            [clojure.string :as str])
  (:import (java.time Instant)))

(defn runs-dir [{:keys [repo runs-dir] :or {repo "."}}]
  (or runs-dir (str (io/file repo "packages/samsung-bench/runs"))))

(defn adapter-name [{:keys [provider model] :or {provider rpc/default-provider model rpc/default-model}}]
  (str "pi-rpc:" provider "/" model))

(defn- write-json! [file data]
  (io/make-parents file)
  (spit file (json/generate-string data {:pretty true})))

(defn- git-sha [repo]
  (let [{:keys [exit out]} (try (p/shell {:dir repo :out :string :err :string :continue true} "git" "rev-parse" "HEAD")
                                (catch Exception _ {:exit 1}))]
    (when (zero? exit) (str/trim out))))

(defn run-meta
  "Data shape — meta: runs/<id>/meta.json. `:status` is \"running\" until the run ends."
  [run-id tasks suite {:keys [provider model timeout-ms concurrency repo] :or {provider rpc/default-provider model rpc/default-model timeout-ms 180000 concurrency 2} :as opts}]
  (let [sha (git-sha (or repo "."))]
   (cond-> {:runId run-id
           :adapter (adapter-name opts)
           :suite suite
           :tasks (mapv :id tasks)
           :repeats 1
           :createdAt (str (Instant/now))
           :status "running"
           :provider provider
           :model model
           :config {:concurrency concurrency :timeoutMs timeout-ms :cacheScope "task"
                    :samsung {:ratePerSec 4 :burst 12 :maxConcurrent 4 :retries 2}
                    :env {}
                    :harness "pi-rpc (bb)"}}
     sha (assoc :gitSha sha))))

(defn prepare-run-dir!
  "Create <runs-dir>/<run-id>/transcripts and return the run dir. Refuses an id that already has results unless `overwrite?`."
  [dir run-id overwrite?]
  (let [root (io/file dir run-id)
        used? (or (.exists (io/file root "meta.json")) (.exists (io/file root "grades.json"))
                  (some-> (.list (io/file root "transcripts")) seq))]
    (when used?
      (when-not overwrite?
        (throw (ex-info (str "run id \"" run-id "\" already has results in " root ": pick a new --run-id or pass --overwrite") {:run-id run-id})))
      (doseq [d ["transcripts" "sessions" "stderr" "stats"] f (reverse (file-seq (io/file root d)))] (io/delete-file f true))
      (doseq [f ["meta.json" "grades.json" "eval.json"]] (io/delete-file (io/file root f) true)))
    (.mkdirs (io/file root "transcripts"))
    root))

(defn pi-command
  "The command that starts pi for `task`: opts :pi-cmd when given, else `pi` plus rpc/pi-args."
  [task-dir opts]
  (or (:pi-cmd opts)
      (into [(or (System/getenv "PI_BIN") "pi")]
            (rpc/pi-args {:ext-path (str (.getAbsoluteFile (io/file (:repo opts ".") "scripts/pi-samsung-ext.ts")))
                          :session-dir (str task-dir "/sessions")
                          :provider (:provider opts rpc/default-provider)
                          :model (:model opts rpc/default-model)}))))

(defn read-stats
  "The extension's {:requests :retries :failures} for a task, or nil when the file is missing."
  [file]
  (when (.exists (io/file file)) (json/parse-string (slurp file) true)))

(defn ask-task!
  "Ask one task through pi RPC and return its transcript (a map). Writes nothing except pi's own logs under <runs-dir>/<run-id>/.
  The model key comes from the inherited environment (FIREWORKS_API_KEY); it is never read or logged here."
  [run-id task opts]
  (let [root (io/file (runs-dir opts) run-id)
        id (:id task)
        stats-file (io/file root "stats" (str id ".json"))
        timeout-ms (:timeout-ms opts 180000)
        _ (io/make-parents stats-file)
        _ (io/make-parents (io/file root "stderr" (str id ".log")))
        _ (.mkdirs (io/file root "sessions" id))
        started (System/currentTimeMillis)
        run (rpc/run-pi! {:cmd (pi-command (io/file root "sessions" id) opts)
                          :question (:question task)
                          :timeout-ms timeout-ms
                          :env {"SAMSUNG_STATS_FILE" (str stats-file)}
                          :stderr-file (io/file root "stderr" (str id ".log"))})
        finished (System/currentTimeMillis)]
    (transcript/build {:run-id run-id :task task :adapter (adapter-name opts)
                       :started-at (str (Instant/ofEpochMilli started)) :finished-at (str (Instant/ofEpochMilli finished))
                       :latency-ms (- finished started) :run run :stats (read-stats stats-file) :timeout-ms timeout-ms})))

(defn write-transcript! [root transcript]
  (write-json! (io/file root "transcripts" (str (:taskId transcript) ".json")) transcript))

(defn pmap-bounded
  "Like pmap but at most `n` calls of `f` in flight; results keep the input order."
  [n f xs]
  (let [xs (vec xs) next-i (atom -1) out (object-array (count xs))
        worker (fn [] (loop [] (let [i (swap! next-i inc)] (when (< i (count xs)) (aset out i (f (xs i))) (recur)))))
        ws (doall (repeatedly (max 1 (min n (count xs))) #(future (worker))))]
    (run! deref ws)
    (vec out)))

(defn run-suite!
  "Ask every task, `:concurrency` at a time, writing meta.json first and each transcript as it finishes.
  `suite` is only recorded in meta.json. Returns the transcripts in task order."
  [run-id tasks suite opts]
  (let [root (prepare-run-dir! (runs-dir opts) run-id (:overwrite opts))
        meta (run-meta run-id tasks suite opts)
        t0 (System/currentTimeMillis)
        log (or (:log opts) println)]
    (write-json! (io/file root "meta.json") meta)
    (log (format "run %s: %d tasks via %s, concurrency %d" run-id (count tasks) (:adapter meta) (get-in meta [:config :concurrency])))
    (try
      (pmap-bounded (get-in meta [:config :concurrency])
                    (fn [task]
                      (let [t (ask-task! run-id task opts)]
                        (write-transcript! root t)
                        (log (format "  %-7s %s (%d ms)%s" (:status t) (:taskId t) (:latencyMs t) (if (:error t) (str " " (subs (:error t) 0 (min 120 (count (:error t))))) "")))
                        t))
                    tasks)
      (finally
        (write-json! (io/file root "meta.json")
                     (assoc meta :status "complete" :finishedAt (str (Instant/now)) :wallMs (- (System/currentTimeMillis) t0)))))))
