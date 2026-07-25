import { useEffect, useRef, useState } from "react";
import {
  HiOutlineBars3,
  HiOutlineSparkles,
  HiOutlineSpeakerWave,
  HiOutlineSpeakerXMark,
  HiOutlineLanguage,
} from "react-icons/hi2";
import { useChat } from "../context/ChatContext";
import Sidebar from "../components/Sidebar";
import MessageBubble from "../components/MessageBubble";
import TypingIndicator from "../components/TypingIndicator";
import ChatInput from "../components/ChatInput";
import ErrorAlert from "../components/ErrorAlert";
import useTextToSpeech from "../hooks/useTextToSpeech";

// Language options — voice input + TTS dono ke liye
const LANG_OPTIONS = [
  { code: "hi-IN", label: "हिंदी", flag: "🇮🇳" },
  { code: "en-IN", label: "English (IN)", flag: "🇮🇳" },
  { code: "en-US", label: "English (US)", flag: "🇺🇸" },
  { code: "en-GB", label: "English (UK)", flag: "🇬🇧" },
];

const SUGGESTIONS = [
  "मुझे quantum computing समझाओ",
  "एक product launch email लिखो",
  "5 healthy dinner ideas दो",
  "React useEffect bug debug karo",
];

const ChatPage = () => {
  const {
    activeChat,
    sending,
    error,
    fetchChats,
    createNewChat,
    sendMessage,
    clearError,
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("hi-IN");
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false); // auto-read AI replies
  const messagesEndRef = useRef(null);
  const prevMsgCount = useRef(0);

  const { isSpeaking, isMuted, isSupported: ttsSupported, speak, stop, toggleMute } =
    useTextToSpeech({ lang: selectedLang });

  useEffect(() => { fetchChats(); }, [fetchChats]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages?.length, sending]);

  // Auto-speak latest AI reply jab aa jaye
  useEffect(() => {
    if (!autoSpeak || !ttsSupported || !activeChat?.messages?.length) return;
    const msgs = activeChat.messages;
    const last = msgs[msgs.length - 1];
    if (
      last?.role === "assistant" &&
      msgs.length > prevMsgCount.current
    ) {
      speak(last.content);
    }
    prevMsgCount.current = msgs.length;
  }, [activeChat?.messages, autoSpeak, ttsSupported, speak]);

  const handleSend = async (content) => {
    stop(); // Reply aate waqt pichla TTS rokao
    let chat = activeChat;
    if (!chat) {
      chat = await createNewChat();
      if (!chat) return;
    }
    await sendMessage(chat._id, content);
  };

  const currentLang = LANG_OPTIONS.find((l) => l.code === selectedLang);

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-zinc-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          {/* Mobile sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden"
          >
            <HiOutlineBars3 className="h-5 w-5" />
          </button>

          {/* Chat title */}
          <h2 className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {activeChat?.title || "New conversation"}
          </h2>

          {/* Language selector */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowLangMenu((p) => !p)}
              title="Bhasha chunein"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <HiOutlineLanguage className="h-4 w-4" />
              <span>{currentLang?.flag} {currentLang?.label}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
                {LANG_OPTIONS.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { setSelectedLang(lang.code); setShowLangMenu(false); }}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-sm ${
                      selectedLang === lang.code
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300"
                        : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* TTS controls — sirf tab dikhao jab supported ho */}
          {ttsSupported && (
            <>
              {/* Auto-speak toggle */}
              <button
                onClick={() => setAutoSpeak((p) => !p)}
                title={autoSpeak ? "Auto-read band karo" : "AI replies auto-read karo"}
                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sm transition-colors ${
                  autoSpeak
                    ? "bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300"
                    : "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                }`}
              >
                <HiOutlineSpeakerWave className="h-4 w-4" />
              </button>

              {/* Mute/unmute while speaking */}
              {isSpeaking && (
                <button
                  onClick={toggleMute}
                  title={isMuted ? "Unmute" : "Mute"}
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400"
                >
                  {isMuted
                    ? <HiOutlineSpeakerXMark className="h-4 w-4" />
                    : <HiOutlineSpeakerWave className="h-4 w-4 animate-pulse" />
                  }
                </button>
              )}
            </>
          )}
        </header>

        {/* Error toast */}
        {error && (
          <div className="px-4 pt-3">
            <ErrorAlert message={error} onDismiss={clearError} />
          </div>
        )}

        {/* Messages */}
        <div
          className="custom-scrollbar flex-1 overflow-y-auto"
          onClick={() => showLangMenu && setShowLangMenu(false)}
        >
          {!activeChat || activeChat.messages.length === 0 ? (
            <EmptyState onSuggestion={handleSend} />
          ) : (
            <div className="mx-auto max-w-3xl">
              {activeChat.messages.map((msg, idx) => (
                <MessageBubble
                  key={idx}
                  role={msg.role}
                  content={msg.content}
                  onSpeak={ttsSupported ? () => speak(msg.content) : null}
                  isSpeaking={isSpeaking}
                  onStopSpeak={stop}
                />
              ))}
              {sending && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <ChatInput onSend={handleSend} disabled={sending} lang={selectedLang} />
      </div>
    </div>
  );
};

const EmptyState = ({ onSuggestion }) => (
  <div className="flex h-full flex-col items-center justify-center px-6 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
      <HiOutlineSparkles className="h-7 w-7" />
    </div>
    <h1 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100">
      Main aapki kya madad kar sakta hoon?
    </h1>
    <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
      Kuch bhi poochein — ya mic button dabao aur seedha bolein!
    </p>
    <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          onClick={() => onSuggestion(s)}
          className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm text-zinc-600 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-primary-700 dark:hover:bg-primary-500/10"
        >
          {s}
        </button>
      ))}
    </div>
  </div>
);

export default ChatPage;
