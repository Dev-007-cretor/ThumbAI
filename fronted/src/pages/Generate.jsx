import { useState } from "react";
import API from "../api/axios";
import VoiceAssistant from "../components/VoiceAssitants";
const STYLES = ["cinematic", "minimal", "vibrant", "dark", "neon", "retro"];

export default function Generate() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await API.post("/thumbnail/generate", { prompt, style });
      setResult(res.data);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Generation failed.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    try {
      const res = await API.get(`/thumbnail/download/${result.id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = result.image;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Download failed");
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Generate thumbnail</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">Describe your video and we'll create a click-worthy thumbnail</p>
        </div>

        {/* Form card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-5">

          {/* Prompt */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">What's your video about?</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Epic Minecraft survival challenge with dramatic lighting..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition resize-none"
            />
          </div>

          {/* Style selector */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Style</label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                    style === s
                      ? "bg-violet-600 text-white"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate thumbnail
              </>
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="mt-6 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="aspect-video bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
            <div className="p-4 space-y-2">
              <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse w-3/4" />
              <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse w-1/2" />
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-6 rounded-2xl overflow-hidden border border-violet-200 dark:border-violet-800 bg-white dark:bg-zinc-900 shadow-xl shadow-violet-500/10">
            <img
              src={`http://localhost:3001/uploads/${result.image}`}
              alt="Generated thumbnail"
              className="w-full aspect-video object-cover"
            />
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Thumbnail ready!</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{result.image}</p>
              </div>
              <button
                onClick={handleDownload}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download
              </button>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Tips for better results</p>
          <ul className="space-y-1.5">
            {[
              "Be specific — mention the main subject, action, and mood",
              "Include emotional triggers like 'shocking', 'insane', 'dramatic'",
              "Mention the background setting for more context",
            ].map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="text-violet-500 mt-0.5">→</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <VoiceAssistant
        onGenerate={() => { if (prompt.trim()) handleGenerate(); }}
        onWrite={(text) => setPrompt(text)}
      />
    </div>
  );
}
