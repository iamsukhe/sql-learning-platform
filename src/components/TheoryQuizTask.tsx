'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ClipboardCheck,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { TheoryQuizQuestion } from '../data/problems';
import { parseInlineCode } from './MarkdownRenderer';

interface TheoryQuizTaskProps {
  questions: TheoryQuizQuestion[];
  isSolved: boolean;
  hasNextLesson: boolean;
  onAllCorrect: () => void;
  onNextLesson: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function TheoryQuizTask({
  questions,
  isSolved,
  hasNextLesson,
  onAllCorrect,
  onNextLesson,
}: TheoryQuizTaskProps) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const correctCount = questions.reduce(
    (sum, q, idx) => sum + (checked[idx] && selected[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const allCorrect = questions.length > 0 && correctCount === questions.length;
  const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
    // Allow re-checking if they change their answer after a wrong try
    if (checked[qIdx] && selected[qIdx] !== questions[qIdx].correctIndex) {
      setChecked((prev) => ({ ...prev, [qIdx]: false }));
    }
  };

  const handleCheckAnswer = (qIdx: number) => {
    if (selected[qIdx] === undefined) return;
    const nextChecked = { ...checked, [qIdx]: true };
    setChecked(nextChecked);

    // Check if all questions are now answered correctly -> mark lesson solved automatically!
    const nowAllCorrect = questions.every(
      (q, i) => nextChecked[i] && selected[i] === q.correctIndex
    );
    if (nowAllCorrect && !isSolved) {
      onAllCorrect();
    }
  };

  const handleResetQuiz = () => {
    setSelected({});
    setChecked({});
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task Header & Score Bar */}
      <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            <ClipboardCheck size={14} />
            <span>Interactive Quiz Task</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-300">
              {correctCount}/{questions.length} Passed
            </span>
            {(Object.keys(selected).length > 0 || Object.keys(checked).length > 0) && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 cursor-pointer"
                title="Reset quiz"
              >
                <RotateCcw size={11} />
              </button>
            )}
          </div>
        </div>

        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              allCorrect
                ? 'bg-emerald-500'
                : 'bg-gradient-to-r from-cyan-500 to-blue-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          Answer all {questions.length} scenario questions correctly to complete this lesson automatically.
        </p>
      </div>

      {/* Completion Banner when all passed */}
      {allCorrect && (
        <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/35 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-emerald-400">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-100">All Quiz Tasks Passed!</div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                Great job! You know exactly when the database picks each Join algorithm.
              </div>
            </div>
          </div>
          {hasNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="px-3 py-1.5 rounded bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      )}

      {/* Question Cards */}
      <div className="flex flex-col gap-3.5">
        {questions.map((q, qIdx) => {
          const picked = selected[qIdx];
          const isChecked = Boolean(checked[qIdx]);
          const isCorrect = isChecked && picked === q.correctIndex;
          const isWrong = isChecked && picked !== q.correctIndex;

          return (
            <div
              key={qIdx}
              className={`p-4 rounded-lg border transition-colors flex flex-col gap-3 ${
                isCorrect
                  ? 'bg-emerald-950/15 border-emerald-500/35'
                  : isWrong
                  ? 'bg-red-950/15 border-red-500/35'
                  : 'bg-slate-950/45 border-slate-800'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 text-xs text-slate-200 font-semibold leading-relaxed">
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 font-mono text-[10px] font-bold shrink-0 mt-0.5">
                    Q{qIdx + 1}
                  </span>
                  <span>{parseInlineCode(q.question)}</span>
                </div>
                {isCorrect && (
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                )}
                {isWrong && (
                  <XCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
                )}
              </div>

              {/* Options */}
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const showCorrectHighlight = isChecked && isCorrect && optIdx === q.correctIndex;
                  const showWrongHighlight = isChecked && isWrong && isPicked;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isCorrect}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      className={`w-full px-3 py-2 rounded-md border text-left text-xs flex items-center gap-2.5 transition-all ${
                        isCorrect ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        showCorrectHighlight
                          ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-300 font-semibold'
                          : showWrongHighlight
                          ? 'bg-red-950/50 border-red-500/60 text-red-300 font-semibold'
                          : isPicked
                          ? 'bg-cyan-950/45 border-cyan-500 text-cyan-300 font-semibold'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded text-[10px] font-extrabold font-mono flex items-center justify-center shrink-0 border ${
                          showCorrectHighlight
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : showWrongHighlight
                            ? 'bg-red-500 text-white border-red-400'
                            : isPicked
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-950 text-slate-400 border-slate-700'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx] || optIdx + 1}
                      </span>
                      <span className="flex-1 leading-snug">{parseInlineCode(opt)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Action / Feedback */}
              {!isCorrect && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  {isWrong ? (
                    <span className="text-[11px] text-red-400 font-semibold flex items-center gap-1">
                      <HelpCircle size={12} />
                      Not quite — pick another option and try again!
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500">
                      Select an option, then check your answer
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={picked === undefined || isWrong}
                    onClick={() => handleCheckAnswer(qIdx)}
                    className="px-3 py-1.5 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all shrink-0"
                  >
                    Check Answer
                  </button>
                </div>
              )}

              {isCorrect && (
                <div className="p-3 rounded-md bg-slate-950/70 border border-emerald-500/25 text-[11.5px] text-slate-300 leading-relaxed">
                  <span className="text-emerald-400 font-bold">Correct! </span>
                  {parseInlineCode(q.explanation)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
