import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Shuffle, Eye } from "lucide-react";

export default function Flashcards({ data }) {
  const [cards, setCards] = useState(data);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Reset flip whenever the card changes
  useEffect(() => {
    setFlipped(false);
  }, [index]);

  function prev() {
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  }

  function next() {

    setIndex((i) => (i + 1) % cards.length);
  }

  function shuffle() {
    setCards([...cards].sort(() => Math.random() - 0.5));
    setIndex(0);
    setFlipped(false);
  }

  const card = cards[index];
  const progress = ((index + 1) / cards.length) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Counter + Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-500 text-sm">Card</span>
          <span className="text-slate-300 font-medium text-sm">
            {index + 1} / {cards.length}
          </span>
        </div>
        <div className="w-full bg-[#1e1e30] rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-violet-600 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Card area */}
      <div
        className="perspective-wrapper h-72 cursor-pointer mb-8"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        aria-label="Flip card"
        id="flashcard-area"
      >
        <div className={`card-inner ${flipped ? "flipped" : ""}`}>
          {/* Front */}
          <div className="card-front bg-[#14141f] border border-violet-900/60 shadow-xl">
            <p className="text-slate-200 text-center font-medium text-lg leading-relaxed">
              {card.front}
            </p>
            <div className="absolute bottom-5 flex items-center gap-1.5 text-slate-600 text-xs">
              <Eye size={12} />
              Click to reveal
            </div>
          </div>

          {/* Back */}
          <div className="card-back bg-violet-950 border border-violet-600/50 shadow-xl">
            <div className="absolute top-4 left-4 text-violet-500 text-xs font-medium tracking-wider uppercase">
              Answer
            </div>
            <p className="text-violet-100 text-center leading-relaxed text-base">
              {card.back}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          id="prev-card-btn"
          onClick={prev}
          className="w-11 h-11 rounded-full bg-[#14141f] border border-[#1e1e30] hover:bg-[#1a1a28]
                     hover:border-[#2a2a40] flex items-center justify-center text-slate-400
                     hover:text-slate-200 transition-all duration-200 active:scale-95 cursor-pointer"
          aria-label="Previous card"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          id="shuffle-btn"
          onClick={shuffle}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#14141f] border border-[#1e1e30]
                     hover:bg-[#1a1a28] hover:border-[#2a2a40] text-slate-400 hover:text-teal-400 text-sm
                     transition-all duration-200 active:scale-95 cursor-pointer"
        >
          <Shuffle size={15} />
          Shuffle
        </button>

        <button
          id="next-card-btn"
          onClick={next}
          className="w-11 h-11 rounded-full bg-[#14141f] border border-[#1e1e30] hover:bg-[#1a1a28]
                     hover:border-[#2a2a40] flex items-center justify-center text-slate-400
                     hover:text-slate-200 transition-all duration-200 active:scale-95 cursor-pointer"
          aria-label="Next card"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Hint text */}
      <p className="text-center text-slate-600 text-xs mt-6">
        Tap the card to flip • Use arrows to navigate
      </p>
    </div>
  );

