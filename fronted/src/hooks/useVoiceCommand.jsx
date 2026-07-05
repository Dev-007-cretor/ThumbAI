import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {useAuth} from '../context/AuthContext';
export default function useVoiceCommand({
  onGenerate,
  onWrite,
  onBuy,
}) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState("");
  const recognitionRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      setListening(true);
      setFeedback("Listening...");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (e) => {
      setListening(false);
      setFeedback("Could not hear you. Try again.");
    };

    recognition.onresult = (event) => {
      const said = event.results[0][0].transcript.toLowerCase().trim();
      setTranscript(said);
      handleCommand(said);
    };

    recognitionRef.current = recognition;
  }, [onGenerate, onWrite, onBuy]);

  const handleCommand = async(said) => {
    // navigation commands
    if (said.includes("go to dashboard") || said.includes("open dashboard")) {
      setFeedback("Going to dashboard...");
      navigate("/dashboard");
      return;
    }
    if (said.includes("go to generate") || said.includes("open generate")) {
      setFeedback("Going to generate...");
      navigate("/generate");
      return;
    }
    if (said.includes("go to credits") || said.includes("open credits") || said.includes("buy credits")) {
      setFeedback("Going to credits...");
      navigate("/credits");
      return;
    }
    if (said.includes("logout") || said.includes("log out") || said.includes("sign out")) {
      setFeedback("Logging out...");
      await logout();
      navigate("/login");
      return;
    }

    // generate command
    if (said.includes("generate thumbnail") || said.includes("generate")) {
      if (onGenerate) {
        setFeedback("Generating thumbnail...");
        onGenerate();
      } else {
        navigate("/generate");
      }
      return;
    }

    // write command - "write [prompt text]"
    if (said.startsWith("write ") || said.startsWith("type ")) {
      const text = said.replace(/^(write|type)\s+/, "");
      if (onWrite) {
        setFeedback(`Writing: "${text}"`);
        onWrite(text);
      }
      return;
    }

    // buy commands
    if (said.includes("buy starter") || said.includes("starter plan") || said.includes("ten credits")) {
      if (onBuy) {
        setFeedback("Opening Starter plan...");
        onBuy(10);
      } else {
        navigate("/credits");
      }
      return;
    }
    if (said.includes("buy creator") || said.includes("creator plan") || said.includes("25 credits")) {
      if (onBuy) {
        setFeedback("Opening Creator plan...");
        onBuy(25);
      } else {
        navigate("/credits");
      }
      return;
    }
    if (said.includes("buy pro") || said.includes("pro plan") || said.includes("fifty credits")) {
      if (onBuy) {
        setFeedback("Opening Pro plan...");
        onBuy(50);
      } else {
        navigate("/credits");
      }
      return;
    }
    // assitant activated command.
    if(said.includes("hey Thumbai")||said.includes("hello Thumbai")){
       const text = `Hello User How can i assitant you `;
       const utterance = new SpeechSynthesisUtterance(text);
       speechSynthesis.speak(utterance);
    }
    setFeedback(`Command not recognized: "${said}"`);
  };

  const startListening = () => {
    if (recognitionRef.current && !listening) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && listening) {
      recognitionRef.current.stop();
    }
  };

  return { listening, transcript, feedback, startListening, stopListening };
}