(ns bench.test-runner
  "`bb test`: run every bench.*-test namespace and exit non-zero on a failure."
  (:require [clojure.test :as t]))

(def namespaces '[bench.task-test bench.rpc-test bench.transcript-test bench.run-test bench.grade-test])

(defn run-all []
  (apply require namespaces)
  (let [{:keys [fail error] :as r} (apply t/run-tests namespaces)]
    (when (pos? (+ fail error)) (System/exit 1))
    r))
