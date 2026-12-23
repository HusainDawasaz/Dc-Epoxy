'use client';

import React, { useState, useId } from 'react';

export default function BeforeAfterSlider({
  beforeImage,
  beforeLabel = 'Before',
  afterImage,
  afterLabel = 'After',
  altTitle = 'Epoxy flooring transformation',
  height,
}) {
  const [position, setPosition] = useState(50);
  const inputId = useId();

  const safeBefore = beforeImage || '/images/before-after/garage-before.jpg?v=2';
  const safeAfter = afterImage || '/images/before-after/garage-after.jpg?v=2';

  return (
    <div
      className="ba-slider"
      style={height ? { height } : undefined}
    >
      {/* After image (full base) */}
      <img
        src={safeAfter}
        alt={`${altTitle} — ${afterLabel}`}
        draggable={false}
        className="ba-slider__img"
        width={1344}
        height={756}
      />

      {/* Before image (clipped cleanly — exact 1:1 room alignment) */}
      <img
        src={safeBefore}
        alt={`${altTitle} — ${beforeLabel}`}
        draggable={false}
        className="ba-slider__img"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        width={1344}
        height={756}
      />

      {/* Divider & Handle */}
      <div
        className="ba-slider__divider"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="ba-slider__handle">
          <svg width="20" height="14" viewBox="0 0 22 16" fill="none" aria-hidden="true">
            <path d="M6 1L1 8L6 15" stroke="#93561f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 1L21 8L16 15" stroke="#93561f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Short crisp corner badges — never collide on mobile or 3-up cards */}
      <span
        className="ba-slider__tag ba-slider__tag--before"
        style={{ opacity: position < 20 ? 0 : 1 }}
        aria-hidden="true"
      >
        {beforeLabel}
      </span>
      <span
        className="ba-slider__tag ba-slider__tag--after"
        style={{ opacity: position > 80 ? 0 : 1 }}
        aria-hidden="true"
      >
        {afterLabel}
      </span>

      {/* Keyboard & Pointer Accessible Range Control */}
      <label htmlFor={inputId} className="sr-only">
        Compare {beforeLabel} and {afterLabel} for {altTitle}
      </label>
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="ba-slider__range"
        aria-label={`Before and after comparison for ${altTitle}`}
        aria-valuetext={`${position}% showing ${beforeLabel}, ${100 - position}% showing ${afterLabel}`}
      />
    </div>
  );
}
