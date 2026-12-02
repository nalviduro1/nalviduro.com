'use client';

import { useEffect, useRef } from 'react';
import { ClipVideo } from './ClipVideo';

/**
 * A door's looping clip that opens, on click, in a player of its own: a modal
 * <dialog> holding the same clip with sound controls, asked to go full screen
 * in the same gesture. Leaving full screen leaves the player open; Esc, the
 * close button or a click on the backdrop closes it and stops the clip.
 * iPhone Safari has no element full screen, so there the video's own
 * full-screen mode is used.
 */
const CLOSE = '×';
const CLOSE_LABEL = 'Close player';

export function VideoPop({
  src,
  poster,
  width,
  height,
  label,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      const v = video.current;
      if (!v) return;
      v.pause();
      v.currentTime = 0;
    };
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, []);

  function open() {
    const d = dialog.current;
    const v = video.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!d || !v) return;
    d.showModal();
    v.play().catch(() => {});
    if (v.requestFullscreen) {
      v.requestFullscreen().catch(() => {});
    } else {
      v.webkitEnterFullscreen?.();
    }
  }

  return (
    <>
      <button
        type="button"
        className="nalvi-door-thumb nalvi-videopop"
        onClick={open}
        aria-label={`Play full screen: ${label}`}
      >
        <ClipVideo
          src={src}
          poster={poster}
          width={width}
          height={height}
          label=""
          decorative
        />
        <span className="nalvi-videopop-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </span>
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the backdrop click mirrors Esc, which <dialog> handles itself */}
      <dialog
        ref={dialog}
        className="nalvi-player"
        aria-label={label}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <button
          type="button"
          className="nalvi-player-close"
          onClick={() => dialog.current?.close()}
          aria-label={CLOSE_LABEL}
        >
          {CLOSE}
        </button>
        {/* biome-ignore lint/a11y/useMediaCaption: no speech in the clip */}
        <video
          ref={video}
          src={src}
          poster={poster}
          width={width}
          height={height}
          controls
          loop
          playsInline
          preload="none"
        />
        <p className="nalvi-player-caption">{label}</p>
      </dialog>
    </>
  );
}
