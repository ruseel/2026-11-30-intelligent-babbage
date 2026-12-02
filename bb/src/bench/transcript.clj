(ns bench.transcript
  "Turn one finished pi run into the record samsung-bench grades. Pure.

  Data shape — transcript: the TS `Transcript` (packages/samsung-bench/src/types.ts), written to
  runs/<id>/transcripts/<taskId>.json:
    {:runId :taskId :adapter :request :startedAt :finishedAt :latencyMs :status (\"ok\"|\"error\"|\"timeout\") :error
     :response {:answer :finishReason :submissionStatus :usage {:inputTokens :outputTokens :costUsd}
                :trace [{:tool :ms :error}] :profile {...}}}
  :response is absent on a timeout and kept (with the partial text) on any other failure, like the TS runner.

  The :profile has the fields eval.json reads. What pi RPC cannot tell us is left at 0 and flagged:
  :duplicates and :notFound are not measured (:measured false); :samsung :requests comes from the extension's stats file
  (SAMSUNG_STATS_FILE) and is 0 with :requestsMeasured false when that file is missing."
  (:require [bench.task :as task]))

(defn answer-text
  "The final assistant message's text; when pi sent no agent_end, every text delta joined."
  [{:keys [final text-deltas]}]
  (if final (:text final) text-deltas))

(defn failure
  "Why this run is not a real answer: [status message], or nil when it is one. Mirrors the TS runner's invalidAnswer."
  [{:keys [obs timed-out? exit]} timeout-ms]
  (let [{:keys [final prompt-error]} obs
        answer (answer-text obs)]
    (cond
      (and timed-out? (not final)) ["timeout" (str "timeout after " timeout-ms " ms")]
      prompt-error ["error" prompt-error]
      (and final (= "error" (:stop final))) ["error" (or (:error final) "model error")]
      (and final (not= "stop" (:stop final))) ["error" (if (= "length" (:stop final))
                                                         "finish_reason=length: the answer was cut off by the token limit"
                                                         (str "finish_reason=" (:stop final) ": the last model turn did not end in an answer"))]
      (= "" (.trim ^String answer)) ["error" (str "empty answer: the agent produced no final text (exit=" exit ")")]
      :else nil)))

(defn usage [{:keys [turns]}]
  {:inputTokens (transduce (keep :input) + 0 turns)
   :outputTokens (transduce (keep :output) + 0 turns)
   :costUsd (transduce (keep :cost) + 0.0 turns)})

(defn profile
  "The profile of one question. `stats` is the extension's {:requests :retries :failures} or nil."
  [task-id latency-ms {:keys [turns tools] :as obs} stats]
  {:taskId task-id
   :source "pi-rpc"
   :totalMs latency-ms
   :turnLimitReached false
   :model {:turns (mapv (fn [t] {:ms (:ms t) :inputTokens (:input t) :outputTokens (:output t) :stop (:stop t)}) turns)
           :inputTokens (transduce (keep :input) + 0 turns)
           :outputTokens (transduce (keep :output) + 0 turns)
           :retries 0}
   :tools {:calls (count tools)
           :failed (count (filter :error? tools))
           :aborted 0
           :byName (update-vals (group-by :name tools)
                                (fn [ts] {:calls (count ts) :failed (count (filter :error? ts)) :ms (transduce (keep :ms) + 0 ts)}))}
   :samsung {:requests (or (:requests stats) 0)
             :requestsMeasured (boolean stats)
             :retries (or (:retries stats) 0)
             :duplicates 0
             :notFound 0
             :measured false}})

(defn build
  "Data shape in -> transcript out. `run` is rpc/run-pi!'s result, `stats` the extension's request counts or nil."
  [{:keys [run-id task adapter started-at finished-at latency-ms run stats timeout-ms]}]
  (let [obs (:obs run)
        [status err] (failure run timeout-ms)
        base {:runId run-id :taskId (:id task) :adapter adapter
              :request (task/->request task)
              :startedAt started-at :finishedAt finished-at :latencyMs latency-ms
              :status (or status "ok")}]
    (cond-> base
      err (assoc :error err)
      (not= status "timeout")
      (assoc :response {:answer (answer-text obs)
                        :finishReason (or (get-in obs [:final :stop]) "stop")
                        :submissionStatus (if status "unanswered" "done")
                        :usage (usage obs)
                        :trace (mapv (fn [t] {:tool (:name t) :ms (:ms t) :error (:error? t)}) (:tools obs))
                        :profile (profile (:id task) latency-ms obs stats)}))))
