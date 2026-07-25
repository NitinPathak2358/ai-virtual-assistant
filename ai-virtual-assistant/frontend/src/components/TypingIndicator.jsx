import { HiOutlineSparkles } from "react-icons/hi";

const TypingIndicator = () => {
  return (
    <div className="flex gap-3 bg-zinc-50 px-4 py-5 dark:bg-zinc-900/40">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-white">
        <HiOutlineSparkles className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1.5 pt-3">
        <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
        <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
        <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
      </div>
    </div>
  );
};

export default TypingIndicator;
