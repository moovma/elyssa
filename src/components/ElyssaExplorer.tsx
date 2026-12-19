'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { PARTS, type Part } from '../lib/explorer-parts';
import { ELYSSA_API } from '../lib/elyssa-api';
import { highlight } from '../lib/highlight';
import ApiList from './ApiList';
import { PROJECTS_PUBLIC } from '../lib/projects-flag';

/** Until the projects launch, hide AMBOUBA (needs the unreleased board package 1.1.4) and links to hidden pages. */
const clean = (t: string) => (PROJECTS_PUBLIC ? t : t.replace(' Also AMBOUBA.', '').replace(' (AMBOUBA)', ''));

/**
 * Elyssa Explorer: tap a part on the 3D render to see what it does and its built-in names.
 * Computers: the part name shows beside the part under the mouse, the board tilts a little (2.5D). Phones: tap a part.
 */
export default function ElyssaExplorer() {
  const [active, setActive] = useState<string>('rgb');
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const part = PARTS.find((p) => p.id === active) as Part;

  const [hover, setHover] = useState<{ name: string; x: number; y: number; left: boolean } | null>(null);

  const fine = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** name next to the mouse + light 2.5D tilt of the board under it (computers only) */
  const onMove = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-part]');
    if (t && e.pointerType === 'mouse') {
      // the name sits beside the part, never on top of it: right of it, or left when there is no room
      const pr = t.getBoundingClientRect();
      const left = pr.right + 190 > window.innerWidth - 16;
      setHover({ name: t.dataset.name ?? '', x: (left ? pr.left - 10 : pr.right + 10) - r.left, y: pr.top + pr.height / 2 - r.top, left });
    } else setHover(null);
    if (!fine()) return;
    const board = (e.target as HTMLElement).closest<HTMLElement>('.exp-board');
    el.querySelectorAll<HTMLElement>('.exp-board').forEach((b) => {
      if (b !== board) { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); return; }
      const br = b.getBoundingClientRect();
      b.style.setProperty('--ry', `${((e.clientX - br.left) / br.width - 0.5) * 16}deg`);
      b.style.setProperty('--rx', `${-((e.clientY - br.top) / br.height - 0.5) * 10}deg`);
    });
  };
  const onLeave = () => {
    setHover(null);
    stage.current?.querySelectorAll<HTMLElement>('.exp-board').forEach((b) => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); });
  };

  const pick = (id: string) => {
    const p = PARTS.find((x) => x.id === id);
    if (!p) return;
    setActive(id);
    // phones: the card is under the board, bring it into view
    if (!window.matchMedia('(min-width: 900px)').matches) {
      requestAnimationFrame(() => card.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  };

  const groups = (part.api ?? []).map((id) => ELYSSA_API.find((g) => g.id === id)).filter(Boolean) as typeof ELYSSA_API;
  return (
    <div className="exp">
      <div className="exp-board-col">
        <div className="exp-stage" ref={stage} onPointerMove={onMove} onPointerLeave={onLeave}>
          {(['front', 'back'] as const).map((side) => (
            <div className={`exp-board exp-board-${side}`} key={side}>
              <div className="exp-board-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/elyssa_images/elyssa-${side}-cut.webp`}
                width={side === 'front' ? 450 : 447}
                height={side === 'front' ? 936 : 933}
                alt={`Elyssa, ${side} (3D render)`}
                draggable={false}
              />
              {PARTS.filter((p) => p.side === side).sort((a, b) => b.w * b.h - a.w * a.h).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-part={p.id}
                  data-name={p.name}
                  className={`exp-area${p.id === active ? ' is-on' : ''}`}
                  style={{ left: `${p.x - p.w / 2}%`, top: `${p.y - p.h / 2}%`, width: `${p.w}%`, height: `${p.h}%` }}
                  onClick={() => pick(p.id)}
                  aria-label={p.name}
                  aria-pressed={p.id === active}
                />
              ))}
              </div>
              <span className="exp-side-label">{side === 'front' ? 'Front' : 'Back'}</span>
            </div>
          ))}
          {hover && <span className={`exp-follow${hover.left ? " is-left" : ""}`} style={{ left: hover.x, top: hover.y }}>{hover.name}</span>}
        </div>
        <p className="exp-hint">Point at a part or tap it</p>
      </div>

      <div className="exp-side">
        <div className="exp-chips" role="list" aria-label="Parts">
          {PARTS.filter((p) => p.id !== 'pins-back').map((p) => (
            <button key={p.id} type="button" role="listitem" className={p.id === active || (active === 'pins-back' && p.id === 'pins') ? 'is-on' : ''} onClick={() => pick(p.id)}>
              {p.name}
            </button>
          ))}
        </div>

        <div className="exp-card" ref={card} aria-live="polite">
          <p className="exp-kicker">{part.side === 'front' ? 'Front' : 'Back'} · part</p>
          <h3>{part.name}</h3>
          <p className="exp-plain">{part.plain}</p>
          <p className="exp-tech">{clean(part.tech)}</p>

          {(groups.length > 0 || part.names) && (
            <div className="exp-names">
              <p className="exp-label">Use it in your code</p>
              {part.names && (
                <ul className="exp-sigs">
                  {part.names.map((n) => <li key={n}><code>{n}</code></li>)}
                </ul>
              )}
              {groups.map((g) => (
                <details key={g.id} open={groups.length === 1}>
                  <summary>
                    <span className="exp-sum-title">{g.title}</span>
                    <span className="exp-sum-count">{g.items.filter((it) => PROJECTS_PUBLIC || it.sig !== 'AMBOUBA').length} to use</span>
                  </summary>
                  <p className="exp-group-intro">{g.intro}</p>
                  <ApiList items={g.items.filter((it) => PROJECTS_PUBLIC || it.sig !== 'AMBOUBA').map((it) => ({ ...it, what: clean(it.what) }))} />
                </details>
              ))}
            </div>
          )}

          {part.example && (
            <div className="exp-example">
              <p className="exp-label">Try it in a sketch</p>
              <pre className="exp-code"><code>
                {highlight(part.example).map((ln, i) => (
                  <span key={i}>{ln.map((t, j) => (t.k === 'plain' ? t.t : <span className={`ino-${t.k}`} key={j}>{t.t}</span>))}{'\n'}</span>
                ))}
              </code></pre>
            </div>
          )}

          {((PROJECTS_PUBLIC && part.project) || part.docs) && (
            <div className="exp-links">
              {PROJECTS_PUBLIC && part.project && <Link className="button button-acid" href={part.project.href}>{part.project.label} <span>→</span></Link>}
              {part.docs && <Link className="text-link" href={part.docs.href}>{part.docs.label} →</Link>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
