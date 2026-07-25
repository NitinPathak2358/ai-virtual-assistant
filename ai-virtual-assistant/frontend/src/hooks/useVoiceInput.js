import { useState, useRef, useCallback, useEffect } from "react";

/**
 * useVoiceInput — Microphone se speech ko text mein convert karta hai.
 * Browser ka built-in Web Speech API use karta hai (Chrome/Edge/Safari supported).
 *
 * Returns:
 *  - isListening    : boolean — mic active hai ya nahi
 *  - transcript     : string  — abhi tak jo suna hai (live)
 *  - isSupported    : boolean — browser support karta hai ya nahi
 *  - error          : string | null
 *  - startListening : function — mic on karo
 *  - stopListening  : function — mic band karo
 */
const useVoiceInput = ({ onResult, lang = "hi-IN" } = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  // Browser support check
  const isSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError("Aapka browser voice input support nahi karta. Chrome ya Edge use karein.");
      return;
    }

    setError(null);
    setTranscript("");

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = lang;              // "hi-IN" Hindi, "en-IN" English
    recognition.interimResults = true;    // live transcript dikhao
    recognition.continuous = false;       // ek sentence ke baad ruk jao
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      const current = finalTranscript || interimTranscript;
      setTranscript(current);

      // Final result mila — callback call karo
      if (finalTranscript) {
        onResult?.(finalTranscript.trim());
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setError("Microphone access denied. Browser settings mein allow karein.");
      } else if (event.error === "no-speech") {
        setError("Koi awaaz nahi aayi. Dobara try karein.");
      } else if (event.error === "network") {
        setError("Network error. Internet connection check karein.");
      } else {
        setError(`Voice error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
  }, [isSupported, lang, onResult]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopListening();
  }, [stopListening]);

  return {
    isListening,
    transcript,
    isSupported,
    error,
    startListening,
    stopListening,
  };
};

export default useVoiceInput;
