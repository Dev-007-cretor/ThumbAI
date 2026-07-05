import { useState } from "react";
import API from "../api/axios";

export default function ThumbnailCard({ thumbnail, onDelete }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Delete this thumbnail?")) return;
    setDeleting(true);
    try {
      await API.delete(`/thumbnail/${thumbnail._id}`);
      onDelete(thumbnail._id);
    } catch {
      alert("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    try {
      const res = await API.get(`/thumbnail/download/${thumbnail._id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `thumbnail_${thumbnail._id}.png`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Failed to download");
    }
  };

  return (
    <div className="group relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-400 dark:hover:border-violet-500 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/10">
      {/* Image */}
      <div className="aspect-video bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <img
          src={`http://localhost:3001${thumbnail.imageUrl}`}
          alt={thumbnail.prompt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = "https://placehold.co/640x360/1a1a2e/7c3aed?text=Thumbnail"; }}
        />
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">{thumbnail.prompt}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {new Date(thumbnail.createdAt).toLocaleDateString()}
          </span>
          {thumbnail.style && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400">
              {thumbnail.style}
            </span>
          )}
        </div>
      </div>

      {/* Actions — appear on hover */}
      <div className="absolute inset-x-0 bottom-0 p-3 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/80 to-transparent">
        <button onClick={handleDownload} className="flex-1 py-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur text-white text-xs font-medium transition-colors flex items-center justify-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download
        </button>
        <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2 rounded-lg bg-red-500/80 hover:bg-red-500 backdrop-blur text-white text-xs font-medium transition-colors flex items-center justify-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          {deleting ? "..." : "Delete"}
        </button>
      </div>
    </div>
  );
}
