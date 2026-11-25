"use client";
import React, { useEffect, useRef } from "react";

/** A muted, looping video that only plays while it is on screen. */
export function VisibleVideo(
  props: Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "autoPlay">,
) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return <video ref={ref} muted loop playsInline preload="metadata" {...props} />;
}
