import { useEffect, useRef, useState, useCallback } from "react";
import API from "../api/axios";

const RESPONSES = {
  wake:          ["Hello! How can I help you?", "Hey there! What can I do for you?", "Hi! I'm listening!"],
  verifying:     "Let me verify your voice...",
  verified:      "Voice verified! What would you like to do?",
  rejected:      "Sorry, I don't recognize your voice.",
  not_enrolled:  "Voice biometric is not set up. Go to Voice Settings to enroll.",
  generate:      "Sure! Generating your thumbnail now...",
  write:         (text) => `Got it! Writing "${text}" for you!`,
  dashboard:     "Opening your dashboard!",
  generate_page: "Let's create something amazing!",
  credits:       "Opening credits page!",
  buy_starter:   "Opening starter plan for you!",
  buy_creator:   "Opening creator plan!",
  buy_pro:       "Opening pro plan, our best value!",
  logout:        "Goodbye! See you soon!",
  help:          "You can say: generate thumbnail, go to dashboard, go to credits, buy starter, buy creator, buy pro, or logout!",
  unknown:       "Sorry, I didn't understand that. Say help to hear available commands.",
};

function speak(text) {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang    = "en-IN";
  utter.rate    = 0.95;
  utter.pitch   = 1.1;
  utter.volume  = 1;
  const voices  = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.includes("en") && v.name.toLowerCase().includes("female"))
    || voices.find(v => v.lang.includes("en"))
    || voices[0];
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
}

function randomResponse(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// record 3 seconds of audio and return blob
function recordAudio(duration = 3) {
  return new Promise(async (resolve, reject) => {
    try {
      const stream       = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      const chunks       = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        resolve(blob);
      };

      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), duration * 1000);
    } catch (err) {
      reject(err);
    }
  });
}

// send audio to backend and verify voice
async function verifyVoiceWithBackend() {
  try {
    const blob     = await recordAudio(3);
    const formData = new FormData();
    formData.append("audio", blob, "verify.wav");

    const res = await API.post("/voice/verify", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    return res.data; // { match, score, threshold }
  } catch (err) {
    // if not enrolled backend returns 400
    if (err.response?.status === 400) {
      return { enrolled: false };
    }
    return { match: false, error: true };
  }
}

export default function useVoiceAssistant({ onGenerate, onWrite, onBuy, navigate }) {
  const [mode,       setMode]       = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [feedback,   setFeedback]   = useState('Say "Hey ThumbAI" to wake me up');
  const [isVerifying, setIsVerifying] = useState(false);

  const recognitionRef  = useRef(null);
  const isListeningRef  = useRef(false);
  const awakeRef        = useRef(false);
  const pendingCommandRef = useRef(null); // store command while verifying

  const executeCommand = useCallback((said) => {
    // navigation
    if (said.includes("go to dashboard") || said.includes("open dashboard")) {
      speak(RESPONSES.dashboard);
      setFeedback(RESPONSES.dashboard);
      setTimeout(() => navigate("/dashboard"), 800);
      return;
    }
    if (said.includes("go to generate") || said.includes("open generate")) {
      speak(RESPONSES.generate_page);
      setFeedback(RESPONSES.generate_page);
      setTimeout(() => navigate("/generate"), 800);
      return;
    }
    if (said.includes("go to credits") || said.includes("open credits")) {
      speak(RESPONSES.credits);
      setFeedback(RESPONSES.credits);
      setTimeout(() => navigate("/credits"), 800);
      return;
    }
    if (said.includes("voice settings") || said.includes("voice setup")) {
      speak("Opening voice settings!");
      setFeedback("Opening voice settings!");
      setTimeout(() => navigate("/voice-settings"), 800);
      return;
    }
    if (said.includes("logout") || said.includes("log out")) {
      speak(RESPONSES.logout);
      setFeedback(RESPONSES.logout);
      setTimeout(() => navigate("/login"), 1500);
      return;
    }
    if (said.includes("generate thumbnail") || said.includes("generate")) {
      speak(RESPONSES.generate);
      setFeedback(RESPONSES.generate);
      if (onGenerate) setTimeout(() => onGenerate(), 1000);
      else setTimeout(() => navigate("/generate"), 800);
      return;
    }
    if (said.startsWith("write ") || said.startsWith("type ")) {
      const text     = said.replace(/^(write|type)\s+/, "");
      const response = RESPONSES.write(text);
      speak(response);
      setFeedback(response);
      if (onWrite) onWrite(text);
      return;
    }
    if (said.includes("buy starter") || said.includes("starter plan")) {
      speak(RESPONSES.buy_starter);
      setFeedback(RESPONSES.buy_starter);
      if (onBuy) setTimeout(() => onBuy(10), 1000);
      else setTimeout(() => navigate("/credits"), 800);
      return;
    }
    if (said.includes("buy creator") || said.includes("creator plan")) {
      speak(RESPONSES.buy_creator);
      setFeedback(RESPONSES.buy_creator);
      if (onBuy) setTimeout(() => onBuy(25), 1000);
      else setTimeout(() => navigate("/credits"), 800);
      return;
    }
    if (said.includes("buy pro") || said.includes("pro plan")) {
      speak(RESPONSES.buy_pro);
      setFeedback(RESPONSES.buy_pro);
      if (onBuy) setTimeout(() => onBuy(50), 1000);
      else setTimeout(() => navigate("/credits"), 800);
      return;
    }
    if (said.includes("help") || said.includes("what can you do")) {
      speak(RESPONSES.help);
      setFeedback(RESPONSES.help);
      return;
    }
    speak(RESPONSES.unknown);
    setFeedback(RESPONSES.unknown);
  }, [onGenerate, onWrite, onBuy, navigate]);

  const handleCommand = useCallback(async (said) => {
    setTranscript(said);
    pendingCommandRef.current = said;

    // step 1 — check if voice enrolled
    setMode("verifying");
    setIsVerifying(true);
    speak(RESPONSES.verifying);
    setFeedback(RESPONSES.verifying);

    const result = await verifyVoiceWithBackend();

    setIsVerifying(false);

    // not enrolled — skip biometric and just execute
    if (result.enrolled === false) {
      speak(RESPONSES.not_enrolled);
      setFeedback(RESPONSES.not_enrolled);
      setTimeout(() => {
        setMode("idle");
        setFeedback('Say "Hey ThumbAI" to wake me up');
      }, 4000);
      return;
    }

    // voice verified — execute command
    if (result.match) {
      speak(RESPONSES.verified);
      setFeedback(RESPONSES.verified);
      setMode("listening");
      setTimeout(() => {
        executeCommand(pendingCommandRef.current);
        setTimeout(() => {
          setMode("idle");
          setFeedback('Say "Hey ThumbAI" to wake me up');
        }, 4000);
      }, 1500);
      return;
    }

    // voice rejected
    speak(RESPONSES.rejected);
    setFeedback(RESPONSES.rejected);
    setMode("idle");
    setTimeout(() => {
      setFeedback('Say "Hey ThumbAI" to wake me up');
    }, 3000);

  }, [executeCommand]);

  const startRecognition = useCallback(() => {
    if (!recognitionRef.current || isListeningRef.current) return;
    try {
      recognitionRef.current.start();
      isListeningRef.current = true;
    } catch {}
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setFeedback("Voice not supported. Use Chrome.");
      return;
    }

    const recognition       = new SpeechRecognition();
    recognition.continuous  = false;
    recognition.interimResults = false;
    recognition.lang        = "en-IN";
    recognitionRef.current  = recognition;

    recognition.onstart = () => { isListeningRef.current = true; };

    recognition.onend = () => {
      isListeningRef.current = false;
      setTimeout(() => {
        if (window.isEnrolling) return;
        if (!awakeRef.current && !isVerifying) {
          startRecognition();
        }
      }, 300);
    };

    recognition.onerror = (e) => {
      isListeningRef.current = false;
      if (e.error !== "no-speech" && e.error !== "aborted") {
        console.warn("Speech error:", e.error);
      }
      setTimeout(() => startRecognition(), 500);
    };

    recognition.onresult = (event) => {
      if (window.isEnrolling) return;
      const said = event.results[0][0].transcript.toLowerCase().trim();
      console.log("Heard:", said);

      // wake word detection
      if (!awakeRef.current) {
        if (
          said.includes("hey thumbai") ||
          said.includes("hey thumb ai") ||
          said.includes("hey thumba") ||
          said.includes("hay thumbai")
        ) {
          awakeRef.current = true;
          setMode("awake");
          const response = randomResponse(RESPONSES.wake);
          setFeedback(response);
          speak(response);

          // sleep after 10 seconds if no command
          setTimeout(() => {
            if (awakeRef.current) {
              awakeRef.current = false;
              setMode("idle");
              setFeedback('Say "Hey ThumbAI" to wake me up');
            }
          }, 10000);
        }
        return;
      }

      // awake — process command with voice verification
      awakeRef.current = false;
      handleCommand(said);
    };

    startRecognition();

    return () => {
      recognition.abort();
      window.speechSynthesis.cancel();
    };
  }, [handleCommand, startRecognition]);

  return { mode, transcript, feedback, isVerifying };
}