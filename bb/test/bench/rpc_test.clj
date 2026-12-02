(ns bench.rpc-test
  (:require [bench.rpc :as rpc]
            [clojure.java.io :as io]
            [clojure.test :refer [deftest is testing]]))

(def fixture "bb/test/fixtures/rpc-ok.jsonl")
(defn fake-cmd [] ["bb" "bb/test/fake_pi.clj" fixture])

(deftest args-and-prompt
  (let [args (rpc/pi-args {:ext-path "/x/ext.ts" :session-dir "/s"})]
    (is (= ["--mode" "rpc"] (take 2 args)))
    (is (some #{"--no-builtin-tools"} args))
    (is (= ["--tools" "codemode,samsung_*"] (take 2 (drop-while #(not= "--tools" %) args))))
    (is (= rpc/default-model (last args)) "model comes last"))
  (is (= {:id "req-1" :type "prompt" :message "갤럭시?"} (rpc/parse-line (rpc/prompt-line "갤럭시?")))))

(deftest parse-line-tolerates-noise
  (is (nil? (rpc/parse-line "")))
  (is (nil? (rpc/parse-line "   ")))
  (is (nil? (rpc/parse-line "not json"))))

(deftest fixture-folds-into-one-observation
  (let [obs (rpc/fold-events (line-seq (io/reader fixture)))]
    (is (= 3 (count (:turns obs))))
    (is (= ["toolUse" "toolUse" "stop"] (map :stop (:turns obs))))
    (is (= 6335 (:input (first (:turns obs)))))
    (is (pos? (count (:tools obs))))
    (is (every? (comp false? :error?) (:tools obs)))
    (is (some #{"codemode"} (map :name (:tools obs))))
    (is (:ended? obs))
    (is (:settled? obs))
    (is (= "stop" (get-in obs [:final :stop])))
    (is (re-find #"IP48" (get-in obs [:final :text])))
    (is (re-find #"IP48" (:text-deltas obs)))))

(deftest step-cases
  (is (= "no key" (:prompt-error (rpc/step rpc/initial-obs {:type "response" :command "prompt" :success false :error "no key"}))))
  (is (nil? (:prompt-error (rpc/step rpc/initial-obs {:type "response" :command "prompt" :success true}))))
  (is (= rpc/initial-obs (rpc/step rpc/initial-obs {:type "something_new"})))
  (is (= [{:name "t" :ms 5 :error? true}]
         (:tools (rpc/step rpc/initial-obs {:type "tool_execution_end" :toolName "t" :durationMs 5 :isError true}))))
  (is (= "ab" (:text-deltas (-> rpc/initial-obs
                                (rpc/step {:type "message_update" :assistantMessageEvent {:type "text_delta" :delta "a"}})
                                (rpc/step {:type "message_update" :assistantMessageEvent {:type "text_delta" :delta "b"}}))))))

(deftest run-pi-with-a-fake-process
  (testing "replays the fixture, passes the question on stdin"
    (let [prompt-file (java.io.File/createTempFile "prompt" ".json")
          run (rpc/run-pi! {:cmd (fake-cmd) :question "방수 등급?" :timeout-ms 60000
                            :env {"FAKE_PI_PROMPT_FILE" (str prompt-file)}})]
      (is (false? (:timed-out? run)))
      (is (re-find #"IP48" (get-in run [:obs :final :text])))
      (is (= "방수 등급?" (:message (rpc/parse-line (slurp prompt-file)))))))
  (testing "a rejected prompt ends the run with the error"
    (let [run (rpc/run-pi! {:cmd (fake-cmd) :question "q" :timeout-ms 60000 :env {"FAKE_PI_MODE" "prompt-error"}})]
      (is (= "no api key" (get-in run [:obs :prompt-error])))))
  (testing "a process that never answers is killed at the timeout"
    (let [t0 (System/currentTimeMillis)
          run (rpc/run-pi! {:cmd (fake-cmd) :question "q" :timeout-ms 1500 :env {"FAKE_PI_MODE" "hang"}})]
      (is (true? (:timed-out? run)))
      (is (nil? (get-in run [:obs :final])))
      (is (< (- (System/currentTimeMillis) t0) 20000)))))
