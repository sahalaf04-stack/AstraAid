import { useEffect, useRef } from "react";

// Calls `fn` immediately and then every `ms` milliseconds. Pauses while the tab is hidden unless pauseWhenHidden is false.
export default function usePolling(fn, ms, enabled = true, pauseWhenHidden = true) {
  const saved = useRef(fn);
  useEffect(() => { saved.current = fn; }, [fn]);

  useEffect(() => {
    if (!enabled) return undefined;
    let stopped = false;
    const run = () => { if (!stopped && !(pauseWhenHidden && document.hidden)) saved.current(); };
    run();
    const id = setInterval(run, ms);
    const onVisible = () => { if (!document.hidden) run(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { stopped = true; clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [ms, enabled, pauseWhenHidden]);
}
