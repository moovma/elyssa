'use client';

import React, { useEffect, useRef } from 'react';

// End of the footer: one canvas draws the green → black gradient AND the MOOVMA wordmark
// (shape from the real logo, public/PNG/moovma-wordmark.svg) as a dot grid with small characters.
// Each row uses the same blend value for the background and for the word, inverted:
// over the green the word is black, over the black it is white, so both change together.
// Characters change slowly unless the visitor asked for reduced motion.
const CHARS = 'MOVA01#';
const SRC = '/PNG/moovma-wordmark.svg';
const RATIO = 105.04 / 717.94;
const GREEN = [204, 255, 0];

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;
// smooth S-curve: slow start, slow end
const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

export default function FooterWordmark() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const img = new Image();
    let mask: Uint8Array = new Uint8Array(0);
    let chars: string[] = [];
    let blend: number[] = [];
    let cols = 0, rows = 0, cell = 7;
    let timer = 0;
    let visible = true;

    const pick = () => CHARS[Math.floor(Math.random() * CHARS.length)];

    function layout() {
      if (!canvas || !ctx || !img.complete || !img.naturalWidth) return;
      const w = canvas.clientWidth;
      cell = w < 600 ? 5 : 7;
      cols = Math.floor(w / cell);
      // the word: almost the full width (24 px from each side, 8 px on phones), at most 1500 px
      const wordCols = Math.floor(Math.min(1500, w - (w < 600 ? 16 : 48)) / cell);
      const wordRows = Math.round(wordCols * RATIO);
      const top = Math.round(wordRows * 0.8);     // green above the word
      const bottom = Math.max(2, Math.round(wordRows * 0.08)); // a thin black strip below the word
      rows = top + wordRows + bottom;
      const left = Math.floor((cols - wordCols) / 2);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.height = `${rows * cell}px`;
      canvas.width = Math.round(cols * cell * dpr);
      canvas.height = Math.round(rows * cell * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d');
      if (!o) return;
      o.drawImage(img, left, top, wordCols, wordRows);
      const data = o.getImageData(0, 0, cols, rows).data;
      mask = new Uint8Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) mask[i] = data[i * 4 + 3] > 110 ? 1 : 0;
      chars = Array.from({ length: cols * rows }, pick);
      // blend per row: 0 = green, 1 = black (the transition runs through the word)
      const mid = top + wordRows * 0.45, span = wordRows * 1.5;
      blend = Array.from({ length: rows }, (_, y) => ease((y + 0.5 - (mid - span / 2)) / span));
      draw();
    }

    function draw() {
      if (!ctx || !canvas) return;
      ctx.font = `800 ${Math.round(cell * 1.25)}px Manrope, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) {
        const t = blend[y];
        ctx.fillStyle = rgb(mix(GREEN, [0, 0, 0], t));
        ctx.fillRect(0, y * cell, cols * cell, cell + 0.5);
        // the word follows the same fade but crosses over quickly where the background turns dark,
        // so it stays solid black on the light part and solid white on the dark part
        const inkT = ease((t - 0.47) / 0.07);
        const ink = rgb(mix([0, 0, 0], [255, 255, 255], inkT));
        const dot = rgb(mix([168, 210, 0], [70, 70, 70], t));
        const cy = y * cell + cell / 2;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const cx = x * cell + cell / 2;
          if (mask[i]) {
            ctx.fillStyle = ink;
            ctx.fillText(chars[i], cx, cy);
          } else {
            ctx.fillStyle = dot;
            ctx.fillRect(cx - 0.6, cy - 0.6, 1.2, 1.2);
          }
        }
      }
    }

    function tick() {
      if (visible && mask.length) {
        const n = Math.max(1, Math.floor(mask.length * 0.02));
        for (let k = 0; k < n; k++) chars[Math.floor(Math.random() * chars.length)] = pick();
        draw();
      }
    }

    img.onload = layout;
    img.src = SRC;
    const ro = new ResizeObserver(() => layout());
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (!reduce) timer = window.setInterval(tick, 140);
    return () => { ro.disconnect(); io.disconnect(); window.clearInterval(timer); };
  }, []);

  return <canvas ref={ref} className="ft-giant" aria-hidden="true" />;
}
