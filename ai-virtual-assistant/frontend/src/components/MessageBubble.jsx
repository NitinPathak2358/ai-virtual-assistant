import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { HiOutlineUser, HiOutlineSparkles, HiOutlineSpeakerWave, HiOutlineStop, HiOutlineClipboardDocument, HiOutlineCheck } from "react-icons/hi2";

/**
 * MessageBubble
 * Props:
 *  - role       : 'user' | 'assistant'
 *  - content    : string (markdown supported)
 *  - onSpeak    : function | null — agar null hai to speaker nahi dikhega
 *  - isSpeaking : boolean — koi TTS chal raha hai
 *  - onStopSpeak: function — chal raha TTS rokao
 */
const MessageBubble = ({ role, content, onSpeak, isSpeaking, onStopSpeak }) => {
  const isUser = role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard access nahi mila — ignore
    }
  };

  return (
    <div
      className={`group flex gap-3 px-4 py-5 ${
        isUser ? "" : "bg-zinc-50 dark:bg-zinc-900/40"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
            : "bg-primary-600 text-white"
        }`}
      >
        {isUser ? (
          <HiOutlineUser className="h-4 w-4" />
        ) : (
          <HiOutlineSparkles className="h-4 w-4" />
        )}
      </div>

      {/* Content area */}
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="mb-1 text-xs font-medium text-zinc-400 dark:text-zinc-500">
          {isUser ? "Aap" : "Assistant"}
        </p>

        {/* Markdown rendered message */}
        <div className="prose prose-sm max-w-none break-words text-zinc-800 dark:prose-invert dark:text-zinc-100 prose-p:leading-relaxed prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-code:before:content-none prose-code:after:content-none">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>

        {/* Action buttons — hover pe dikhte hain */}
        <div className="mt-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {/* Copy button */}
          <button
            onClick={handleCopy}
            title="Copy karo"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            {copied ? (
              <>
                <HiOutlineCheck className="h-3.5 w-3.5 text-green-500" />
                <span className="text-green-500">Copied!</span>
              </>
            ) : (
              <>
                <HiOutlineClipboardDocument className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Speak button — sirf AI messages ke liye aur jab TTS supported ho */}
          {!isUser && onSpeak && (
            <button
              onClick={isSpeaking ? onStopSpeak : onSpeak}
              title={isSpeaking ? "Rokao" : "Yeh jawab sunein"}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                isSpeaking
                  ? "text-primary-600 dark:text-primary-400"
                  : "text-zinc-400 hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              {isSpeaking ? (
                <>
                  <HiOutlineStop className="h-3.5 w-3.5" />
                  <span>Rokao</span>
                </>
              ) : (
                <>
                  <HiOutlineSpeakerWave className="h-3.5 w-3.5" />
                  <span>Sunein</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
