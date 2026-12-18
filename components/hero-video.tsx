"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const player = video.current!;
    const sync = () => {
      if (preference.matches) player.pause();
      else void player.play().catch(() => {});
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <video
        ref={video}
        muted loop playsInline aria-hidden="true"
        poster="/hero-poster.jpg" preload="none"
        className="absolute inset-0 size-full object-cover object-bottom"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src="/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/50" />
      <button
        type="button"
        className="absolute right-4 bottom-4 z-20 grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => playing ? video.current?.pause() : void video.current?.play().catch(() => {})}
      >
        {playing ? <Pause size={17} /> : <Play size={17} />}
      </button>
    </>
  );
}
