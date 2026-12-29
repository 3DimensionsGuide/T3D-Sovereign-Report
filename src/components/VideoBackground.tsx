'use client';

/**
 * VideoBackground
 * ─────────────────────────────────────────────────────────────────────────────
 * The orbit loop, drawn once: behind the seal in the home page hero (HeroStage places it).
 * It used to be fixed behind every page, where its lines crossed headlines, prices and the
 * footer; now it is a soft-edged halo around the seal and nothing else. The rest of the site
 * sits on the plain dark gradient set on <body>.
 *
 * Video file: /public/videos/3dimeback.mp4
 *
 * Speed: the loop plays only on larger screens for visitors who have not asked for less motion or less data.
 * Everyone else gets a still frame of the same scene (see shouldPlayVideo below).
 */

import { useEffect, useRef, useState } from 'react';

const POSTER = '/videos/3dimeback-poster.webp';

/**
 * The loop only plays on larger screens when the visitor has not asked for less motion or less data.
 * Everyone else sees a still frame of the same scene, which costs about 35 KB instead of 1 MB.
 */
function shouldPlayVideo(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(max-width: 767px)').matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  return true;
}

export default function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    setPlay(shouldPlayVideo());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPlay(shouldPlayVideo());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !play) return;
    video.muted = true;
    const attemptPlay = () => {
      video.play()?.catch(() => {
        // Not ready yet: the events below try again.
      });
    };
    attemptPlay();
    video.addEventListener('loadedmetadata', attemptPlay);
    video.addEventListener('canplay', attemptPlay);
    return () => {
      video.removeEventListener('loadedmetadata', attemptPlay);
      video.removeEventListener('canplay', attemptPlay);
    };
  }, [play]);

  const fill = {
    position: 'absolute' as const,
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    objectPosition: 'center',
    pointerEvents: 'none' as const,
  };

  return (
    <div className="hero-orbit" aria-hidden>
      {play ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={POSTER}
          aria-hidden
          style={fill}
        >
          <source src="/videos/3dimeback.mp4" type="video/mp4" />
        </video>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={POSTER} alt="" aria-hidden width={1280} height={720} fetchPriority="low" decoding="async" style={fill} />
      )}
    </div>
  );
}
