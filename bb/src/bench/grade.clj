(ns bench.grade
  "Grade a run and summarize it. Grading is NOT reimplemented: it calls the TypeScript grader and judge through
  `node src/cli.ts` in packages/samsung-bench, so grades.json and eval.json are byte-for-byte the format the TS path writes
  (deterministic checks, stale-fact exclusion, Fireworks judge when FIREWORKS_API_KEY is set).

  Pure: grade-cmd, evalreport-cmd, run-summary-of, format-summary. Effects: grade!, run-summary (reads files).

  Data shape — summary: {:run-id :adapter :model :passed :tasks :mean-score :total-ms :wall-ms :samsung-requests}
  read from runs/<id>/eval.json (+ meta.json for the wall clock). :total-ms is the sum of per-task latencies.

  REPL
    (grade! \"my-run\" {:repo \".\" :no-judge true})
    (run-summary \"packages/samsung-bench/runs\" \"my-run\")"
  (:require [babashka.process :as p]
            [cheshire.core :as json]
            [clojure.java.io :as io]))

(defn- cli-cmd [& args] (into ["node" "--experimental-strip-types" "src/cli.ts"] args))

(defn grade-cmd
  "Command (run inside packages/samsung-bench) that writes runs/<id>/grades.json."
  [run-id {:keys [no-judge]}]
  (cond-> (cli-cmd "grade" "--run-id" run-id) no-judge (conj "--no-judge")))

(defn evalreport-cmd
  "Command that writes runs/<id>/eval.json from grades.json and meta.json."
  [run-id]
  (cli-cmd "evalreport" "--run-id" run-id))

(defn grade!
  "Grade `run-id` with the TS grader and write eval.json. Output goes to this process's stdout (`:quiet true` swallows it).
  Throws when either step fails."
  [run-id {:keys [repo quiet] :or {repo "."} :as opts}]
  (let [dir (str (io/file repo "packages/samsung-bench"))]
    (doseq [cmd [(grade-cmd run-id opts) (evalreport-cmd run-id)]]
      (apply p/shell {:dir dir :out (if quiet :string :inherit) :err (if quiet :string :inherit)} cmd))))

(defn run-summary-of
  "Pure: headline numbers from a parsed eval.json (`ev`) and meta.json (`meta`, may be nil)."
  [ev meta]
  (let [o (:overall ev)]
    {:run-id (:runId ev) :adapter (:adapter ev) :model (:model ev)
     :passed (:passed o) :tasks (:tasks o) :mean-score (:meanScore o)
     :total-ms (:totalMs o) :wall-ms (:wallMs meta) :samsung-requests (:samsungRequests o)}))

(defn run-summary
  "Summary of a graded run read from <runs-dir>/<run-id>/eval.json and meta.json."
  [runs-dir run-id]
  (let [read (fn [f] (let [file (io/file runs-dir run-id f)] (when (.exists file) (json/parse-string (slurp file) true))))]
    (run-summary-of (or (read "eval.json") (throw (ex-info (str run-id " has no eval.json: grade it first") {:run-id run-id})))
                    (read "meta.json"))))

(defn format-summary [{:keys [run-id model passed tasks mean-score total-ms wall-ms samsung-requests]}]
  (format "%s\n  model %s\n  pass %d/%d, mean score %.1f%%\n  total time %.1f s (sum of tasks)%s\n  samsung.com requests %d"
          run-id (or model "?") passed tasks (* 100.0 mean-score) (/ total-ms 1000.0)
          (if wall-ms (format ", wall %.1f s" (/ wall-ms 1000.0)) "") samsung-requests))
