import { HiOutlineMicrophone, HiOutlineStop } from "react-icons/hi2";

/**
 * VoiceButton — Mic icon button with pulsing ring animation when recording.
 * Props:
 *  - isListening : boolean
 *  - isSupported : boolean
 *  - onClick     : function
 *  - disabled    : boolean
 */
const VoiceButton = ({ isListening, isSupported, onClick, disabled }) => {
  if (!isSupported) return null;

  return (
    <div className="relative flex-shrink-0">
      {/* Pulsing ring animation — recording ke time dikhao */}
      {isListening && (
        <>
          <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-40" />
          <span className="absolute inset-0 animate-pulse rounded-full bg-red-400 opacity-20" />
        </>
      )}

      <button
        type="button"
        onClick={onClick}
        disabled={disabled && !isListening}
        title={isListening ? "Recording rok lo" : "Voice se bolein"}
        aria-label={isListening ? "Stop recording" : "Start voice input"}
        className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ${
          isListening
            ? "bg-red-500 text-white shadow-lg shadow-red-500/30 hover:bg-red-600"
            : "bg-zinc-100 text-zinc-600 hover:bg-primary-100 hover:text-primary-600 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-primary-500/20 dark:hover:text-primary-400 disabled:opacity-40 disabled:cursor-not-allowed"
        }`}
      >
        {isListening ? (
          <HiOutlineStop className="h-3.5 w-3.5" />
        ) : (
          <HiOutlineMicrophone className="h-4 w-4" />
        )}
      </button>
    </div>
  );
};

export default VoiceButton;
