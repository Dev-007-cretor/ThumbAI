import useVoiceCommand from "../hooks/useVoiceCommand";

export default function VoiceButton({ onGenerate, onWrite, onBuy }) {
  const { listening, feedback, startListening, stopListening } = useVoiceCommand({
    onGenerate,
    onWrite,
    onBuy,
  });

  return (
    <div className="fixed bottom-6 right-6 flex flex-col items-end gap-2 z-50">

      {/* feedback bubble */}
      {feedback && (
        <div className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-medium shadow-lg max-w-48 text-center animate-fade-in">
          {feedback}
        </div>
      )}

      {/* mic button */}
      <button
        onClick={listening ? stopListening : startListening}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
          listening
            ? "bg-red-500 hover:bg-red-600 scale-110 shadow-red-500/40"
            : "bg-violet-600 hover:bg-violet-700 shadow-violet-500/40"
        }`}
      >
        {listening ? (
          // pulsing animation when listening
          <div className="relative flex items-center justify-center">
            <div className="absolute w-10 h-10 bg-red-400 rounded-full animate-ping opacity-40" />
            <svg className="w-6 h-6 text-white relative" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          </div>
        ) : (
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
        )}
      </button>
    </div>
  );
}