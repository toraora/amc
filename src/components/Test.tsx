import { useState, useCallback } from "preact/hooks";
import { TestData } from "../types";
import { renderLatex } from "../lib/katex-render";
import { Timer, getElapsedSeconds } from "./Timer";
import { QuestionNav } from "./QuestionNav";

interface Props {
  testData: TestData;
  answers: (string | null)[];
  setAnswers: (answers: (string | null)[]) => void;
  startTime: number;
  onSubmit: (elapsedSeconds: number) => void;
}

const LETTERS = ["A", "B", "C", "D", "E"];

export function Test({ testData, answers, setAnswers, startTime, onSubmit }: Props) {
  const [current, setCurrent] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const problem = testData.problems[current];

  const selectAnswer = useCallback(
    (letter: string) => {
      const next = [...answers];
      next[current] = letter;
      setAnswers(next);
    },
    [answers, current, setAnswers]
  );

  const clearAnswer = useCallback(() => {
    const next = [...answers];
    next[current] = null;
    setAnswers(next);
  }, [answers, current, setAnswers]);

  const handleSubmit = useCallback(() => {
    onSubmit(getElapsedSeconds(startTime));
  }, [onSubmit, startTime]);

  return (
    <div class="test-screen">
      <div class="top-bar">
        <div class="top-bar-title">{testData.title}</div>
        <Timer startTime={startTime} timeLimitMinutes={testData.timeLimit} />
        <QuestionNav
          total={testData.problems.length}
          current={current}
          answers={answers}
          onSelect={setCurrent}
        />
      </div>

      <main class="problem-area">
        <h2 class="problem-number">Problem {problem.number}</h2>
        <div
          class="problem-statement"
          dangerouslySetInnerHTML={{ __html: renderLatex(problem.statement) }}
        />
        {problem.image && (
          <img class="problem-image" src={`/tests/${problem.image}`} alt={`Problem ${problem.number} figure`} />
        )}
        <div class="choices">
          {problem.choices.map((choice, i) => {
            const letter = LETTERS[i];
            const selected = answers[current] === letter;
            return (
              <button
                key={letter}
                class={`choice-btn ${selected ? "choice-selected" : ""}`}
                onClick={() => selectAnswer(letter)}
              >
                <span class="choice-letter">{letter}</span>
                <span
                  class="choice-text"
                  dangerouslySetInnerHTML={{ __html: renderLatex(choice) }}
                />
              </button>
            );
          })}
        </div>
        {answers[current] != null && (
          <button class="clear-btn" onClick={clearAnswer}>
            Clear selection
          </button>
        )}
      </main>

      <div class="bottom-bar">
        <button
          class="nav-btn"
          disabled={current === 0}
          onClick={() => setCurrent(current - 1)}
        >
          Prev
        </button>
        <button
          class="submit-btn"
          onClick={() => setShowConfirm(true)}
        >
          Submit Test
        </button>
        <button
          class="nav-btn"
          disabled={current === testData.problems.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          Next
        </button>
      </div>

      {showConfirm && (
        <div class="modal-overlay">
          <div class="modal">
            <p>
              Are you sure you want to submit?
              {answers.filter((a) => a == null).length > 0 &&
                ` You have ${answers.filter((a) => a == null).length} unanswered question(s).`}
            </p>
            <div class="modal-actions">
              <button class="modal-cancel" onClick={() => setShowConfirm(false)}>
                Cancel
              </button>
              <button class="modal-confirm" onClick={handleSubmit}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
