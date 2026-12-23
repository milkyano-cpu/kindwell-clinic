"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const HERO = "/hero.mp4";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState<boolean | null>(null);

  function play(player: HTMLVideoElement) {
    // A visitor who prefers reduced motion can still start the clip explicitly.
    if (!player.currentSrc && !player.src) player.src = HERO;
    player.muted = true;
    void player.play().catch(() => setPlaying(!player.paused));
  }

  useEffect(() => {
    const preference = window.matchMedia(MOTION_OK);
    const player = video.current!;
    const sync = () => {
      player.autoplay = preference.matches;
      if (preference.matches) {
        // Native playback may already have started before hydration.
        if (player.paused) play(player);
        else setPlaying(true);
      } else {
        player.pause();
        setPlaying(false);
      }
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
        className="absolute inset-0 size-full object-cover object-[72%_bottom] landscape:object-bottom"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={HERO} type="video/mp4" media={MOTION_OK} />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/50 portrait:to-black/25" />
      {playing !== null && (
        <button
          type="button"
          className="absolute left-4 landscape:left-auto landscape:right-4 bottom-4 z-20 grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
          aria-label={playing ? "Pause background video" : "Play background video"}
          onClick={() => {
            const player = video.current;
            if (!player) return;
            if (player.paused) play(player);
            else {
              player.autoplay = false;
              player.pause();
            }
          }}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      )}
    </>
  );
}
