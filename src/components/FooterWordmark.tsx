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
// Phones and tablets (up to 1024 px): the word is split over two lines, MOO / VMA, same letter size, left
// aligned, so it reads big while keeping its real proportions (owner, 21 Dec 2026). Computers keep one line.
const TWO_LINES_MAX = 1024;
const LINE_GAP = 0.18; // space between the two lines, in line heights

/** The logo drawn once on a plain canvas (cropping an SVG picture directly gives wrong sizes in Chrome),
 *  and where MOO ends and VMA starts (fractions of its width): the 3rd empty gap between letters. */
type Split = { raster: HTMLCanvasElement; a: number; b: number };
function findSplit(img: HTMLImageElement): Split | null {
  const W = 1436, H = Math.round(W * RATIO);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const empty = (x: number) => { for (let y = 0; y < H; y++) if (d[(y * W + x) * 4 + 3] > 20) return false; return true; };
  const gaps: [number, number][] = [];
  let start = -1;
  for (let x = 0; x < W; x++) {
    if (empty(x)) { if (start < 0) start = x; }
    else if (start >= 0) { if (start > 0) gaps.push([start, x]); start = -1; }
  }
  return gaps.length >= 5 ? { raster: c, a: gaps[2][0] / W, b: gaps[2][1] / W } : null;
}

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
    let lastW = 0;
    let split: Split | null = null;

    const pick = () => CHARS[Math.floor(Math.random() * CHARS.length)];

    function layout() {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      // nothing to draw while hidden (0 wide), and only a new width needs a new layout: our own height change
      // would otherwise redo it and reshuffle every character (a visible jump at the end of the page)
      if (w < 50 || w === lastW) return;
      cell = w < 600 ? 5 : 7;
      cols = Math.floor(w / cell);
      // the word: almost the full width (24 px from each side, 8 px on phones), at most 1500 px
      const wordCols = Math.floor(Math.min(1500, w - (w < 600 ? 16 : 48)) / cell);
      if (!split && img.complete && img.naturalWidth) split = findSplit(img);
      const two = w <= TWO_LINES_MAX;
      // two lines: MOO fills the width (VMA is as wide), so each line is taller than the one-line word
      const lineRows = Math.round(two ? (wordCols / (split ? split.a : 0.492)) * RATIO : wordCols * RATIO);
      const gapRows = two ? Math.round(lineRows * LINE_GAP) : 0;
      const wordRows = two ? lineRows * 2 + gapRows : lineRows;
      // one line: lots of green above, a thin black strip below. Two lines: a calmer frame, MOO on the green,
      // VMA on the black with the same room under it as the gap between the lines
      const top = Math.round(lineRows * (two ? 0.45 : 0.8));
      const bottom = Math.max(2, Math.round(lineRows * (two ? 0.3 : 0.08)));
      rows = top + wordRows + bottom;
      const left = Math.floor((cols - wordCols) / 2);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // the final height is set at once, before the logo picture has loaded, so the page end never jumps
      canvas.style.height = `${rows * cell}px`;
      if (!img.complete || !img.naturalWidth) return;
      lastW = w;
      canvas.width = Math.round(cols * cell * dpr);
      canvas.height = Math.round(rows * cell * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d');
      if (!o || cols < 1 || rows < 1) return;
      if (two && split) {
        const src = split.raster, sw = src.width, sh = src.height;
        const fullCols = wordCols / split.a; // cells for the whole logo width at this size
        o.drawImage(src, 0, 0, sw * split.a, sh, left, top, wordCols, lineRows);
        o.drawImage(src, sw * split.b, 0, sw * (1 - split.b), sh, left, top + lineRows + gapRows, Math.round(fullCols * (1 - split.b)), lineRows);
      } else {
        o.drawImage(img, left, top, wordCols, wordRows);
      }
      const data = o.getImageData(0, 0, cols, rows).data;
      mask = new Uint8Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) mask[i] = data[i * 4 + 3] > 110 ? 1 : 0;
      chars = Array.from({ length: cols * rows }, pick);
      // blend per row: 0 = green, 1 = black (the transition runs through the word)
      // one line: the fade runs through the word. Two lines: it happens in the gap, so MOO is solid black on green
      // and VMA solid white on black (owner, 21 Dec 2026: make it appealing)
      const mid = two ? top + lineRows + gapRows / 2 : top + wordRows * 0.45;
      const span = two ? lineRows * 1.1 : wordRows * 1.5;
      blend = Array.from({ length: rows }, (_, y) => ease((y + 0.5 - (mid - span / 2)) / span));
      draw();
    }

    // per-row colours, worked out once per layout
    let rowBg: string[] = [], rowInk: string[] = [], rowDot: string[] = [];

    function colours() {
      rowBg = []; rowInk = []; rowDot = [];
      for (let y = 0; y < rows; y++) {
        const t = blend[y];
        rowBg.push(rgb(mix(GREEN, [0, 0, 0], t)));
        // the word follows the same fade but crosses over quickly where the background turns dark,
        // so it stays solid black on the light part and solid white on the dark part
        rowInk.push(rgb(mix([0, 0, 0], [255, 255, 255], ease((t - 0.47) / 0.07))));
        rowDot.push(rgb(mix([168, 210, 0], [70, 70, 70], t)));
      }
    }

    function cellAt(i: number) {
      if (!ctx) return;
      const y = Math.floor(i / cols), x = i - y * cols;
      const cx = x * cell + cell / 2, cy = y * cell + cell / 2;
      if (mask[i]) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x * cell, y * cell, cell, cell);
        ctx.clip();
        ctx.fillStyle = rowBg[y];
        ctx.fillRect(x * cell, y * cell, cell, cell);
        ctx.fillStyle = rowInk[y];
        ctx.fillText(chars[i], cx, cy);
        ctx.restore();
      } else {
        ctx.fillStyle = rowDot[y];
        ctx.fillRect(cx - 0.6, cy - 0.6, 1.2, 1.2);
      }
    }

    function draw() {
      if (!ctx || !canvas) return;
      colours();
      ctx.font = `800 ${Math.round(cell * 1.25)}px Manrope, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) {
        ctx.fillStyle = rowBg[y];
        ctx.fillRect(0, y * cell, cols * cell, cell + 0.5);
      }
      for (let i = 0; i < cols * rows; i++) cellAt(i);
    }

    function tick() {
      if (visible && mask.length) {
        // only the characters that change are redrawn (redrawing the whole canvas made scrolling stutter
        // at the end of the page, owner 20 Dec 2026)
        const n = Math.max(1, Math.floor(mask.length * 0.02));
        for (let k = 0; k < n; k++) {
          const i = Math.floor(Math.random() * chars.length);
          if (!mask[i]) continue;
          chars[i] = pick();
          cellAt(i);
        }
      }
    }

    img.onload = layout;
    img.src = SRC;
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (!reduce) timer = window.setInterval(tick, 140);
    return () => { ro.disconnect(); io.disconnect(); window.clearInterval(timer); };
  }, []);

  return <canvas ref={ref} className="ft-giant" aria-hidden="true" />;
}
