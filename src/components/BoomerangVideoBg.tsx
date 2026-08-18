import { useEffect, useRef } from 'react';

interface BoomerangVideoBgProps {
  videoSrc?: string;
}

export const BoomerangVideoBg = ({
  videoSrc = '/hero_video.mp4',
}: BoomerangVideoBgProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.playbackRate = 1.0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.log('Video autoplay blocked or pending interaction:', err);
        });
      }
    }
  }, [videoSrc]);

  return (
    <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden bg-slate-950">
      <div className="relative w-full h-full overflow-hidden">
        {/* Seamless 4K 60fps Loop Video */}
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover object-center filter brightness-[0.80] contrast-[1.05] scale-[1.02]"
        />

        {/* Premium Cinematic Vignette & Gradient Overlays for High Contrast & Crystal-Clear Text */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/35 to-black/80" />
        <div className="absolute inset-0 bg-radial-vignette opacity-60" />
      </div>
    </div>
  );
};
