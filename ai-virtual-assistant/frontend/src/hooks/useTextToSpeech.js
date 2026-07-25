import { useState, useRef, useCallback, useEffect } from "react";

/**
 * useTextToSpeech — Text ko speech mein convert karta hai.
 * Browser ka built-in Web Speech Synthesis API use karta hai.
 *
 * Returns:
 *  - isSpeaking   : boolean — abhi bol raha hai
 *  - isMuted      : boolean — mute hai ya nahi
 *  - isSupported  : boolean
 *  - speak        : (text: string) => void — text bolao
 *  - stop         : () => void — rokao
 *  - toggleMute   : () => void — mute/unmute
 */
const useTextToSpeech = ({ lang = "hi-IN", rate = 1, pitch = 1 } = {}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const utteranceRef = useRef(null);

  const isSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text) => {
      if (!isSupported || isMuted) return;

      // Pehle jo chal raha hai use rokao
      stop();

      // Markdown symbols hatao (clean text bolna chahiye)
      const cleanText = text
        .replace(/```[\s\S]*?```/g, "code block") // code blocks
        .replace(/`([^`]+)`/g, "$1")              // inline code
        .replace(/#{1,6}\s/g, "")                 // headings
        .replace(/\*\*([^*]+)\*\*/g, "$1")        // bold
        .replace(/\*([^*]+)\*/g, "$1")            // italic
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")  // links
        .replace(/>\s/g, "")                      // blockquotes
        .replace(/[-*+]\s/g, "")                  // list bullets
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = pitch;

      // Available voices mein se best choose karo
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) => v.lang === lang && v.localService
      ) || voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, isMuted, lang, rate, pitch, stop]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (!prev) stop(); // mute karte waqt current speech rokao
      return !prev;
    });
  }, [stop]);

  // Cleanup
  useEffect(() => {
    return () => stop();
  }, [stop]);

  return {
    isSpeaking,
    isMuted,
    isSupported,
    speak,
    stop,
    toggleMute,
  };
};

export default useTextToSpeech;
