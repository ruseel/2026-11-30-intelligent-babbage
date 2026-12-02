(ns bench.task
  "Load the eval suite. Pure except `load-suite`, which reads JSON files.

  Data shape — Task: the map stored in packages/samsung-bench/tasks/*.json (US) and tasks-kr/*.json (KR),
  keyword keys, e.g.
    {:id \"k01-s26-512-price-bf\" :question \"...\" :site \"us\"
     :persona {:age 65 :sex \"여자\" :occupation \"무직\" :city \"서울-노원구\" :state \"서울\" :country \"대한민국\" :persona \"...\"}
     :expected_facts [...] ...}
  The bb side only needs :id, :question, :persona and :site. Grading reads the same files in TypeScript.

  REPL:
    (load-suite \"packages/samsung-bench\" \"kr\")            ; all KR tasks
    (load-suite \"packages/samsung-bench\" \"kr\" [\"k01\"])    ; ids or id prefixes"
  (:require [cheshire.core :as json]
            [clojure.java.io :as io]
            [clojure.string :as str]))

(def suites
  "Suite name -> directory under the samsung-bench package."
  {"us" "tasks" "kr" "tasks-kr"})

(defn suite-names
  "\"kr\" -> [\"kr\"], \"all\" -> [\"us\" \"kr\"], \"us,kr\" -> [\"us\" \"kr\"]. Throws on an unknown name."
  [suite]
  (let [names (if (= suite "all") (keys suites) (map str/trim (str/split suite #",")))]
    (doseq [n names] (when-not (suites n) (throw (ex-info (str "unknown suite \"" n "\" (use us | kr | all)") {:suite n}))))
    (sort-by (comp (zipmap (keys suites) (range)) identity) names)))

(defn select
  "Keep tasks whose id equals or starts with one of `prefixes`. nil or empty prefixes keeps everything."
  [tasks prefixes]
  (if (seq prefixes)
    (filterv (fn [t] (some #(str/starts-with? (:id t) %) prefixes)) tasks)
    (vec tasks)))

(defn load-dir
  "Every *.json task in `dir`, sorted by file name (the order the TS runner uses)."
  [dir]
  (->> (.listFiles (io/file dir))
       (filter #(str/ends-with? (.getName %) ".json"))
       (sort-by #(.getName %))
       (mapv #(json/parse-string (slurp %) true))))

(defn load-suite
  "Tasks of `suite` (\"us\" | \"kr\" | \"all\") from the samsung-bench package at `bench-dir`, optionally narrowed by id prefixes."
  ([bench-dir suite] (load-suite bench-dir suite nil))
  ([bench-dir suite prefixes]
   (select (mapcat #(load-dir (io/file bench-dir (suites %))) (suite-names suite)) prefixes)))

(defn persona-location [{:keys [persona]}]
  (if (= (:country persona) "대한민국")
    (:city persona)
    (str (:city persona) ", " (:state persona))))

(defn persona-summary
  "One line about the persona, worded as the TS runner words it (src/tasks.ts personaSummary)."
  [{:keys [persona] :as task}]
  (if (= (:country persona) "대한민국")
    (str (:age persona) "세 " (:sex persona) " " (:occupation persona) ", " (:city persona) " 거주 (대한민국). " (:persona persona))
    (str (:age persona) "-year-old " (str/lower-case (:sex persona)) " " (str/replace (:occupation persona) "_" " ")
         " in " (:city persona) ", " (:state persona) ". " (:persona persona))))

(defn ->request
  "Data shape — request: what a transcript records about the question asked (same keys as the TS AgentRequest)."
  [{:keys [id question persona site] :as task}]
  {:taskId id
   :question question
   :persona {:summary (persona-summary task) :age (:age persona) :occupation (:occupation persona) :location (persona-location task)}
   :site (or site "us")})
