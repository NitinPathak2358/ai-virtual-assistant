import { useState, useRef, useCallback, useEffect } from "react";
import { HiOutlinePaperAirplane } from "react-icons/hi";
import { HiOutlineMicrophone } from "react-icons/hi2";
import VoiceButton from "./VoiceButton";
import useVoiceInput from "../hooks/useVoiceInput";

const ChatInput = ({ onSend, disabled, lang = "en-IN" }) => {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Voice input setup
  const { isListening, transcript, isSupported, error: voiceError, startListening, stopListening } =
    useVoiceInput({
      lang,
      onResult: (finalText) => {
        // Final result aate hi textarea mein add karo
        setValue((prev) => {
          const joined = prev ? `${prev} ${finalText}` : finalText;
          return joined;
        });
      },
    });

  // Live transcript preview (interim) — show karo but don't commit yet
  const displayValue = isListening && transcript
    ? (value ? `${value} ${transcript}` : transcript)
    : value;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    }
  }, [displayValue]);

  const handleChange = (e) => {
    setValue(e.target.value);
  };

  const submit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    // Submit karte waqt mic band karo agar chal raha hai
    if (isListening) stopListening();
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }, [value, disabled, onSend, isListening, stopListening]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
    // Escape se recording rokao
    if (e.key === "Escape" && isListening) {
      stopListening();
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="border-t border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950">
      {/* Voice error message */}
      {voiceError && (
        <div className="mx-auto mb-2 max-w-3xl rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
          🎙️ {voiceError}
        </div>
      )}

      {/* Recording indicator */}
      {isListening && (
        <div className="mx-auto mb-2 max-w-3xl flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            <span>Sun raha hoon… bolein</span>
            {transcript && (
              <span className="ml-1 font-medium opacity-70">"{transcript}"</span>
            )}
          </div>
        </div>
      )}

      <div
        className={`mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border bg-white px-3 py-2 shadow-sm transition-colors dark:bg-zinc-900 ${
          isListening
            ? "border-red-400 ring-1 ring-red-400/30"
            : "border-zinc-200 focus-within:border-primary-400 dark:border-zinc-700"
        }`}
      >
        {/* Mic button — left side */}
        {isSupported && (
          <VoiceButton
            isListening={isListening}
            isSupported={isSupported}
            onClick={handleMicClick}
            disabled={disabled}
          />
        )}

        <textarea
          ref={textareaRef}
          value={displayValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled && !isListening}
          rows={1}
          placeholder={
            isListening
              ? "Bol raha hoon… (Enter dabao bhejne ke liye)"
              : isSupported
              ? "Message likhein ya mic dabayein…"
              : "Message your AI assistant…"
          }
          className="max-h-[200px] flex-1 resize-none bg-transparent py-1.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none disabled:opacity-50 dark:text-zinc-100 dark:placeholder-zinc-500"
        />

        {/* Send button */}
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
        >
          <HiOutlinePaperAirplane className="h-4 w-4 rotate-90" />
        </button>
      </div>

      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-zinc-400 dark:text-zinc-600">
        {isSupported ? (
          <>
            <HiOutlineMicrophone className="mr-1 inline h-3 w-3" />
            Mic dabao ya Enter bhejne ke liye, Shift+Enter naya line
          </>
        ) : (
          "Press Enter to send, Shift+Enter for new line"
        )}
      </p>
    </div>
  );
};

export default ChatInput;
