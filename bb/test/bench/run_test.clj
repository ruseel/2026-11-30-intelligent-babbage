(ns bench.run-test
  (:require [bench.grade :as grade]
            [bench.run :as run]
            [bench.task :as task]
            [cheshire.core :as json]
            [clojure.java.io :as io]
            [clojure.test :refer [deftest is testing]]))

(defn fake-opts [runs-dir]
  {:repo "." :runs-dir runs-dir :timeout-ms 60000 :concurrency 2
   :pi-cmd ["bb" "bb/test/fake_pi.clj" "bb/test/fixtures/rpc-ok.jsonl"]
   :log (constantly nil)})

(defn tmp-dir [] (str (java.nio.file.Files/createTempDirectory "bbruns" (make-array java.nio.file.attribute.FileAttribute 0))))
(defn read-json [& parts] (json/parse-string (slurp (apply io/file parts)) true))

(deftest pmap-bounded-keeps-order-and-limit
  (let [in-flight (atom 0) peak (atom 0)
        out (run/pmap-bounded 2 (fn [x] (let [n (swap! in-flight inc)] (swap! peak max n) (Thread/sleep 30) (swap! in-flight dec) (* x 10))) (range 8))]
    (is (= (map #(* % 10) (range 8)) out))
    (is (<= @peak 2))))

(deftest run-suite-writes-a-ts-compatible-run-dir
  (let [dir (tmp-dir)
        tasks (task/load-suite "packages/samsung-bench" "kr" ["k01" "k05"])
        ts (run/run-suite! "bb-test" tasks "kr" (fake-opts dir))
        root (io/file dir "bb-test")]
    (is (= 2 (count ts)))
    (is (= ["k01-s26-512-price-bf" "k05-flip8-water"] (map :taskId ts)) "task order, whatever finished first")
    (testing "meta.json is the plan, marked complete"
      (let [m (read-json root "meta.json")]
        (is (= ["k01-s26-512-price-bf" "k05-flip8-water"] (:tasks m)))
        (is (= "complete" (:status m)))
        (is (= "kr" (:suite m)))
        (is (= 1 (:repeats m)))
        (is (re-find #"^pi-rpc:fireworks/" (:adapter m)))
        (is (number? (:wallMs m)))))
    (testing "one transcript per task, the extension's request count lands in the profile"
      (doseq [id ["k01-s26-512-price-bf" "k05-flip8-water"]]
        (let [t (read-json root "transcripts" (str id ".json"))]
          (is (= "ok" (:status t)))
          (is (= id (:taskId t)))
          (is (= 7 (get-in t [:response :profile :samsung :requests]))))))
    (testing "an id is used once"
      (is (thrown-with-msg? Exception #"already has results" (run/run-suite! "bb-test" tasks "kr" (fake-opts dir))))
      (is (= 2 (count (run/run-suite! "bb-test" tasks "kr" (assoc (fake-opts dir) :overwrite true))))))))

(deftest ask-task-returns-a-transcript-and-writes-no-transcript-file
  (let [dir (tmp-dir)
        t (run/ask-task! "scratch" (first (task/load-suite "packages/samsung-bench" "kr" ["k05"])) (fake-opts dir))]
    (is (= "ok" (:status t)))
    (is (not (.exists (io/file dir "scratch" "transcripts"))))))

(deftest the-ts-grader-accepts-what-bb-wrote
  ;; Calls the real TS grader (node, no judge, no network) on a bb-written run: the format check that matters.
  (let [id (str "bb-test-grade-" (System/currentTimeMillis))
        opts (assoc (fake-opts "packages/samsung-bench/runs") :repo ".")
        root (io/file "packages/samsung-bench/runs" id)]
    (try
      (run/run-suite! id (task/load-suite "packages/samsung-bench" "kr" ["k05"]) "kr" opts)
      (grade/grade! id (assoc opts :no-judge true :quiet true))
      (let [g (read-json root "grades.json") ev (read-json root "eval.json")]
        (is (= 1 (:tasks g)))
        (is (= "k05-flip8-water" (-> g :results first :taskId)))
        (is (= 1 (get-in ev [:overall :tasks])))
        (is (= 7 (get-in ev [:overall :samsungRequests])))
        (is (= 1 (:tasks (grade/run-summary "packages/samsung-bench/runs" id)))))
      (finally (run! io/delete-file (reverse (file-seq root)) )))))
