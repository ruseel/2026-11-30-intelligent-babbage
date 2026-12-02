(ns bench.task-test
  (:require [bench.task :as task]
            [clojure.test :refer [deftest is testing]]))

(def bench "packages/samsung-bench")

(deftest suite-names
  (is (= ["us" "kr"] (task/suite-names "all")))
  (is (= ["kr"] (task/suite-names "kr")))
  (is (thrown? Exception (task/suite-names "jp"))))

(deftest loads-kr-suite-from-disk
  (let [tasks (task/load-suite bench "kr")]
    (is (>= (count tasks) 30))
    (is (every? #(re-matches #"k\d+-.*" (:id %)) tasks))
    (is (= (map :id tasks) (sort (map :id tasks))) "file-name order, like the TS runner")
    (is (every? (comp seq :question) tasks))))

(deftest select-by-id-prefix
  (let [tasks (task/load-suite bench "kr")]
    (is (= ["k01-s26-512-price-bf"] (mapv :id (task/select tasks ["k01"]))))
    (is (= 2 (count (task/select tasks ["k01" "k02"]))))
    (is (= (count tasks) (count (task/select tasks nil))))
    (is (empty? (task/select tasks ["zzz"])))))

(deftest request-record
  (testing "KR persona wording matches the TS runner"
    (let [t (first (task/load-suite bench "kr" ["k01"]))
          r (task/->request t)]
      (is (= "k01-s26-512-price-bf" (:taskId r)))
      (is (= "서울-노원구" (get-in r [:persona :location])))
      (is (.startsWith ^String (get-in r [:persona :summary]) "65세 여자 무직, 서울-노원구 거주 (대한민국). "))
      (is (= "us" (:site r)))))
  (testing "US persona wording"
    (let [t {:id "q99" :question "?" :persona {:age 40 :sex "Female" :occupation "retail_clerk" :city "Austin" :state "TX" :persona "Likes phones."}}]
      (is (= "40-year-old female retail clerk in Austin, TX. Likes phones." (task/persona-summary t)))
      (is (= "Austin, TX" (task/persona-location t))))))
