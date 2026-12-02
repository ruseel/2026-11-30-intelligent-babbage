(ns bench.cli
  "Entry points for the bb tasks in bb.edn. Each parses its flags and calls the small functions of bench.task / run / grade.
  Run `bb tasks` for the list, or see bb/README.md.

    bb eval    --suite kr [--run-id ID] [--task k01,k05] [--concurrency 2] [--timeout-ms 180000] [--no-judge] [--overwrite]
    bb ask     --task k01 [--suite kr]        one question, prints the transcript, writes no run
    bb grade   --run-id ID [--no-judge]       grades.json + eval.json through the TS grader
    bb summary --run-id ID                    pass, mean score, time, samsung.com requests of a graded run"
  (:require [babashka.cli :as cli]
            [bench.grade :as grade]
            [bench.rpc :as rpc]
            [bench.run :as run]
            [bench.task :as task]
            [cheshire.core :as json]
            [clojure.string :as str])
  (:import (java.time LocalDateTime)
           (java.time.format DateTimeFormatter)))

(def bench-dir "packages/samsung-bench")

(def spec
  {:suite {:default "kr" :desc "us | kr | all"}
   :task {:desc "task ids or id prefixes, comma separated (default: all in the suite)"}
   :run-id {:desc "run directory name under packages/samsung-bench/runs"}
   :concurrency {:coerce :long :default 2}
   :timeout-ms {:coerce :long :default 180000}
   :provider {:default rpc/default-provider}
   :model {:default rpc/default-model}
   :no-judge {:coerce :boolean}
   :overwrite {:coerce :boolean}})

(defn parse [args] (cli/parse-opts args {:spec spec}))

(defn default-run-id [suite model]
  (str suite "-bb-" (last (str/split model #"/")) "-" (.format (LocalDateTime/now) (DateTimeFormatter/ofPattern "yyyyMMdd-HHmmss"))))

(defn- prefixes [{:keys [task]}] (some-> task (str/split #",")))

(defn eval!
  "bb eval: run the suite, grade it with the TS grader, print the summary."
  [args]
  (let [{:keys [suite model] :as o} (parse args)
        tasks (task/load-suite bench-dir suite (prefixes o))
        run-id (or (:run-id o) (default-run-id suite model))
        opts (assoc o :repo ".")]
    (when (empty? tasks) (throw (ex-info "no tasks matched" {:suite suite :task (:task o)})))
    (run/run-suite! run-id tasks suite opts)
    (grade/grade! run-id opts)
    (println (grade/format-summary (grade/run-summary (run/runs-dir opts) run-id)))))

(defn ask!
  "bb ask --task k01: ask the first matching task once and print the transcript. Nothing is graded or saved."
  [args]
  (let [o (parse args)
        tasks (task/load-suite bench-dir (:suite o) (prefixes o))]
    (when (empty? tasks) (throw (ex-info "no tasks matched" {:task (:task o)})))
    (println (json/generate-string (run/ask-task! "ask-scratch" (first tasks) (assoc o :repo ".")) {:pretty true}))))

(defn grade!
  "bb grade --run-id ID"
  [args]
  (let [o (parse args)]
    (when-not (:run-id o) (throw (ex-info "--run-id is required" {})))
    (grade/grade! (:run-id o) (assoc o :repo "."))))

(defn summary!
  "bb summary --run-id ID"
  [args]
  (let [o (parse args)]
    (when-not (:run-id o) (throw (ex-info "--run-id is required" {})))
    (println (grade/format-summary (grade/run-summary (run/runs-dir {:repo "."}) (:run-id o))))))
