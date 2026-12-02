(ns bench.rpc
  "Talk to `pi --mode rpc`: build the command line, send one prompt, fold the JSONL event stream into an observation.

  Data shapes
    event        one JSON line from pi's stdout as a keyword map, e.g. {:type \"turn_end\" :message {...}} (see `step`).
    observation  what the stream added up to (all keys always present; see `initial-obs`):
                 {:text-deltas str         every text_delta joined (fallback answer)
                  :tools [{:name :ms :error?}]   one entry per finished tool call, codemode and nested samsung_* calls
                  :turns [{:ms :input :output :cost :stop}]   one per model turn
                  :final {:stop :error :text}    last assistant message of agent_end (nil until then)
                  :prompt-error str|nil  :ended? bool  :settled? bool}
    run          what `run-pi!` returns: {:obs observation :exit int|nil :timed-out? bool :stderr str}

  Pure: pi-args, prompt-line, parse-line, initial-obs, step, fold-events, message-text.
  Effect: run-pi! (spawns a process).

  REPL
    (-> (fold-events (line-seq (clojure.java.io/reader \"bb/test/fixtures/rpc-ok.jsonl\"))) :turns)
    (run-pi! {:cmd [\"pi\" ...] :question \"갤럭시 S26 스펙 알려줘\" :timeout-ms 120000})"
  (:require [babashka.process :as p]
            [cheshire.core :as json]
            [clojure.java.io :as io]
            [clojure.string :as str]))

(def default-provider "fireworks")
(def default-model "accounts/fireworks/models/deepseek-v4p1-flash-1017")

(defn pi-args
  "Arguments after `pi` for an RPC session with pi's codemode and the samsung extension at `ext-path`.
  Same flags as scripts/pi-rpc-bench-us.mjs. `session-dir` keeps pi's session .jsonl there."
  [{:keys [ext-path session-dir provider model] :or {provider default-provider model default-model}}]
  ["--mode" "rpc" "--session-dir" session-dir
   "--no-builtin-tools" "--no-extensions" "--no-skills" "--no-context-files" "--no-mcp"
   "-e" "builtin:codemode" "-e" ext-path
   "--tools" "codemode,samsung_*"
   "--provider" provider "--model" model])

(defn prompt-line
  "The one JSON line that starts a question."
  [question]
  (json/generate-string {:id "req-1" :type "prompt" :message question}))

(defn parse-line
  "A stdout line as an event map, or nil when it is blank or not JSON."
  [line]
  (when-not (str/blank? line)
    (try (json/parse-string line true) (catch Exception _ nil))))

(defn message-text
  "Concatenated text blocks of an assistant message (content may be a string or a block vector)."
  [message]
  (let [c (:content message)]
    (if (string? c) c (apply str (keep #(when (= "text" (:type %)) (:text %)) c)))))

(def initial-obs
  {:text-deltas "" :tools [] :turns [] :final nil :prompt-error nil :ended? false :settled? false})

(defn- last-assistant [messages] (last (filter #(= "assistant" (:role %)) messages)))

(defn- turn-of [{:keys [usage durationMs stopReason]}]
  {:ms durationMs :input (:input usage) :output (:output usage) :cost (get-in usage [:cost :total]) :stop stopReason})

(defn step
  "Fold one event into the observation. Unknown event types are ignored."
  [obs {:keys [type] :as ev}]
  (case type
    "response" (if (and (= "prompt" (:command ev)) (false? (:success ev)))
                 (assoc obs :prompt-error (or (:error ev) "prompt failed"))
                 obs)
    "message_update" (let [a (:assistantMessageEvent ev)]
                       (if (= "text_delta" (:type a)) (update obs :text-deltas str (:delta a)) obs))
    "tool_execution_end" (update obs :tools conj {:name (:toolName ev) :ms (:durationMs ev) :error? (boolean (:isError ev))})
    "turn_end" (update obs :turns conj (turn-of (:message ev)))
    "agent_end" (let [m (last-assistant (:messages ev))]
                  (assoc obs :ended? true
                         :final (when m {:stop (:stopReason m) :error (:errorMessage m) :text (message-text m)})))
    "agent_settled" (assoc obs :settled? true)
    obs))

(defn fold-events
  "Observation of a whole stream of lines (strings). Handy for fixtures and the REPL."
  [lines]
  (reduce step initial-obs (keep parse-line lines)))

(defn run-pi!
  "Spawn `cmd`, send `question`, read events until agent_settled (or EOF), then stop the process.
  A timer kills the process after `timeout-ms`. stderr goes to `stderr-file` (a temp file when absent) and comes back as :stderr.
  `env` is added to the inherited environment. Returns a run (see ns doc)."
  [{:keys [cmd question timeout-ms env stderr-file] :or {timeout-ms 180000}}]
  (let [err-file (or (some-> stderr-file io/file) (java.io.File/createTempFile "pi-stderr" ".log"))
        proc (p/process {:cmd cmd :extra-env env :err err-file})
        timed-out? (atom false)
        stop! #(do (p/destroy-tree proc) (deref proc 2000 nil))
        timer (future (Thread/sleep (long timeout-ms)) (reset! timed-out? true) (stop!))
        w (io/writer (:in proc))]
    (.write w (str (prompt-line question) "\n"))
    (.flush w)
    (let [obs (with-open [r (io/reader (:out proc))]
                (reduce (fn [obs line]
                          (let [obs (if-let [ev (parse-line line)] (step obs ev) obs)]
                            (if (or (:settled? obs) (:prompt-error obs)) (reduced obs) obs)))
                        initial-obs (line-seq r)))]
      (future-cancel timer)
      (try (.close w) (catch Exception _))
      {:obs obs
       :exit (:exit (stop!))
       :timed-out? @timed-out?
       :stderr (str/trim (slurp err-file))})))
