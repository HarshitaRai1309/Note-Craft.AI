import { useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import UploadZone from "./components/UploadZone";
import Loader from "./components/Loader";
import TabBar from "./components/TabBar";
import Summary from "./components/Summary";
import Flashcards from "./components/Flashcards";
import Quiz from "./components/Quiz";
import MindMap from "./components/MindMap";
import { runChat, fileToBase64, parseJSON } from "./utils/gemini";

// ─── Prompts ────────────────────────────────────────────────────────────────

const SUMMARY_PROMPT = `Analyze these student notes and return ONLY a valid JSON object with no markdown or backticks:
{
  "title": "Topic title inferred from notes",
  "overview": "2-3 sentence overview of the entire content",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "sections": [{ "heading": "Section heading", "content": "Explanation paragraph" }],
  "importantTerms": [{ "term": "Term", "definition": "Definition" }]
}`;

function FLASHCARDS_PROMPT(summaryText) {
  return `Based on this content: ${summaryText}

Return ONLY a valid JSON array of 10 flashcards with no markdown or backticks:
[{ "id": 1, "front": "Question or concept", "back": "Answer or explanation" }]
Vary question types: definitions, applications, comparisons, examples.`;
}

function QUIZ_PROMPT(summaryText) {
  return `Based on this content: ${summaryText}

Return ONLY a valid JSON array of 8 multiple choice questions with no markdown or backticks:
[{
  "id": 1,
  "question": "Question text",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 0,
  "explanation": "Why this answer is correct"
}]
Test genuine understanding, not just memorization.`;
}

function MINDMAP_PROMPT(summaryText) {
  return `Based on this content: ${summaryText}

Return ONLY a valid JSON object for a mind map with no markdown or backticks:
{
  "centerNode": "Main Topic",
  "branches": [{
    "id": "branch-1",
    "label": "Branch Topic",
    "children": [
      { "id": "child-1-1", "label": "Subtopic" },
      { "id": "child-1-2", "label": "Subtopic" }
    ]
  }]
}
Return exactly 5 branches, each with 3-4 children. Keep all labels under 5 words.`;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function App() {
  const [phase, setPhase] = useState("upload");         // "upload" | "results"
  const [fileData, setFileData] = useState(null);       // { base64, mimeType }
  const [activeTab, setActiveTab] = useState("summary");

  const [summaryData,   setSummaryData]   = useState(null);
  const [flashcardsData, setFlashcardsData] = useState(null);
  const [quizData,       setQuizData]       = useState(null);
  const [mindmapData,    setMindmapData]    = useState(null);

  const [loading,     setLoading]     = useState(false);
  const [loadingMsg,  setLoadingMsg]  = useState("");
  const [error,       setError]       = useState(null);

  // Per-tab retry errors
  const [tabErrors, setTabErrors] = useState({
    summary: null, flashcards: null, quiz: null, mindmap: null,
  });

  function setTabError(tab, msg) {
    setTabErrors((prev) => ({ ...prev, [tab]: msg }));
  }
  function clearTabError(tab) {
    setTabErrors((prev) => ({ ...prev, [tab]: null }));
  }

  // ── Main analyze flow ──────────────────────────────────────────────────────
  async function handleAnalyze(file) {
    setError(null);
    setTabErrors({ summary: null, flashcards: null, quiz: null, mindmap: null });

    try {
      setLoading(true);
      setLoadingMsg("Reading your notes...");

      const base64 = await fileToBase64(file);
      const fd = { base64, mimeType: file.type || "text/plain" };
      setFileData(fd);

      // 1. Summary (with file)
      setLoadingMsg("Summarizing your notes...");
      let summaryText = "";
      try {
        const rawSummary = await runChat(SUMMARY_PROMPT, fd);
        const parsed = parseJSON(rawSummary);
        setSummaryData(parsed);
        summaryText = JSON.stringify(parsed);
      } catch (err) {
        console.error("Summary raw:", err);
        setTabError("summary", err.message);
      }

      // 2. Flashcards (text only)
      setLoadingMsg("Building flashcards...");
      try {
        const rawFlash = await runChat(FLASHCARDS_PROMPT(summaryText));
        setFlashcardsData(parseJSON(rawFlash));
      } catch (err) {
        console.error("Flashcards raw:", err);
        setTabError("flashcards", err.message);
      }

      // 3. Quiz
      setLoadingMsg("Preparing quiz...");
      try {
        const rawQuiz = await runChat(QUIZ_PROMPT(summaryText));
        setQuizData(parseJSON(rawQuiz));
      } catch (err) {
        console.error("Quiz raw:", err);
        setTabError("quiz", err.message);
      }

      // 4. Mind map
      setLoadingMsg("Drawing mind map...");
      try {
        const rawMap = await runChat(MINDMAP_PROMPT(summaryText));
        setMindmapData(parseJSON(rawMap));
      } catch (err) {
        console.error("MindMap raw:", err);
        setTabError("mindmap", err.message);
      }

      setLoading(false);
      setPhase("results");
    } catch (err) {
      setLoading(false);
      setError(err.message || "Something went wrong. Please try again.");
    }
  }

  // ── Per-tab retry ──────────────────────────────────────────────────────────
  async function retryTab(tab) {
    if (!fileData && !summaryData) return;
    clearTabError(tab);
    const summaryText = summaryData ? JSON.stringify(summaryData) : "";

    try {
      if (tab === "summary") {
        setLoadingMsg("Retrying summary...");
        setLoading(true);
        const raw = await runChat(SUMMARY_PROMPT, fileData);
        setSummaryData(parseJSON(raw));
      } else if (tab === "flashcards") {
        setLoadingMsg("Retrying flashcards...");
        setLoading(true);
        const raw = await runChat(FLASHCARDS_PROMPT(summaryText));
        setFlashcardsData(parseJSON(raw));
      } else if (tab === "quiz") {
        setLoadingMsg("Retrying quiz...");
        setLoading(true);
        const raw = await runChat(QUIZ_PROMPT(summaryText));
        setQuizData(parseJSON(raw));
      } else if (tab === "mindmap") {
        setLoadingMsg("Retrying mind map...");
        setLoading(true);
        const raw = await runChat(MINDMAP_PROMPT(summaryText));
        setMindmapData(parseJSON(raw));
      }
    } catch (err) {
      setTabError(tab, err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── Reset ──────────────────────────────────────────────────────────────────
  function handleReset() {
    setPhase("upload");
    setFileData(null);
    setSummaryData(null);
    setFlashcardsData(null);
    setQuizData(null);
    setMindmapData(null);
    setError(null);
    setTabErrors({ summary: null, flashcards: null, quiz: null, mindmap: null });
    setActiveTab("summary");
  }

  // ── Tab content resolver ───────────────────────────────────────────────────
  function renderTabContent() {
    if (tabErrors[activeTab]) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-16 flex flex-col items-center gap-4 animate-fadeIn">
          <div className="p-4 bg-red-900/20 border border-red-800/50 rounded-full">
            <AlertCircle size={28} className="text-red-400" />
          </div>
          <p className="text-slate-300 font-medium text-center">{tabErrors[activeTab]}</p>
          <button
            id={`retry-${activeTab}-btn`}
            onClick={() => retryTab(activeTab)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#14141f] border border-[#1e1e30]
                       hover:bg-[#1a1a28] text-slate-300 text-sm transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <RefreshCw size={14} />
            Try Again
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case "summary":
        return summaryData ? <Summary data={summaryData} /> : <EmptyTab />;
      case "flashcards":
        return flashcardsData ? <Flashcards data={flashcardsData} /> : <EmptyTab />;
      case "quiz":
        return quizData ? <Quiz data={quizData} /> : <EmptyTab />;
      case "mindmap":
        return mindmapData ? <MindMap data={mindmapData} /> : <EmptyTab />;
      default:
        return null;
    }
  }

  // ── Upload phase ───────────────────────────────────────────────────────────
  if (phase === "upload") {
    return (
      <div className="min-h-screen bg-[#080810]">
        {loading && <Loader message={loadingMsg} />}

        {error && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4 animate-fadeIn">
            <div className="flex items-center gap-3 bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3">
              <AlertCircle size={18} className="text-red-400 shrink-0" />
              <p className="text-red-300 text-sm flex-1">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-300 cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <UploadZone onAnalyze={handleAnalyze} />
      </div>
    );
  }

  // ── Results phase ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#080810]">
      {loading && <Loader message={loadingMsg} />}

      <TabBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onReset={handleReset}
      />

      <main className="pb-8">
        {renderTabContent()}
      </main>
    </div>
  );
}

function EmptyTab() {
  return (
    <div className="flex items-center justify-center py-24 text-slate-600 text-sm">
      No data available for this tab.
    </div>
  );
}
