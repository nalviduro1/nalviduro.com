'use client';

import { useEffect, useState } from 'react';

/**
 * The hero's second line: one phrase at a time, sliding up every few seconds.
 * Screen readers get the whole list once (the visible phrase is aria-hidden),
 * and anyone who prefers reduced motion sees the phrases swap without the
 * slide. Without JavaScript the first phrase stays.
 */
export function RotatingText({
  phrases,
  interval = 2600,
}: {
  phrases: readonly string[];
  interval?: number;
}) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (phrases.length < 2) return;
    const id = window.setInterval(
      () => setI((n) => (n + 1) % phrases.length),
      interval,
    );
    return () => window.clearInterval(id);
  }, [phrases.length, interval]);

  return (
    <span className="nalvi-rotate">
      <span className="nalvi-sr">{`${phrases.join(', ')}.`}</span>
      <span className="nalvi-rotate-word" key={i} aria-hidden="true">
        {phrases[i]}
      </span>
    </span>
  );
}
