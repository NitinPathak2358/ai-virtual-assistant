const LoadingScreen = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-zinc-950">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-zinc-200 border-t-primary-600 dark:border-zinc-800 dark:border-t-primary-400" />
        </div>
        <p className="text-sm text-zinc-400 dark:text-zinc-500">Loading…</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
