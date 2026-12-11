"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Copy = {
  bannerTitle: string;
  bannerDescription: string;
  bannerInstall: string;
  bannerHowTo: string;
  bannerDismiss: string;
  bannerIosSteps: string;
  bannerAndroidSteps: string;
};

const DISMISSED_KEY = "riko-pwa-install-dismissed";
const DISMISSED_FOR_MS = 30 * 24 * 60 * 60 * 1000;

function isInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isStorefrontPath(pathname: string) {
  return pathname === "/" || pathname === "/services" || pathname.startsWith("/services/");
}

function wasRecentlyDismissed() {
  try {
    const dismissedAt = Number(window.localStorage.getItem(DISMISSED_KEY));
    if (Number.isFinite(dismissedAt) && Date.now() - dismissedAt < DISMISSED_FOR_MS) return true;
    window.localStorage.removeItem(DISMISSED_KEY);
  } catch { /* Continue showing the banner if storage is unavailable. */ }
  return false;
}

export function PwaInstallBanner({ copy }: { copy: Copy }) {
  const pathname = usePathname();
  const [platform, setPlatform] = useState<"ios" | "android" | null>(null);
  const [visible, setVisible] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    if (!isStorefrontPath(pathname)) return;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(navigator.userAgent);
    if ((!ios && !android) || isInstalled() || wasRecentlyDismissed()) return;

    const frame = window.requestAnimationFrame(() => {
      setPlatform(ios ? "ios" : "android");
      setVisible(true);
    });
    const beforeInstallHandler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const installedHandler = () => {
      setVisible(false);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", beforeInstallHandler);
    window.addEventListener("appinstalled", installedHandler);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("beforeinstallprompt", beforeInstallHandler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, [pathname]);

  function dismiss() {
    try { window.localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* Dismiss for this visit. */ }
    setVisible(false);
  }

  async function installOrExplain() {
    if (!installPrompt) {
      setHowToOpen(true);
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === "accepted") setVisible(false);
      else setHowToOpen(true);
    } catch {
      setInstallPrompt(null);
      setHowToOpen(true);
    }
  }

  if (!visible || !platform || !isStorefrontPath(pathname)) return null;

  return (
    <aside
      className="pwa-install-banner fixed inset-x-3 z-[100] mx-auto flex w-[calc(100%-1.5rem)] max-w-xl items-start gap-3 rounded-2xl border border-border bg-surface p-4 text-ink shadow-2xl sm:bottom-6 sm:gap-4 sm:p-5"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      role="region"
      aria-label={copy.bannerTitle}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-primary text-xl font-bold text-white" aria-hidden="true">R</span>
      <div className="min-w-0 flex-1">
        <h2 className="pr-8 text-sm font-bold text-ink sm:text-base">{copy.bannerTitle}</h2>
        <p className="mt-1 text-sm leading-5 text-muted">{copy.bannerDescription}</p>
        {platform === "ios" && <p className="mt-2 text-sm font-medium leading-5 text-ink">{copy.bannerIosSteps}</p>}
        {platform === "android" && howToOpen && <p className="mt-2 text-sm font-medium leading-5 text-ink">{copy.bannerAndroidSteps}</p>}
        {platform === "android" && <button type="button" onClick={() => void installOrExplain()} className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none">
          {installPrompt ? copy.bannerInstall : copy.bannerHowTo}
        </button>}
      </div>
      <button type="button" onClick={dismiss} aria-label={copy.bannerDismiss} title={copy.bannerDismiss} className="absolute right-2 top-2 grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-background hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>
    </aside>
  );
}
