import { useState, useEffect, useCallback, useRef } from "preact/hooks";
import { Route, TestData } from "./types";
import { Home } from "./components/Home";
import { Test } from "./components/Test";
import { Results } from "./components/Results";
import {
  saveProgress,
  loadProgress,
  clearProgress,
  saveResult,
  loadResults,
  SavedResult,
} from "./lib/storage";

function parseHash(): Route {
  const hash = window.location.hash || "#/";
  if (hash.startsWith("#/test/")) {
    const testId = hash.slice("#/test/".length);
    return { page: "test", testId };
  }
  if (hash.startsWith("#/results")) {
    // #/results or #/results/3
    const rest = hash.slice("#/results".length);
    if (rest.startsWith("/")) {
      const idx = parseInt(rest.slice(1), 10);
      if (!isNaN(idx)) return { page: "results", resultIndex: idx };
    }
    return { page: "results" };
  }
  return { page: "home" };
}

export function App() {
  const [route, setRoute] = useState<Route>(parseHash);
  const [testData, setTestData] = useState<TestData | null>(null);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedOnSubmit, setElapsedOnSubmit] = useState<number>(0);
  const restoredRef = useRef(false);

  useEffect(() => {
    const onHashChange = () => {
      const newRoute = parseHash();
      // Only clear testData when navigating away from test/results flow
      if (newRoute.page === "home") {
        setTestData(null);
      }
      setRoute(newRoute);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Load test data when landing directly on a test or results URL
  useEffect(() => {
    if (route.page === "test" && !testData) {
      const saved = loadProgress();

      fetch(`/tests/${route.testId}.json`)
        .then((r) => r.json())
        .then((data: TestData) => {
          setTestData(data);

          if (saved && saved.testId === route.testId) {
            setAnswers(saved.answers);
            setStartTime(Date.now() - saved.elapsedMs);
            restoredRef.current = true;
          } else {
            setAnswers(new Array(data.problems.length).fill(null));
            setStartTime(Date.now());
          }
        });
    }

    if (route.page === "results" && !testData) {
      // Viewing a saved result by index
      if (route.resultIndex != null) {
        const results = loadResults();
        const result = results[route.resultIndex];
        if (!result) {
          window.location.hash = "#/";
          return;
        }
        fetch(`/tests/${result.testId}.json`)
          .then((r) => r.json())
          .then((data: TestData) => {
            setTestData(data);
            setAnswers(result.answers);
            setElapsedOnSubmit(result.elapsedSeconds);
          });
      } else {
        // Just-submitted result — testData should already be set
        // If not (e.g. direct navigation), go home
        window.location.hash = "#/";
      }
    }
  }, [route, testData]);

  // Save progress whenever answers change during a test
  useEffect(() => {
    if (testData && route.page === "test" && startTime > 0) {
      saveProgress({
        testId: testData.id,
        answers,
        startTime,
        elapsedMs: Date.now() - startTime,
      });
    }
  }, [answers, testData, route, startTime]);

  const handleStartTest = useCallback(async (testId: string) => {
    clearProgress();
    const res = await fetch(`/tests/${testId}.json`);
    const data: TestData = await res.json();
    setTestData(data);
    setAnswers(new Array(data.problems.length).fill(null));
    setStartTime(Date.now());
    restoredRef.current = false;
    window.location.hash = `#/test/${testId}`;
  }, []);

  const handleResumeTest = useCallback((testId: string) => {
    window.location.hash = `#/test/${testId}`;
  }, []);

  const handleViewResult = useCallback((resultIndex: number) => {
    window.location.hash = `#/results/${resultIndex}`;
  }, []);

  const handleSubmit = useCallback(
    (elapsed: number) => {
      setElapsedOnSubmit(elapsed);

      if (testData) {
        saveResult({
          testId: testData.id,
          answers,
          elapsedSeconds: elapsed,
          timestamp: Date.now(),
        });
      }
      clearProgress();

      window.location.hash = "#/results";
    },
    [testData, answers]
  );

  const handleGoHome = useCallback(() => {
    setTestData(null);
    setAnswers([]);
    window.location.hash = "#/";
  }, []);

  switch (route.page) {
    case "home":
      return (
        <Home
          onSelectTest={handleStartTest}
          onResumeTest={handleResumeTest}
          onViewResult={handleViewResult}
        />
      );
    case "test":
      if (!testData) {
        return <div class="loading">Loading...</div>;
      }
      return (
        <Test
          testData={testData}
          answers={answers}
          setAnswers={setAnswers}
          startTime={startTime}
          onSubmit={handleSubmit}
        />
      );
    case "results":
      if (!testData) {
        return <div class="loading">Loading...</div>;
      }
      return (
        <Results
          testData={testData}
          answers={answers}
          elapsedSeconds={elapsedOnSubmit}
          onGoHome={handleGoHome}
        />
      );
  }
}
