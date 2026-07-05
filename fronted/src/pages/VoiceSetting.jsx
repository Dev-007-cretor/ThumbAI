import { useState, useEffect, useRef } from "react";
import API from "../api/axios";

const STEPS = [
  { label: "Sample 1" },
  { label: "Sample 2" },
  { label: "Sample 3" },
];

export default function VoiceSettings() {
  const [enrolled, setEnrolled]         = useState(false);
  const [loading, setLoading]           = useState(true);
  const [recording, setRecording]       = useState(false);
  const [countdown, setCountdown]       = useState(3);
  const [samples, setSamples]           = useState([]);
  const [status, setStatus]             = useState("");
  const [error, setError]               = useState("");
  const [success, setSuccess]           = useState("");
  const [deleting, setDeleting]         = useState(false);
  const [enrolling, setEnrolling]       = useState(false);
  const [verifying, setVerifying]       = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [started, setStarted]           = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);
  const countdownRef     = useRef(null);
  const samplesRef       = useRef([]);

  useEffect(() => {
    window.isEnrolling = true;
    return () => { window.isEnrolling = false; };
  }, []);

  useEffect(() => { checkStatus(); }, []);

  const checkStatus = async () => {
    try {
      const res = await API.get("/voice/status");
      setEnrolled(res.data.enrolled);
    } catch {}
    finally { setLoading(false); }
  };

  const recordSample = () => new Promise(async (resolve, reject) => {
    chunksRef.current = [];
    setRecording(true);
    setCountdown(3);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        setRecording(false);
        resolve(new Blob(chunksRef.current, { type: "audio/webm" }));
      };
      mediaRecorder.start();
      let count = 3;
      countdownRef.current = setInterval(() => {
        count--;
        setCountdown(count);
        if (count <= 0) { clearInterval(countdownRef.current); mediaRecorder.stop(); }
      }, 1000);
    } catch (err) {
      setRecording(false);
      reject(new Error("Microphone access denied."));
    }
  });

  const handleRecordNext = async () => {
    setError("");
    const currentIndex = samplesRef.current.length;
    try {
      setStatus(`Recording sample ${currentIndex + 1}...`);
      const blob = await recordSample();
      samplesRef.current = [...samplesRef.current, blob];
      setSamples([...samplesRef.current]);
      if (samplesRef.current.length < 3) {
        setStatus(`Sample ${currentIndex + 1} recorded ✅ Click to record next.`);
      } else {
        setStatus("All 3 samples done! Processing...");
        await handleEnroll(samplesRef.current);
      }
    } catch (err) { setError(err.message); }
  };

  const handleEnroll = async (allSamples) => {
    setEnrolling(true);
    try {
      const formData = new FormData();
      allSamples.forEach((blob, i) => formData.append("audio", blob, `sample_${i}.webm`));
      await API.post("/voice/enroll", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setSuccess("Voice enrolled! Biometric protection is now active.");
      setEnrolled(true);
      setStarted(false);
      setSamples([]);
      samplesRef.current = [];
      setStatus("");
    } catch (err) {
      setError(err.response?.data?.message || "Enrollment failed. Try again.");
      setStarted(false);
      setSamples([]);
      samplesRef.current = [];
      setStatus("");
    } finally { setEnrolling(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await API.delete("/voice/delete");
      setEnrolled(false);
      setVerifyResult(null);
      setSuccess("Voiceprint deleted.");
    } catch { setError("Failed to delete."); }
    finally { setDeleting(false); }
  };

  const handleVerifyTest = async () => {
    setVerifying(true);
    setVerifyResult(null);
    setError("");
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const formData = new FormData();
        formData.append("audio", new Blob(chunksRef.current, { type: "audio/webm" }), "verify.webm");
        try {
          const res = await API.post("/voice/verify", formData, { headers: { "Content-Type": "multipart/form-data" } });
          setVerifyResult(res.data);
        } catch (err) {
          setError("Verification failed: " + (err.response?.data?.message || err.message));
        } finally { setVerifying(false); }
      };
      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), 3000);
    } catch { setVerifying(false); setError("Microphone access denied."); }
  };

  const resetEnrollment = () => {
    setStarted(false); setSamples([]); samplesRef.current = [];
    setStatus(""); setError(""); setSuccess(""); setRecording(false);
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Voice Biometric</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">Train ThumbAI to recognize only your voice</p>
        </div>

        {/* status card */}
        <div className={`rounded-2xl border p-5 mb-6 flex items-center gap-4 ${enrolled ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"}`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${enrolled ? "bg-green-500" : "bg-zinc-300 dark:bg-zinc-600"}`}>
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          </div>
          <div>
            <p className="font-semibold text-zinc-900 dark:text-white">{enrolled ? "Voice enrolled ✅" : "Not enrolled"}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{enrolled ? "ThumbAI will only respond to your voice" : "Enroll your voice to activate biometric protection"}</p>
          </div>
        </div>

        {success && <div className="px-4 py-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm mb-4">{success}</div>}
        {error   && <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm mb-4">{error}</div>}

        {/* not started */}
        {!enrolled && !started && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="font-semibold text-zinc-800 dark:text-zinc-200 mb-2">How it works</h2>
            <ul className="space-y-2 mb-6">
              {["Record 3 short voice samples","Extract your unique MFCC voice features","Voiceprint stored securely in database","Hey ThumbAI only responds to your voice"].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                  <span className="text-violet-500 font-bold mt-0.5">{i+1}.</span>{item}
                </li>
              ))}
            </ul>
            <button onClick={() => setStarted(true)} className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-colors">
              Start Voice Enrollment
            </button>
          </div>
        )}

        {/* enrollment in progress */}
        {!enrolled && started && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
            {/* step indicators */}
            <div className="flex items-center justify-center gap-3 mb-8">
              {STEPS.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${samples.length > i ? "bg-green-500 text-white" : samples.length === i ? "bg-violet-600 text-white" : "bg-zinc-200 dark:bg-zinc-700 text-zinc-400"}`}>
                    {samples.length > i ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> : i+1}
                  </div>
                  {i < 2 && <div className={`w-8 h-px ${samples.length > i ? "bg-green-500" : "bg-zinc-200 dark:bg-zinc-700"}`} />}
                </div>
              ))}
            </div>

            <div className="text-center">
              {/* mic orb */}
              {samples.length < 3 && !enrolling && (
                <div className="flex justify-center mb-6">
                  <div className={`relative w-24 h-24 rounded-full flex items-center justify-center ${recording ? "bg-red-500 shadow-xl shadow-red-500/40" : "bg-violet-600 shadow-xl shadow-violet-500/40"}`}>
                    {recording && <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-30" />}
                    <svg className="w-10 h-10 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                    </svg>
                  </div>
                </div>
              )}

              {/* countdown */}
              {recording && (
                <div className="mb-4">
                  <p className="text-3xl font-bold text-red-500">{countdown}</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Recording... speak now!</p>
                </div>
              )}

              {/* status */}
              {status && !recording && !enrolling && (
                <p className="text-sm text-green-600 dark:text-green-400 mb-4">{status}</p>
              )}

              {/* processing */}
              {enrolling && (
                <div className="py-4">
                  <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Processing voice samples...</p>
                </div>
              )}

              {/* record button — simple and clean */}
              {!recording && !enrolling && samples.length < 3 && (
                <button onClick={handleRecordNext} className="px-8 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-colors">
                  {samples.length === 0 ? "Start Recording" : `Record Sample ${samples.length + 1}`}
                </button>
              )}
            </div>

            {!recording && !enrolling && (
              <button onClick={resetEnrollment} className="w-full mt-6 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                Cancel
              </button>
            )}
          </div>
        )}

        {/* enrolled actions */}
        {enrolled && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="font-semibold text-zinc-800 dark:text-zinc-200 mb-1">Test Your Voice</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Verify your voice matches the enrolled voiceprint</p>
              {verifyResult && (
                <div className={`px-4 py-3 rounded-xl border mb-4 ${verifyResult.match ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"}`}>
                  <p className="text-sm font-semibold">{verifyResult.match ? "✅ Voice matched!" : "❌ Voice not recognized"}</p>
                  <p className="text-xs mt-1">Confidence: {(verifyResult.score * 100).toFixed(1)}% (threshold: {(verifyResult.threshold * 100).toFixed(0)}%)</p>
                </div>
              )}
              <button onClick={handleVerifyTest} disabled={verifying} className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                {verifying ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Recording 3 seconds...</> : "Test Voice Match"}
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="font-semibold text-zinc-800 dark:text-zinc-200 mb-1">Re-enroll Voice</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Record new samples to update your voiceprint</p>
              <button onClick={() => { setEnrolled(false); setStarted(false); setSamples([]); samplesRef.current = []; setSuccess(""); setError(""); }} className="w-full py-2.5 rounded-xl border border-violet-300 dark:border-violet-700 text-violet-600 dark:text-violet-400 text-sm font-semibold hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors">
                Re-enroll
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-red-200 dark:border-red-800 p-6">
              <h2 className="font-semibold text-zinc-800 dark:text-zinc-200 mb-1">Delete Voiceprint</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Remove voice data — assistant responds to everyone again</p>
              <button onClick={handleDelete} disabled={deleting} className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                {deleting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Delete Voiceprint"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}