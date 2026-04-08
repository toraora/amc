import { useState, useEffect } from "preact/hooks";
import { TestIndexEntry, TestType } from "../types";
import { loadProgress, loadResults, SavedResult } from "../lib/storage";
import { calculateScore } from "../lib/scoring";

interface Props {
  onSelectTest: (testId: string) => void;
  onResumeTest: (testId: string) => void;
  onViewResult: (resultIndex: number) => void;
}

const TYPE_LABELS: Record<TestType, string> = {
  amc8: "AMC 8",
  amc10: "AMC 10",
  amc12: "AMC 12",
};

const TYPE_ORDER: TestType[] = ["amc8", "amc10", "amc12"];

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Home({ onSelectTest, onResumeTest, onViewResult }: Props) {
  const [tests, setTests] = useState<TestIndexEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/tests/index.json")
      .then((r) => r.json())
      .then((data: TestIndexEntry[]) => {
        setTests(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div class="loading">Loading tests...</div>;
  }

  const progress = loadProgress();
  const results = loadResults();

  // Group results by testId (most recent first)
  const resultsByTest = new Map<string, { result: SavedResult; index: number }[]>();
  results.forEach((r, i) => {
    const list = resultsByTest.get(r.testId) || [];
    list.push({ result: r, index: i });
    resultsByTest.set(r.testId, list);
  });

  const grouped = new Map<TestType, TestIndexEntry[]>();
  for (const t of tests) {
    const list = grouped.get(t.type) || [];
    list.push(t);
    grouped.set(t.type, list);
  }

  return (
    <div class="home">
      <header class="home-header">
        <h1>AMC Practice Tests</h1>
        <p>Select a test to begin</p>
      </header>
      <div class="test-groups">
        {TYPE_ORDER.filter((type) => grouped.has(type)).map((type) => (
          <section key={type} class="test-group">
            <h2>{TYPE_LABELS[type]}</h2>
            <div class="test-list">
              {grouped.get(type)!.map((test) => {
                const inProgress = progress?.testId === test.id;
                const pastResults = resultsByTest.get(test.id);

                return (
                  <div key={test.id} class="test-card">
                    <div class="test-card-header">
                      <span class="test-card-title">{test.title}</span>
                      {inProgress && <span class="badge badge-progress">In Progress</span>}
                      {pastResults && <span class="badge badge-completed">Completed</span>}
                    </div>

                    <div class="test-card-actions">
                      {inProgress && (
                        <button
                          class="card-btn card-btn-resume"
                          onClick={() => onResumeTest(test.id)}
                        >
                          Resume
                        </button>
                      )}
                      <button
                        class="card-btn card-btn-start"
                        onClick={() => onSelectTest(test.id)}
                      >
                        {inProgress || pastResults ? "Start New" : "Start"}
                      </button>
                    </div>

                    {pastResults && (
                      <div class="past-results">
                        {pastResults.slice().reverse().map(({ result, index }) => {
                          const correctAnswers = Array(result.answers.length).fill("?");
                          // We don't have the test data here, so show raw score info
                          const answered = result.answers.filter((a) => a != null).length;
                          const date = new Date(result.timestamp);
                          return (
                            <button
                              key={index}
                              class="past-result-row"
                              onClick={() => onViewResult(index)}
                            >
                              <span class="past-result-date">
                                {date.toLocaleDateString(undefined, {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                              <span class="past-result-info">
                                {answered}/{result.answers.length} answered
                              </span>
                              <span class="past-result-time">
                                {formatTime(result.elapsedSeconds)}
                              </span>
                              <span class="past-result-link">View</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
