"use client";

import { MailOpen, Music2, Pause } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GoldGradientDefs, KbachCorner, LotusMark, PlaqueOrnament } from "@/components/wedding/kbach";
import { openInvitationAction } from "@/server/actions/public-invitation.actions";

type Props = {
  token: string;
  storageKey: string;
  greeting: string; // "Dear …" (accessible name of the cover)
  /** Guest name shown on the gold plaque. */
  guestName: string;
  /** e.g. សិរីមង្គលអាពាហ៍ពិពាហ៍ */
  title: string;
  /** e.g. សូមគោរពអញ្ជើញ */
  inviteLabel: string;
  invitedLine: string;
  coupleLine: string;
  openLabel: string;
  monogram: string;
  musicUrl?: string | null;
  musicLabels?: { play: string; pause: string };
  children: ReactNode;
};

/**
 * Cover in the traditional style (cream silk, gold frame, burgundy ribbon with a
 * wax seal, the guest's name on a gold plaque) → on tap the seal lifts and the
 * ribbon parts → reveals the invitation.
 * - The page content is server-rendered behind it and `inert` until opened.
 * - Opening calls the server to record a genuine open (bots never press it).
 * - Re-opening in the same browser session skips the envelope.
 * - prefers-reduced-motion: simple fade instead of the flap animation.
 */
export function Envelope({ token, storageKey, greeting, guestName, title, inviteLabel, invitedLine, coupleLine, openLabel, monogram, musicUrl, musicLabels, children }: Props) {
  const reduce = usePrefersReducedMotion();
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  // Already opened in this browser session? (server snapshot: no)
  const seen = useSyncExternalStore(noopSubscribe, () => readSeen(storageKey), () => false);
  const state = seen && phase === "closed" ? "open" : phase;
  const button = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (state === "closed") button.current?.focus();
  }, [state]);

  useEffect(() => {
    document.documentElement.style.overflow = state === "open" ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [state]);

  function open() {
    if (state !== "closed") return;
    setPhase("opening");
    void openInvitationAction(token).catch(() => undefined);
    // The tap is a user gesture, so browsers allow the music to start now.
    if (audio.current) {
      audio.current.volume = 0.5;
      void audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      /* ignore */
    }
    setTimeout(() => setPhase("open"), reduce ? 250 : 1300);
  }

  return (
    <>
      <div inert={state !== "open"} aria-hidden={state !== "open"}>
        {children}
      </div>

      {musicUrl && (
        <>
          <audio ref={audio} src={musicUrl} loop preload="none" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
          {state === "open" && musicLabels && (
            <button
              type="button"
              onClick={() => (playing ? audio.current?.pause() : void audio.current?.play())}
              aria-label={playing ? musicLabels.pause : musicLabels.play}
              aria-pressed={playing}
              className="ticket-seal fixed right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full text-[#f0d27e] ring-1 ring-[#e6c97a]/70 focus-visible:ring-4 focus-visible:ring-gold/50"
            >
              {playing ? <Pause className="size-5" aria-hidden /> : <Music2 className="size-5" aria-hidden />}
              {playing && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-[#9a3447] motion-safe:animate-ping" />}
            </button>
          )}
        </>
      )}

      <AnimatePresence>
        {state !== "open" && (
          <motion.div
            key="envelope"
            role="dialog"
            aria-modal="true"
            aria-labelledby="envelope-greeting"
            className="ticket-silk fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-6"
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.2 : 0.7, delay: reduce ? 0 : 0.35 }}
          >
            <GoldGradientDefs />
            {/* thin double gold frame with kbach corners */}
            <div aria-hidden className="pointer-events-none absolute inset-3 rounded-2xl border border-[#c9a24e]/90 sm:inset-5" />
            <div aria-hidden className="pointer-events-none absolute inset-[17px] rounded-xl border border-[#c9a24e]/45 sm:inset-[25px]" />
            <KbachCorner className="absolute top-1 left-1 size-20 text-[#c79a3e] sm:top-3 sm:left-3" />
            <KbachCorner className="absolute top-1 right-1 size-20 -scale-x-100 text-[#c79a3e] sm:top-3 sm:right-3" />
            <KbachCorner className="absolute bottom-1 left-1 size-20 -scale-y-100 text-[#c79a3e] sm:bottom-3 sm:left-3" />
            <KbachCorner className="absolute right-1 bottom-1 size-20 rotate-180 text-[#c79a3e] sm:right-3 sm:bottom-3" />
            <Petals disabled={!!reduce} />

            <div className="relative w-full max-w-md text-center">
              <div aria-hidden className="flex items-center justify-center">
                <PlaqueOrnament className="-mr-2 h-10 w-16" />
                <LotusMark className="h-9 w-12 text-[#c79a3e]" />
                <PlaqueOrnament className="-ml-2 h-10 w-16 -scale-x-100" />
              </div>
              <p className="text-gold-foil mt-2 font-display text-xl leading-loose">{title}</p>
              <p className="text-gold-foil font-display text-4xl leading-loose sm:text-5xl">{coupleLine}</p>

              {/* burgundy satin ribbon across the whole screen, with a wax seal; parts when opened */}
              <div aria-hidden className="relative left-1/2 my-6 h-9 w-screen -translate-x-1/2">
                <motion.div
                  className="ticket-satin absolute inset-y-0 left-0 w-1/2 border-y border-[#d8b45e]/80"
                  animate={state === "opening" && !reduce ? { x: "-100%" } : { x: 0 }}
                  transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.25 }}
                />
                <motion.div
                  className="ticket-satin absolute inset-y-0 right-0 w-1/2 border-y border-[#d8b45e]/80"
                  animate={state === "opening" && !reduce ? { x: "100%" } : { x: 0 }}
                  transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.25 }}
                />
                <motion.div
                  className="ticket-seal absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ring-1 ring-[#e6c97a]/70"
                  animate={state === "opening" ? { scale: 1.25, opacity: 0 } : { scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <span className="flex size-12 items-center justify-center rounded-full border border-dashed border-[#e6c97a]/80 font-serif text-base text-[#f0d27e]">
                    {monogram}
                  </span>
                </motion.div>
              </div>

              <p className="text-sm text-[#6b1a2b]">{inviteLabel}</p>
              {/* guest name on a gold-framed plaque */}
              <div className="mt-1 flex items-center justify-center">
                <PlaqueOrnament className="-mr-3 h-12 w-[4.5rem] shrink-0" />
                <p
                  id="envelope-greeting"
                  aria-label={greeting}
                  className="min-w-0 rounded-full border-2 border-[#c9a24e] bg-[#fffdf8] px-5 py-0.5 font-display text-xl leading-loose text-[#6b1a2b] shadow-[inset_0_0_0_3px_#fffdf8,inset_0_0_0_4px_rgba(201,162,78,0.55),0_3px_10px_-4px_rgba(77,15,29,0.35)]"
                >
                  {guestName}
                </p>
                <PlaqueOrnament className="-ml-3 h-12 w-[4.5rem] shrink-0 -scale-x-100" />
              </div>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-[#5b3a24]">{invitedLine}</p>

              <button
                ref={button}
                type="button"
                onClick={open}
                disabled={state !== "closed"}
                className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#f6dc8e,#d9a947_55%,#b8862e)] px-8 text-base font-medium text-[#4d0f1d] shadow-[0_8px_20px_-8px_rgba(122,80,20,0.7),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-[#a87a2a] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a5a12] disabled:opacity-80"
              >
                <MailOpen className="size-5" aria-hidden /> {openLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function noopSubscribe() {
  return () => {};
}

function readSeen(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false; // storage unavailable (private mode)
  }
}

/** A few drifting petals for atmosphere (decorative, hidden from AT, off for reduced motion). */
function Petals({ disabled }: { disabled: boolean }) {
  if (disabled) return null;
  const petals = [8, 22, 38, 55, 70, 86];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {petals.map((left, i) => (
        <motion.span
          key={left}
          className="absolute -top-6 block size-3 rounded-[60%_0_60%_0] bg-[#d9b25e]/70"
          style={{ left: `${left}%` }}
          animate={{ y: ["0vh", "110vh"], x: [0, i % 2 ? 30 : -30, 0], rotate: [0, 180, 360] }}
          transition={{ duration: 12 + i * 2, repeat: Infinity, delay: i * 1.6, ease: "linear" }}
        />
      ))}
    </div>
  );
}
