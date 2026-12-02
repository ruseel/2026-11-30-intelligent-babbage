(ns bench.grade-test
  (:require [bench.grade :as grade]
            [clojure.test :refer [deftest is]]))

(deftest commands-go-through-the-ts-cli
  (is (= ["node" "--experimental-strip-types" "src/cli.ts" "grade" "--run-id" "r"] (grade/grade-cmd "r" {})))
  (is (= ["node" "--experimental-strip-types" "src/cli.ts" "grade" "--run-id" "r" "--no-judge"] (grade/grade-cmd "r" {:no-judge true})))
  (is (= ["node" "--experimental-strip-types" "src/cli.ts" "evalreport" "--run-id" "r"] (grade/evalreport-cmd "r"))))

(deftest summary-reads-eval-json-numbers
  (let [s (grade/run-summary-of {:runId "r" :adapter "a" :model "m"
                                 :overall {:passed 29 :tasks 30 :meanScore 0.876 :totalMs 408000 :samsungRequests 113}}
                                {:wallMs 120000})]
    (is (= {:run-id "r" :adapter "a" :model "m" :passed 29 :tasks 30 :mean-score 0.876 :total-ms 408000 :wall-ms 120000 :samsung-requests 113} s))
    (is (= "r\n  model m\n  pass 29/30, mean score 87.6%\n  total time 408.0 s (sum of tasks), wall 120.0 s\n  samsung.com requests 113"
           (grade/format-summary s)))))
