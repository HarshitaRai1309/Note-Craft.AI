import { BookOpen, RotateCcw, ScrollText, Layers, ClipboardList, Network } from "lucide-react";

const TABS = [
  { id: "summary",    label: "Summary",    icon: ScrollText    },
  { id: "flashcards", label: "Flashcards", icon: Layers        },
  { id: "quiz",       label: "Quiz",       icon: ClipboardList },
  { id: "mindmap",    label: "Mind Map",   icon: Network       },
];

export default function TabBar({ activeTab, setActiveTab, onReset }) {
  return (
    <div className="sticky top-0 z-40 bg-[#080810]/95 backdrop-blur-md border-b border-[#1e1e30]">
      {/* Top header */}
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-violet-400" />
          <span className="text-slate-100 font-bold text-lg" style={{ fontFamily: "Syne, sans-serif" }}>
            Study<span className="text-violet-400">AI</span>
          </span>
        </div>

        <button
          id="upload-new-btn"
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm text-slate-400
                     border border-[#1e1e30] bg-[#0f0f1a] hover:bg-[#1a1a28] hover:text-slate-200
                     transition-all duration-200 active:scale-95 cursor-pointer"
        >
          <RotateCcw size={14} />
          Upload New
        </button>
      </div>

      {/* Tab row */}
      <div className="max-w-5xl mx-auto px-4 pb-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`
              flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap
              transition-all duration-200 cursor-pointer active:scale-95
              ${activeTab === id
                ? "bg-violet-600 text-white shadow-[0_0_12px_rgba(124,58,237,0.4)]"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1a28]"
              }
            `}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
