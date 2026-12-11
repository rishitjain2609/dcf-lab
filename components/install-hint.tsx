"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const KEY = "dcf-lab-install-dismissed";

// A small bar on phones that explains how to put DCF Lab on the home screen.
// Android/Chrome gets a real Install button; iPhone gets the Share-sheet steps.
export function InstallHint() {
  const [mode, setMode] = useState<"android" | "ios" | null>(null);
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    if (standalone || !phone || localStorage.getItem(KEY)) return;

    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua);
    if (ios) {
      setMode("ios");
      return;
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!mode) return null;

  const close = () => {
    localStorage.setItem(KEY, "1");
    setMode(null);
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 flex items-center gap-3 bg-field p-4 text-field-ink shadow-lg md:hidden">
      <img src="/icons/icon-192.png" alt="" width={44} height={44} className="shrink-0" />
      <p className="t-small flex-1">
        {mode === "ios" ? (
          <>
            Get DCF Lab as an app: tap <span className="font-bold">Share</span>, then{" "}
            <span className="font-bold">Add to Home Screen</span>.
          </>
        ) : (
          <>Get DCF Lab as an app on your home screen.</>
        )}
      </p>
      {mode === "android" && event && (
        <button
          type="button"
          onClick={async () => {
            await event.prompt();
            await event.userChoice;
            close();
          }}
          className="press ui t-small shrink-0 bg-gold px-3 py-2 font-bold text-foreground"
        >
          Install
        </button>
      )}
      <button type="button" onClick={close} aria-label="Dismiss" className="press ui t-small shrink-0 px-1 py-2">
        ✕
      </button>
    </div>
  );
}
