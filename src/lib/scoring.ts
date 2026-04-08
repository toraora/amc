import { TestType } from "../types";

export interface ScoreResult {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  blank: number;
  total: number;
}

export function calculateScore(
  testType: TestType,
  answers: (string | null)[],
  correctAnswers: string[]
): ScoreResult {
  let correct = 0;
  let wrong = 0;
  let blank = 0;

  for (let i = 0; i < correctAnswers.length; i++) {
    const userAnswer = answers[i];
    if (userAnswer == null) {
      blank++;
    } else if (userAnswer === correctAnswers[i]) {
      correct++;
    } else {
      wrong++;
    }
  }

  let score: number;
  let maxScore: number;

  if (testType === "amc8") {
    score = correct;
    maxScore = correctAnswers.length;
  } else {
    // AMC 10/12: 6 per correct, 1.5 penalty per wrong, 0 for blank
    score = correct * 6 - wrong * 1.5;
    maxScore = correctAnswers.length * 6;
  }

  return { score, maxScore, correct, wrong, blank, total: correctAnswers.length };
}
