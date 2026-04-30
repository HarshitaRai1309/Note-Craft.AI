import { useState } from "react";
import {
  Lightbulb, CheckCircle2, BookOpen, GraduationCap,
  ChevronDown, ChevronUp
} from "lucide-react";

function SectionCard({ heading, content }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="bg-[#14141f] border border-[#1e1e30] hover:border-[#2a2a40]
                 rounded-xl overflow-hidden transition-all duration-200"
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer"
        id={`section-toggle-${heading.replace(/\s+/g, "-").toLowerCase()}`}
      >
        <span className="text-slate-200 font-medium text-sm">{heading}</span>
        {open ? (
          <ChevronUp size={16} className="text-slate-500 shrink-0" />
        ) : (
          <ChevronDown size={16} className="text-slate-500 shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5 animate-fadeIn">
          <div className="h-px bg-[#1e1e30] mb-4" />
          <p className="text-slate-400 text-sm leading-relaxed">{content}</p>
        </div>
      )}
    </div>
  );
}

export default function Summary({ data }) {
  if (!data) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-10 animate-fadeIn">
      {/* Hero */}
      <div>
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20
                        text-violet-400 text-xs font-medium px-3 py-1 rounded-full mb-4">
          ✦ AI Summary
        </div>
        <h2 className="text-3xl font-extrabold text-slate-100 leading-tight mb-4">
          {data.title}
        </h2>
        <p className="text-slate-400 leading-relaxed">{data.overview}</p>
      </div>

      {/* Key Points */}
      <div>
        <div className="flex items-center gap-2 mb-5">
          <Lightbulb size={18} className="text-teal-400" />
          <h3 className="text-lg font-bold text-slate-200">Key Takeaways</h3>
        </div>
        <div className="space-y-3">
          {data.keyPoints?.map((point, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-4 bg-[#0f0f1a] border border-[#1e1e30]
                         hover:border-[#2a2a40] rounded-xl transition-all duration-200"
            >
              <CheckCircle2 size={16} className="text-violet-400 mt-0.5 shrink-0" />
              <p className="text-slate-300 text-sm leading-relaxed">{point}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sections accordion */}
      {data.sections?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-5">
            <BookOpen size={18} className="text-violet-400" />
            <h3 className="text-lg font-bold text-slate-200">Detailed Breakdown</h3>
          </div>
          <div className="space-y-3">
            {data.sections.map((sec, i) => (
              <SectionCard key={i} heading={sec.heading} content={sec.content} />
            ))}
          </div>
        </div>
      )}

      {/* Glossary */}
      {data.importantTerms?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-5">
            <GraduationCap size={18} className="text-teal-400" />
            <h3 className="text-lg font-bold text-slate-200">Key Terms</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.importantTerms.map((item, i) => (
              <div
                key={i}
                className="p-4 bg-[#14141f] border border-[#1e1e30] hover:border-[#2a2a40]
                           rounded-xl transition-all duration-200"
              >
                <p className="text-violet-400 font-medium text-sm mb-1">{item.term}</p>
                <p className="text-slate-500 text-sm leading-relaxed">{item.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
