import { useState } from "react";
import {
  CheckCircle2, XCircle, Info, RotateCcw,
  Trophy, TrendingUp, BookOpen
} from "lucide-react";

export default function Quiz({ data }) {
  const [answers, setAnswers] = useState({});       // { questionId: selectedIndex }
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = Object.keys(answers).length === data.length;
  const score = submitted
    ? data.filter((q) => answers[q.id] === q.correctIndex).length
    : 0;
  const pct = submitted ? Math.round((score / data.length) * 100) : 0;

  function select(qId, optIdx) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  }

  function retake() {
    setAnswers({});
    setSubmitted(false);
  }

  function ScoreBadge() {
    if (pct >= 80) return (
      <div className="flex items-center gap-2 text-teal-400">
        <Trophy size={20} />
        <span className="font-medium">Excellent work!</span>
      </div>
    );
    if (pct >= 50) return (
      <div className="flex items-center gap-2 text-violet-400">
        <TrendingUp size={20} />
        <span className="font-medium">Good effort!</span>
      </div>
    );
    return (
      <div className="flex items-center gap-2 text-slate-400">
        <BookOpen size={20} />
        <span className="font-medium">Keep studying!</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Score card — shown after submit */}
      {submitted && (
        <div className="mb-8 p-6 bg-[#14141f] border border-[#1e1e30] rounded-2xl animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-slate-500 text-xs mb-1 uppercase tracking-wider">Your Score</p>
              <p className="text-5xl font-extrabold text-slate-100" style={{ fontFamily: "Syne, sans-serif" }}>
                {score} <span className="text-slate-500 text-3xl">/ {data.length}</span>
              </p>
            </div>
            <ScoreBadge />
          </div>

          <div className="mt-4 w-full bg-[#1e1e30] rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-700 ${
                pct >= 80 ? "bg-teal-500" : pct >= 50 ? "bg-violet-600" : "bg-red-500"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-right text-xs text-slate-500 mt-1">{pct}%</p>

          <button
            id="retake-btn"
            onClick={retake}
            className="mt-5 flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0f0f1a]
                       border border-[#1e1e30] hover:bg-[#1a1a28] text-slate-400 hover:text-slate-200
                       text-sm transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <RotateCcw size={14} />
            Retake Quiz
          </button>
        </div>
      )}

      {/* Questions */}
      <div className="space-y-5 pb-24">
        {data.map((q, qi) => {
          const selected = answers[q.id];
          const isCorrect = submitted && selected === q.correctIndex;
          const isWrong = submitted && selected !== undefined && selected !== q.correctIndex;

          return (
            <div
              key={q.id}
              id={`question-${q.id}`}
              className="bg-[#14141f] border border-[#1e1e30] hover:border-[#2a2a40]
                         rounded-xl p-6 transition-all duration-200"
            >
              {/* Question text */}
              <div className="flex items-start gap-3 mb-4">
                <span className="text-violet-500 text-xs font-bold mt-0.5 shrink-0">Q{qi + 1}</span>
                <p className="text-slate-200 text-sm leading-relaxed font-medium">{q.question}</p>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {q.options.map((opt, oi) => {
                  const isThisSelected = selected === oi;
                  const isThisCorrect = submitted && oi === q.correctIndex;
                  const isThisWrong = submitted && isThisSelected && oi !== q.correctIndex;

                  let optClass =
                    "w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all duration-200 cursor-pointer active:scale-95";

                  if (!submitted) {
                    optClass += isThisSelected
                      ? " bg-violet-900/50 border-violet-600 text-violet-200"
                      : " bg-transparent border-[#1e1e30] text-slate-300 hover:bg-[#1a1a28] hover:border-[#2a2a40]";
                  } else if (isThisCorrect) {
                    optClass += " bg-green-900/30 border-green-600/60 text-green-300";
                  } else if (isThisWrong) {
                    optClass += " bg-red-900/30 border-red-600/60 text-red-300";
                  } else {
                    optClass += " bg-transparent border-[#1e1e30] text-slate-500 opacity-50";
                  }

                  return (
                    <button
                      key={oi}
                      id={`q${q.id}-opt${oi}`}
                      onClick={() => select(q.id, oi)}
                      disabled={submitted}
                      className={optClass}
                    >
                      <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                        {submitted && isThisCorrect && <CheckCircle2 size={16} className="text-green-400" />}
                        {submitted && isThisWrong   && <XCircle      size={16} className="text-red-400"   />}
                        {!submitted && (
                          <span className={`w-4 h-4 rounded-full border ${isThisSelected ? "border-violet-500 bg-violet-600" : "border-[#2a2a40]"}`} />
                        )}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {submitted && q.explanation && (
                <div className="mt-4 flex items-start gap-2.5 bg-[#0a0a15] border border-[#1e1e30] rounded-lg p-3 animate-fadeIn">
                  <Info size={14} className="text-teal-400 mt-0.5 shrink-0" />
                  <p className="text-slate-400 text-xs leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sticky submit bar */}
      {!submitted && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#080810]/95 backdrop-blur-md border-t border-[#1e1e30] px-4 py-4">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            <p className="text-slate-500 text-sm">
              <span className="text-slate-300 font-medium">{Object.keys(answers).length}</span>
              {" "}of{" "}
              <span className="text-slate-300 font-medium">{data.length}</span>
              {" "}answered
            </p>
            <button
              id="submit-quiz-btn"
              onClick={() => setSubmitted(true)}
              disabled={!allAnswered}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 active:scale-95
                ${allAnswered
                  ? "bg-violet-600 hover:bg-violet-500 text-white cursor-pointer shadow-[0_0_12px_rgba(124,58,237,0.4)]"
                  : "bg-[#14141f] text-slate-600 border border-[#1e1e30] cursor-not-allowed"
                }`}
            >
              Submit Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
