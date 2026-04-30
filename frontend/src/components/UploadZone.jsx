import { useState, useRef } from "react";
import { UploadCloud, FileText, X, Sparkles, BookOpen, AlertCircle } from "lucide-react";

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "text/plain",
  "text/markdown",
];
const ACCEPTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".txt", ".md"];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function UploadZone({ onAnalyze }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const inputRef = useRef(null);

  function validateFile(f) {
    if (!f) return "No file selected.";
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext) && !ACCEPTED_TYPES.includes(f.type)) {
      return `Unsupported file type (${ext}). Use PDF, PNG, JPG, TXT, or MD.`;
    }
    if (f.size > MAX_SIZE) {
      return "File too large (max 10 MB).";
    }
    return "";
  }

  function handleFile(f) {
    const err = validateFile(f);
    if (err) {
      setFileError(err);
      setFile(null);
    } else {
      setFileError("");
      setFile(f);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  function onDragOver(e) {
    e.preventDefault();
    setDragging(true);
  }

  function onDragLeave() {
    setDragging(false);
  }

  function onInputChange(e) {
    const f = e.target.files[0];
    if (f) handleFile(f);
  }

  function removeFile() {
    setFile(null);
    setFileError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16 bg-[#080810]">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-violet-600/20 rounded-xl border border-violet-500/30">
          <BookOpen size={28} className="text-violet-400" />
        </div>
        <h1 className="text-5xl font-extrabold text-slate-100 tracking-tight">
          Study<span className="text-violet-400">AI</span>
        </h1>
      </div>

      <p className="text-slate-400 text-lg mb-12 text-center max-w-md leading-relaxed">
        Upload your notes.{" "}
        <span className="text-teal-400">Let AI do the rest.</span>
      </p>

      {/* Drop Zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          w-full max-w-lg rounded-2xl border-2 border-dashed cursor-pointer
          flex flex-col items-center justify-center p-16 gap-4
          transition-all duration-200
          ${dragging
            ? "border-violet-400 shadow-[0_0_30px_rgba(124,58,237,0.3)] bg-violet-950/10"
            : "border-violet-800 hover:border-violet-600 hover:shadow-[0_0_20px_rgba(124,58,237,0.15)] bg-[#0f0f1a]"
          }
        `}
      >
        <div className={`p-4 rounded-full border transition-all duration-200 ${dragging ? "border-violet-400 bg-violet-600/20" : "border-violet-800 bg-violet-900/20"}`}>
          <UploadCloud size={40} className={`transition-colors duration-200 ${dragging ? "text-violet-300" : "text-violet-500"}`} />
        </div>

        <div className="text-center">
          <p className="text-slate-200 font-medium text-base">
            Drag &amp; drop your notes here
          </p>
          <p className="text-slate-500 text-sm mt-1">or click to browse</p>
        </div>

        <div className="flex items-center gap-2 mt-1">
          <div className="h-px w-12 bg-[#1e1e30]" />
          <span className="text-slate-600 text-xs">Supports PDF, PNG, JPG, TXT, MD</span>
          <div className="h-px w-12 bg-[#1e1e30]" />
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          className="hidden"
          onChange={onInputChange}
          id="file-input"
        />
      </div>

      {/* File error */}
      {fileError && (
        <div className="flex items-center gap-2 mt-3 text-red-400 text-sm">
          <AlertCircle size={15} />
          <span>{fileError}</span>
        </div>
      )}

      {/* Selected file pill */}
      {file && (
        <div className="mt-4 flex items-center gap-3 bg-[#14141f] border border-[#1e1e30] rounded-full px-5 py-2.5 max-w-lg w-full animate-fadeIn">
          <FileText size={16} className="text-teal-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-slate-200 text-sm font-medium truncate">{file.name}</p>
            <p className="text-slate-500 text-xs">{formatBytes(file.size)}</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); removeFile(); }}
            className="text-slate-500 hover:text-slate-300 transition-colors duration-200 cursor-pointer active:scale-95 transition-transform"
            aria-label="Remove file"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Analyze Button */}
      <button
        id="analyze-btn"
        onClick={() => file && onAnalyze(file)}
        disabled={!file}
        className={`
          mt-6 w-full max-w-lg flex items-center justify-center gap-2.5
          px-8 py-4 rounded-2xl font-medium text-base
          transition-all duration-200 active:scale-95
          ${file
            ? "bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] cursor-pointer"
            : "bg-[#14141f] text-slate-600 border border-[#1e1e30] cursor-not-allowed"
          }
        `}
      >
        <Sparkles size={18} />
        Analyze Notes with AI
      </button>

      {/* Feature badges */}
      <div className="flex flex-wrap justify-center gap-3 mt-10">
        {["Summary", "Flashcards", "Quiz", "Mind Map"].map((feat) => (
          <span
            key={feat}
            className="text-xs text-slate-500 border border-[#1e1e30] bg-[#0f0f1a] rounded-full px-3 py-1"
          >
            ✦ {feat}
          </span>
        ))}
      </div>
    </div>
  );
}
