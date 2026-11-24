"use client";
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { PAGE_SECTIONS, usePageLoad } from "@/context/PageLoadContext";

const MIN_VISIBLE_MS = 1400; // long enough to read as intentional, not a flash
const MAX_WAIT_MS = 10000; // never trap visitors behind a slow network

/**
 * Transparent overlay: the hero's live WavyBackground keeps running behind it,
 * so the waves move continuously from the loading state into the page.
 */
export default function PageLoader() {
  const { readySections, setRevealed } = usePageLoad();
  const reduceMotion = useReducedMotion();
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [visible, setVisible] = useState(true);
  const [percent, setPercent] = useState(0);

  const allReady = readySections.size >= PAGE_SECTIONS.length || timedOut;
  const finished = allReady && minElapsed;

  // Counter: starts with a small head start, advances per section, hits 100 when done.
  const fraction = readySections.size / PAGE_SECTIONS.length;
  const target = finished ? 100 : 8 + fraction * 80;
  const progress = useSpring(0, { stiffness: 60, damping: 20 });
  useMotionValueEvent(progress, "change", (v) => setPercent(Math.round(v)));

  useEffect(() => {
    progress.set(target);
  }, [target, progress]);

  useEffect(() => {
    const min = setTimeout(() => setMinElapsed(true), MIN_VISIBLE_MS);
    const max = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => {
      clearTimeout(min);
      clearTimeout(max);
    };
  }, []);

  // Let the counter land on 100 before fading out.
  useEffect(() => {
    if (!finished || percent < 100) return;
    const t = setTimeout(() => setVisible(false), 250);
    return () => clearTimeout(t);
  }, [finished, percent]);

  // Keep the page at the top with scrolling locked while loading, so the
  // overlay always sits on the hero's waves.
  useEffect(() => {
    const root = document.documentElement;
    if (visible) {
      window.scrollTo(0, 0);
      root.style.overflow = "hidden";
    }
    return () => {
      root.style.overflow = "";
    };
  }, [visible]);

  return (
    <AnimatePresence onExitComplete={() => setRevealed(true)}>
      {visible && (
        <motion.div
          key="page-loader"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${percent}%`}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          initial={false}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0.3 } }
              : {
                  opacity: 0,
                  y: -24,
                  filter: "blur(8px)",
                  transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] },
                }
          }>
          <span className="font-mono text-7xl md:text-9xl font-bold tabular-nums tracking-tighter text-white">
            {percent}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
              %
            </span>
          </span>

          <div className="mt-6 h-px w-48 md:w-64 overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
              style={{ width: `${percent}%` }}
            />
          </div>

          <motion.p
            className="mt-4 font-mono text-[11px] uppercase tracking-[0.4em] text-gray-500"
            animate={reduceMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
            {finished ? "Ready" : "Loading"}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
