;; A stand-in for `pi --mode rpc` used by the bb tests. No network, no model.
;;   bb bb/test/fake_pi.clj <fixture.jsonl>
;; Reads the prompt line from stdin, then replays the fixture (a trimmed capture of a real pi stream).
;; FAKE_PI_MODE: ok (default) | hang (never answers) | prompt-error (rejects the prompt)
;; FAKE_PI_PROMPT_FILE: where to write the prompt line it received.
;; SAMSUNG_STATS_FILE: written like the real extension does, with 7 requests.
(require '[clojure.string :as str])

(let [[fixture] *command-line-args*
      prompt (read-line)
      mode (or (System/getenv "FAKE_PI_MODE") "ok")]
  (when-let [f (System/getenv "FAKE_PI_PROMPT_FILE")] (spit f prompt))
  (case mode
    "hang" (Thread/sleep 600000)
    "prompt-error" (println "{\"id\":\"req-1\",\"type\":\"response\",\"command\":\"prompt\",\"success\":false,\"error\":\"no api key\"}")
    (do
      (doseq [line (str/split-lines (slurp fixture))] (println line))
      (when-let [f (System/getenv "SAMSUNG_STATS_FILE")] (spit f "{\"requests\":7,\"retries\":1,\"failures\":0}"))))
  (flush)
  (Thread/sleep 100000))
