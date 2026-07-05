import { useNavigate } from "react-router-dom";
import useVoiceAssistant from "../hooks/useVoiceAssitand";

export default function VoiceAssistant({ onGenerate, onWrite, onBuy }) {
  const navigate = useNavigate();
  const { mode, feedback, isVerifying } = useVoiceAssistant({
    onGenerate,
    onWrite,
    onBuy,
    navigate
  });

  return (
    <div className="fixed bottom-6 right-6 flex flex-col items-end gap-3 z-50">

      {/* feedback bubble */}
      {feedback && (
        <div className={`px-4 py-2.5 rounded-2xl text-xs font-medium shadow-lg max-w-56 text-center transition-all duration-300 ${
          mode === "awake"
            ? "bg-violet-600 text-white"
            : mode === "listening"
            ? "bg-green-500 text-white"
            : mode === "verifying"
            ? "bg-amber-500 text-white"
            : "bg-zinc-800 dark:bg-zinc-700 text-white"
        }`}>
          {feedback}
        </div>
      )}

      {/* assistant orb */}
      <div className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 ${
        mode === "awake"
          ? "bg-violet-600 shadow-xl shadow-violet-500/50 scale-110"
          : mode === "listening"
          ? "bg-green-500 shadow-xl shadow-green-500/50 scale-110"
          : mode === "verifying"
          ? "bg-amber-500 shadow-xl shadow-amber-500/50 scale-110"
          : "bg-zinc-800 dark:bg-zinc-700 shadow-lg"
      }`}>

        {/* pulse rings */}
        {(mode === "awake" || mode === "listening" || mode === "verifying") && (
          <>
            <div className={`absolute inset-0 rounded-full animate-ping opacity-30 ${
              mode === "awake"     ? "bg-violet-500" :
              mode === "verifying" ? "bg-amber-500"  : "bg-green-500"
            }`} />
            <div className={`absolute -inset-2 rounded-full animate-pulse opacity-20 ${
              mode === "awake"     ? "bg-violet-500" :
              mode === "verifying" ? "bg-amber-500"  : "bg-green-500"
            }`} />
          </>
        )}

        {/* idle icon */}
        {mode === "idle" && (
          <svg className="w-7 h-7 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
        )}

        {/* awake icon */}
        {mode === "awake" && (
          <svg className="w-7 h-7 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}

        {/* verifying icon - fingerprint like */}
        {mode === "verifying" && (
          <svg className="w-7 h-7 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
          </svg>
        )}

        {/* listening - bouncing bars */}
        {mode === "listening" && (
          <div className="flex items-end gap-0.5 relative z-10">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-1 bg-white rounded-full animate-bounce"
                style={{ height: `${8 + i * 4}px`, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* label */}
      <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center">
        {mode === "idle"      && "Always listening"}
        {mode === "awake"     && "Speak your command..."}
        {mode === "verifying" && "Verifying voice..."}
        {mode === "listening" && "Processing..."}
      </p>
    </div>
  );
}