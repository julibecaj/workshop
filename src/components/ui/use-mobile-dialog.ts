import { useEffect, useRef } from "react";

export function useMobileDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function close() {
      if (!desktop.matches || !dialog.current?.open) return;
      dialog.current.close();
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return dialog;
}
