"use client";

import { useEffect, useRef } from "react";

const HERO = "/hero.mp4";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const preference = window.matchMedia(MOTION_OK);
    const player = video.current!;
    const sync = () => {
      if (!preference.matches) return player.pause();
      if (!player.currentSrc && !player.src) player.src = HERO;
      player.muted = true; // React leaves "muted" out of the server HTML, and phones only autoplay muted video
      void player.play().catch(() => {}); // blocked (e.g. low power mode): the poster stays
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <video
        ref={video}
        autoPlay muted loop playsInline aria-hidden="true"
        poster="/hero-poster.jpg" preload="auto"
        className="absolute inset-0 size-full object-cover object-[72%_bottom] landscape:object-bottom [&::-webkit-media-controls-start-playback-button]:hidden"
      >
        <source src={HERO} type="video/mp4" media={MOTION_OK} />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/50 portrait:to-black/25" />
    </>
  );
}
