import { TestData } from "../types";
import { calculateScore } from "../lib/scoring";
import { renderLatex } from "../lib/katex-render";

interface Props {
  testData: TestData;
  answers: (string | null)[];
  elapsedSeconds: number;
  onGoHome: () => void;
}

const LETTERS = ["A", "B", "C", "D", "E"];

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Results({ testData, answers, elapsedSeconds, onGoHome }: Props) {
  const correctAnswers = testData.problems.map((p) => p.answer);
  const result = calculateScore(testData.type, answers, correctAnswers);

  return (
    <div class="results-screen">
      <header class="results-header">
        <h1>{testData.title} — Results</h1>
      </header>

      <div class="score-summary">
        <div class="score-main">
          <span class="score-value">{result.score}</span>
          <span class="score-max">/ {result.maxScore}</span>
        </div>
        <div class="score-details">
          <span class="detail correct">{result.correct} correct</span>
          <span class="detail wrong">{result.wrong} wrong</span>
          <span class="detail blank">{result.blank} blank</span>
          <span class="detail time">Time: {formatTime(elapsedSeconds)}</span>
        </div>
        {testData.type !== "amc8" && (
          <p class="scoring-note">
            Scoring: +6 correct, −1.5 wrong, 0 blank
          </p>
        )}
      </div>

      <div class="review-list">
        {testData.problems.map((problem, i) => {
          const userAnswer = answers[i];
          const correct = problem.answer;
          const isCorrect = userAnswer === correct;
          const isBlank = userAnswer == null;

          let statusClass = "review-blank";
          if (!isBlank) statusClass = isCorrect ? "review-correct" : "review-wrong";

          return (
            <div key={i} class={`review-item ${statusClass}`}>
              <div class="review-number">#{problem.number}</div>
              <div class="review-body">
                <div
                  class="review-statement"
                  dangerouslySetInnerHTML={{ __html: renderLatex(problem.statement) }}
                />
                <div class="review-answers">
                  {isBlank ? (
                    <span class="review-blank-label">No answer</span>
                  ) : (
                    <span class={isCorrect ? "review-yours-correct" : "review-yours-wrong"}>
                      Your answer: {userAnswer}
                      {!isCorrect && (
                        <span class="review-choice-text" dangerouslySetInnerHTML={{
                          __html: ` (${renderLatex(problem.choices[LETTERS.indexOf(userAnswer!)])})`
                        }} />
                      )}
                    </span>
                  )}
                  {!isCorrect && (
                    <span class="review-correct-answer">
                      Correct: {correct}
                      <span class="review-choice-text" dangerouslySetInnerHTML={{
                        __html: ` (${renderLatex(problem.choices[LETTERS.indexOf(correct)])})`
                      }} />
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button class="home-btn" onClick={onGoHome}>
        Return Home
      </button>
    </div>
  );
}
