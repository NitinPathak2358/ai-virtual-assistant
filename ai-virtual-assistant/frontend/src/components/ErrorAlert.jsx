import { useEffect } from "react";
import { HiOutlineExclamationCircle, HiOutlineX } from "react-icons/hi";

// Small, dismissible error message shown inline (forms) or as a toast (chat)
const ErrorAlert = ({ message, onDismiss, autoHideMs = 5000 }) => {
  useEffect(() => {
    if (!message || !autoHideMs) return;
    const t = setTimeout(() => onDismiss?.(), autoHideMs);
    return () => clearTimeout(t);
  }, [message, autoHideMs, onDismiss]);

  if (!message) return null;

  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
      <HiOutlineExclamationCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="flex-shrink-0 rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40"
        >
          <HiOutlineX className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;
