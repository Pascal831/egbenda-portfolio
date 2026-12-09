"use client";

import { MotionConfig } from "framer-motion";

/** Honors the visitor's "reduce motion" OS setting across every animation. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
