export interface Problem {
  number: number;
  statement: string;
  choices: string[];
  answer: string;
  image: string | null;
}

export type TestType = "amc8" | "amc10" | "amc12";

export interface TestData {
  id: string;
  title: string;
  type: TestType;
  year: number;
  variant: string;
  timeLimit: number;
  problems: Problem[];
}

export interface TestIndexEntry {
  id: string;
  title: string;
  type: TestType;
  file: string;
}

export type Route =
  | { page: "home" }
  | { page: "test"; testId: string }
  | { page: "results"; resultIndex?: number };
