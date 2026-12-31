'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Timer,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import {
  MOCK_INTERVIEW_BANK,
  MockQuestion,
  MockSubject,
} from '../data/mockInterviewBank';
import { parseInlineCode } from './MarkdownRenderer';

interface MockInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUBJECTS: ('All' | MockSubject)[] = ['All', 'DBMS', 'OS', 'System Design', 'JavaScript'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockInterviewModal({ isOpen, onClose }: MockInterviewModalProps) {
  const [stage, setStage] = useState<'setup' | 'active' | 'review'>('setup');
  const [subject, setSubject] = useState<'All' | MockSubject>('All');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timed, setTimed] = useState<boolean>(true);

  const [quiz, setQuiz] = useState<MockQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!isOpen || stage !== 'active' || !timed) return;
    if (secondsLeft <= 0) {
      queueMicrotask(() => setStage('review'));
      return;
    }
    const t = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [isOpen, stage, timed, secondsLeft]);

  const availablePool = useMemo(() => {
    return subject === 'All'
      ? MOCK_INTERVIEW_BANK
      : MOCK_INTERVIEW_BANK.filter((q) => q.subject === subject);
  }, [subject]);

  const startQuiz = () => {
    const count = Math.min(questionCount, availablePool.length);
    const picked = shuffleArray(availablePool).slice(0, count);
    setQuiz(picked);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(count * 45);
    setStage('active');
  };

  const handleClose = () => {
    setStage('setup');
    onClose();
  };

  const scoreSummary = useMemo(() => {
    let correct = 0;
    const bySubject: Record<string, { correct: number; total: number }> = {};
    quiz.forEach((q, idx) => {
      if (!bySubject[q.subject]) bySubject[q.subject] = { correct: 0, total: 0 };
      bySubject[q.subject].total++;
      if (answers[idx] === q.correctIndex) {
        correct++;
        bySubject[q.subject].correct++;
      }
    });
    const pct = quiz.length > 0 ? Math.round((correct / quiz.length) * 100) : 0;
    return { correct, total: quiz.length, pct, bySubject };
  }, [quiz, answers]);

  if (!isOpen) return null;

  const currentQ = quiz[currentIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Timer size={18} className="text-cyan-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Placement Mock Interview Quiz
              </h2>
              <p className="text-[11px] text-slate-500">
                Cross-course SDE readiness check across DBMS, OS, System Design &amp; JS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {stage === 'active' && timed && (
              <span
                className={`px-2.5 py-1 rounded-full font-mono text-xs font-bold border ${
                  secondsLeft <= 30
                    ? 'bg-red-950 text-red-400 border-red-500/40'
                    : 'bg-slate-950 text-cyan-400 border-slate-800'
                }`}
              >
                {formatClock(secondsLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-5">
          {stage === 'setup' && (
            <>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  1. Choose Subject Focus
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubject(s)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                        subject === s
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s === 'All' ? `All 4 Subjects (${MOCK_INTERVIEW_BANK.length})` : s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    2. Number of Questions
                  </label>
                  <div className="flex gap-2">
                    {[5, 10, 15].map((n) => {
                      const capped = Math.min(n, availablePool.length);
                      const disabled = availablePool.length < n && n !== 5;
                      return (
                        <button
                          key={n}
                          type="button"
                          disabled={disabled}
                          onClick={() => setQuestionCount(capped)}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold font-mono border cursor-pointer disabled:opacity-35 ${
                            questionCount === n || (disabled === false && questionCount === capped && n === capped)
                              ? 'bg-cyan-950/60 border-cyan-500 text-cyan-400'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}
                        >
                          {n} Qs
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    3. Timer Mode
                  </label>
                  <button
                    type="button"
                    onClick={() => setTimed((v) => !v)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border text-left flex items-center justify-between cursor-pointer ${
                      timed
                        ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{timed ? 'Timed (45s / question)' : 'Untimed Practice'}</span>
                    <Timer size={14} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={startQuiz}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <Play size={13} className="fill-current" />
                <span>
                  Start Mock Interview ({Math.min(questionCount, availablePool.length)} Questions)
                </span>
              </button>
            </>
          )}

          {stage === 'active' && currentQ && (
            <>
              {/* Progress Bar */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-400">
                    Question {currentIdx + 1} / {quiz.length}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-950/50 border border-cyan-500/30 text-cyan-400">
                    {currentQ.subject}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
                    style={{ width: `${((currentIdx + 1) / quiz.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question */}
              <div className="text-sm font-bold text-slate-100 leading-relaxed select-text">
                {parseInlineCode(currentQ.question)}
              </div>

              {/* Options */}
              <div className="flex flex-col gap-2">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = answers[currentIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                      className={`w-full p-3 rounded-lg border text-left text-xs flex items-center gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-cyan-950/50 border-cyan-500 text-cyan-300 font-semibold'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        {OPTION_LETTERS[oIdx]}
                      </span>
                      <span className="leading-snug">{parseInlineCode(opt)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-xs font-semibold disabled:opacity-35 cursor-pointer"
                >
                  Previous
                </button>
                {currentIdx < quiz.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStage('review')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    <span>Finish &amp; See Score</span>
                  </button>
                )}
              </div>
            </>
          )}

          {stage === 'review' && (
            <>
              {/* Final Score Banner */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center">
                    <Trophy size={22} className="text-cyan-400" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-100 font-mono">
                      Score: {scoreSummary.correct} / {scoreSummary.total} ({scoreSummary.pct}%)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap gap-2">
                      {Object.entries(scoreSummary.bySubject).map(([subj, stat]) => (
                        <span key={subj} className="font-mono">
                          {subj}: <strong className="text-slate-200">{stat.correct}/{stat.total}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStage('setup')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-200 hover:text-cyan-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RotateCcw size={13} />
                  <span>Try Another Quiz</span>
                </button>
              </div>

              {/* Detailed Per-Question Review */}
              <div className="flex flex-col gap-3 select-text">
                {quiz.map((q, idx) => {
                  const picked = answers[idx];
                  const isCorrect = picked === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-lg border flex flex-col gap-2 ${
                        isCorrect
                          ? 'bg-emerald-950/15 border-emerald-500/30'
                          : 'bg-red-950/15 border-red-500/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 text-xs font-semibold text-slate-200">
                        <span>
                          <strong className="font-mono text-cyan-400 mr-1.5">Q{idx + 1}.</strong>
                          {parseInlineCode(q.question)}
                        </span>
                        {isCorrect ? (
                          <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Your answer:{' '}
                        <strong className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>
                          {picked !== undefined ? q.options[picked] : 'Not answered'}
                        </strong>
                        {!isCorrect && (
                          <>
                            {' • '}Correct:{' '}
                            <strong className="text-emerald-400">{q.options[q.correctIndex]}</strong>
                          </>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded border border-slate-800/80 leading-relaxed">
                        {parseInlineCode(q.explanation)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
