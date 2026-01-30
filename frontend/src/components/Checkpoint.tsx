import React, { useState, useEffect } from "react";
import Editor from "./Editor";
import ResultBox from "./ResultBox";
import { problems as problemData } from "../data/problems";
import "./Checkpoint.css";

export default function Checkpoint() {
  const [selectedId, setSelectedId] = useState<number>(() => {
    const savedId = localStorage.getItem("current_problem_id");
    return savedId ? parseInt(savedId, 10) : problemData[0].id;
  });

  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    localStorage.setItem("current_problem_id", selectedId.toString());
  }, [selectedId]);

  const currentIndex = problemData.findIndex((p) => p.id === selectedId);
  const selected = problemData[currentIndex] || problemData[0];
  const progressPercent = ((currentIndex + 1) / problemData.length) * 100;

  const handleResult = (res: any) => {
    setResult(res);
    if (res.status === "Accepted") {
      setTimeout(() => {
        if (currentIndex < problemData.length - 1) {
          setSelectedId(problemData[currentIndex + 1].id);
          setResult(null);
        }
      }, 1500);
    }
  };

  return (
    <div className="checkpoint-container">
      <header className="checkpoint-nav">
        <div className="nav-left">
          <span className="task-name">{selected.title}</span>
        </div>
        
        <div className="nav-center">
          <div className="progress-wrapper">
            <div className="progress-info">
              {currentIndex + 1} / {problemData.length} задач
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>
        </div>
        <div className="nav-right"></div>
      </header>

      <main className="checkpoint-content">
        <div className="problem-section">
          <div className="card">
            <h2 className="title">{selected.title}</h2>
            <p className="description">{selected.description}</p>
          </div>
        </div>

        <div className="editor-section">
          <div className="editor-container-inner">
            <Editor
              key={selected.id}
              problemId={selected.id}
              onResult={handleResult}
            />
          </div>
          <div className="result-container-inner">
            <ResultBox output={result} />
          </div>
        </div>
      </main>
    </div>
  );
}