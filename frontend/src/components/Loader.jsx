export default function Loader({ message }) {
  return (
    <div className="fixed inset-0 bg-[#080810]/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 gap-5">
      {/* Spinner */}
      <div className="relative w-16 h-16">
        <div className="w-16 h-16 rounded-full border-4 border-violet-900 border-t-violet-400 animate-spin" />
        <div className="absolute inset-0 rounded-full bg-violet-500/5" />
      </div>

      {/* Message */}
      <p className="text-slate-300 text-sm font-medium tracking-wide">{message}</p>

      {/* Bounce dots */}
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-violet-500 dot-bounce" />
        <span className="w-2 h-2 rounded-full bg-violet-500 dot-bounce" />
        <span className="w-2 h-2 rounded-full bg-violet-500 dot-bounce" />
      </div>
    </div>
  );
}
