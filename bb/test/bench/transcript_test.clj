(ns bench.transcript-test
  (:require [bench.rpc :as rpc]
            [bench.task :as task]
            [bench.transcript :as tr]
            [clojure.java.io :as io]
            [clojure.test :refer [deftest is testing]]))

(def the-task (first (task/load-suite "packages/samsung-bench" "kr" ["k05"])))
(def obs (rpc/fold-events (line-seq (io/reader "bb/test/fixtures/rpc-ok.jsonl"))))

(defn build [run & [stats]]
  (tr/build {:run-id "r1" :task the-task :adapter "pi-rpc:test" :started-at "2026-12-02T00:00:00Z" :finished-at "2026-12-02T00:00:09Z"
             :latency-ms 9000 :run run :stats stats :timeout-ms 1000}))

(deftest ok-transcript-has-the-ts-shape
  (let [t (build {:obs obs :exit 0 :timed-out? false} {:requests 7 :retries 1 :failures 0})]
    (is (= "ok" (:status t)))
    (is (nil? (:error t)))
    (is (= ["adapter" "finishedAt" "latencyMs" "request" "response" "runId" "startedAt" "status" "taskId"]
           (sort (map name (keys t)))))
    (is (= (:id the-task) (:taskId t)))
    (is (re-find #"IP48" (get-in t [:response :answer])))
    (is (= "stop" (get-in t [:response :finishReason])))
    (is (= "done" (get-in t [:response :submissionStatus])))
    (is (= {:inputTokens 19850 :outputTokens 527} (select-keys (get-in t [:response :usage]) [:inputTokens :outputTokens])))
    (testing "profile fields that eval.json reads"
      (let [p (get-in t [:response :profile])]
        (is (= 9000 (:totalMs p)))
        (is (= 7 (get-in p [:samsung :requests])))
        (is (true? (get-in p [:samsung :requestsMeasured])))
        (is (false? (get-in p [:samsung :measured])) "duplicates and 404s are not measured over RPC")
        (is (= (count (:tools obs)) (get-in p [:tools :calls])))
        (is (= 0 (get-in p [:tools :failed])))
        (is (= 3 (count (get-in p [:model :turns]))))))))

(deftest missing-stats-file-is-flagged-not-hidden
  (let [p (get-in (build {:obs obs :exit 0}) [:response :profile])]
    (is (= 0 (get-in p [:samsung :requests])))
    (is (false? (get-in p [:samsung :requestsMeasured])))))

(deftest failures-become-error-or-timeout-records
  (testing "timeout: no response, like the TS runner"
    (let [t (build {:obs rpc/initial-obs :timed-out? true})]
      (is (= "timeout" (:status t)))
      (is (= "timeout after 1000 ms" (:error t)))
      (is (not (contains? t :response)))))
  (testing "model error keeps the partial response"
    (let [t (build {:obs (assoc rpc/initial-obs :final {:stop "error" :error "402 payment" :text "partial"}) :exit 0})]
      (is (= "error" (:status t)))
      (is (= "402 payment" (:error t)))
      (is (= "partial" (get-in t [:response :answer])))
      (is (= "unanswered" (get-in t [:response :submissionStatus])))))
  (testing "cut off by the token limit"
    (let [t (build {:obs (assoc rpc/initial-obs :final {:stop "length" :text "half an ans"}) :exit 0})]
      (is (= "error" (:status t)))
      (is (re-find #"finish_reason=length" (:error t)))))
  (testing "empty answer"
    (let [t (build {:obs (assoc rpc/initial-obs :final {:stop "stop" :text "  "}) :exit 3})]
      (is (= "error" (:status t)))
      (is (re-find #"empty answer.*exit=3" (:error t)))))
  (testing "prompt rejected"
    (is (= "no api key" (:error (build {:obs (assoc rpc/initial-obs :prompt-error "no api key") :exit 1}))))))

(deftest answer-falls-back-to-deltas-without-agent-end
  (is (= "abc" (tr/answer-text (assoc rpc/initial-obs :text-deltas "abc")))))
