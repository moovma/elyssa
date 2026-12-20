'use client';

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PARTS, PIN_SPOTS, KIND_LABEL, pinPlain, pinExample, type Part } from '../lib/explorer-parts';
import { HEADER_PINS } from '../lib/elyssa-docs';
import { buildPinEntries, SAFETY_LABEL } from '../lib/pin-entries';
import { ELYSSA_API } from '../lib/elyssa-api';
import { highlight } from '../lib/highlight';
import ApiList from './ApiList';
import { PROJECTS_PUBLIC } from '../lib/projects-flag';

type TabId = 'what' | 'code' | 'specs';
const TABS: { id: TabId; label: string }[] = [
  { id: 'what', label: 'What it does' },
  { id: 'code', label: 'Code' },
  { id: 'specs', label: 'Specs' },
];

/** A sketch in Arduino IDE colours. */
function Code({ text }: { text: string }) {
  return (
    <pre className="exp-code"><code>
      {highlight(text).map((ln, i) => (
        <span key={i}>{ln.map((t, j) => (t.k === 'plain' ? t.t : <span className={`ino-${t.k}`} key={j}>{t.t}</span>))}{'\n'}</span>
      ))}
    </code></pre>
  );
}

/**
 * The card takes the colours of the header pin list (owner, 20 Dec 2026): gold = power, violet = talks to
 * other chips (UART, I2C, SPI, radio), teal = inputs and outputs. A pin uses its own kind.
 */
const PART_KIND: Record<string, 'power' | 'gpio' | 'comm' | 'pwm'> = {
  usb: 'power', charger: 'power', buck: 'power', battery: 'power',
  antenna: 'comm', qwiic: 'comm', sd: 'comm', imu: 'comm',
  rgb: 'gpio', leds: 'gpio', boot: 'gpio', rst: 'gpio', mcu: 'gpio', pins: 'gpio', 'pins-back': 'gpio',
};

/** Until the projects launch, hide AMBOUBA (needs the unreleased board package 1.1.4) and links to hidden pages. */
const clean = (t: string) => (PROJECTS_PUBLIC ? t : t.replace(' Also AMBOUBA.', '').replace(' (AMBOUBA)', ''));

/**
 * Elyssa Explorer: tap a part on the 3D render to see what it does and its built-in names.
 * Computers: the part name shows beside the part under the mouse, the board tilts a little (2.5D). Phones: tap a part.
 */
export default function ElyssaExplorer() {
  const [active, setActive] = useState<string>('rgb');
  const [side, setSide] = useState<'front' | 'back'>('front');
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pinN = active.startsWith('pin-') ? Number(active.slice(4)) : 0;
  const pinSide = active.endsWith('-b') ? 'back' : 'front';
  const pin = pinN ? HEADER_PINS.find((p) => p.n === pinN) : undefined;
  const entries = useMemo(buildPinEntries, []);
  const pinEntry = pin ? entries.find((e) => e.key === `h${pin.n}`) : undefined;
  const part = (PARTS.find((p) => p.id === active) ?? PARTS.find((p) => p.id === 'pins')) as Part;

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
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-part], [data-pin]');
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
  const flip = () => {
    const next = side === 'front' ? 'back' : 'front';
    setSide(next);
    setHover(null);
    // keep the same pin selected on the new side
    if (pinN) setActive(`pin-${pinN}${next === 'back' ? '-b' : ''}`);
    else if (active === 'pins' || active === 'pins-back') setActive(next === 'back' ? 'pins-back' : 'pins');
  };
  const onLeave = () => {
    setHover(null);
    stage.current?.querySelectorAll<HTMLElement>('.exp-board').forEach((b) => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); });
  };

  const pick = (id: string) => {
    const p = PARTS.find((x) => x.id === id);
    if (!id.startsWith('pin-') && !p) return;
    // a part on the other side flips the board; a pin stays on the side you see
    if (p && p.side !== side && p.id !== 'pins' && p.id !== 'pins-back') setSide(p.side);
    setActive(id === 'pins' && side === 'back' ? 'pins-back' : id === 'pins-back' && side === 'front' ? 'pins' : id);
    scrollNext.current = true;
    setPicks((n) => n + 1); // picking the part already shown still scrolls to it
  };

  const [tab, setTab] = useState<TabId>('what');
  const [picks, setPicks] = useState(0);

  /**
   * Keep the card beside what you picked (owner, 20 Dec 2026: pick the microSD at the bottom and the card was
   * up at the top, out of sight). Computers: the card slides down next to the part. Then the page scrolls just
   * enough to show the part and the card together (phones: as much of both as fits).
   */
  const scrollNext = useRef(false);
  const spot = pin ? PIN_SPOTS.find((sp) => sp.pin.n === pin.n && sp.side === pinSide) : undefined;
  const yPct = spot ? spot.y : part.y;
  const hPct = spot ? spot.h : part.h;
  useLayoutEffect(() => {
    const c = card.current;
    const st = stage.current;
    const pic = st?.querySelector<HTMLElement>('.exp-board-pic');
    if (!c || !st || !pic) return;
    const wide = window.matchMedia('(min-width: 900px)').matches;
    const now = parseFloat(getComputedStyle(c).marginTop) || 0;
    const cr = c.getBoundingClientRect();
    const top0 = cr.top - now; // where the card sits with no shift
    const sr = st.getBoundingClientRect();
    const boardH = pic.offsetHeight; // layout size: the tilt and the flip do not change it
    const partTop = sr.top + ((yPct - hPct / 2) / 100) * boardH;
    const partBot = sr.top + ((yPct + hPct / 2) / 100) * boardH;
    let shift = 0;
    if (wide) {
      const want = (partTop + partBot) / 2 - cr.height / 2;
      const maxTop = Math.max(top0, sr.top + boardH - cr.height);
      shift = Math.round(Math.min(Math.max(want, top0), maxTop) - top0);
    }
    c.style.marginTop = shift ? `${shift}px` : '';
    if (!wide) {
      // phones: the chosen part button slides into view in its swipeable row
      const row = c.parentElement?.querySelector<HTMLElement>('.exp-chips');
      const on = row?.querySelector<HTMLElement>('.is-on');
      if (row && on) row.scrollTo({ left: row.scrollLeft + on.getBoundingClientRect().left - row.getBoundingClientRect().left - 20, behavior: 'smooth' });
    }
    if (!scrollNext.current) return;
    scrollNext.current = false;

    // the area to show, in today's screen coordinates (the card at its new place)
    const cardTop = top0 + shift;
    const cardBot = cardTop + cr.height;
    const nav = document.querySelector<HTMLElement>('.docs-nav');
    const minY = (nav ? nav.offsetHeight : 0) + 16;
    const maxY = window.innerHeight - 16;
    const top = Math.min(partTop, cardTop);
    const bot = Math.max(partBot, cardBot);
    let by = 0;
    if (bot - top <= maxY - minY) {
      if (top < minY) by = top - minY;
      else if (bot > maxY) by = bot - maxY;
    } else if (wide) {
      by = cardTop - minY; // the card is beside the part, so showing the card shows the part too
    } else {
      // phones, both do not fit: the part near the top and the start of the card under it, or else the card first
      by = cardTop + Math.min(cr.height, 260) - maxY;
      if (partTop - by < minY) by = Math.max(partTop - minY, cardTop - minY - Math.max(0, maxY - minY - cr.height));
      by = Math.min(by, cardTop - minY);
    }
    if (Math.abs(by) < 4) return;
    const y = window.scrollY + by;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: { duration?: number }) => void } }).__lenis;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis && !calm) lenis.scrollTo(y, { duration: 0.8 });
    else window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }, [active, side, tab, yPct, hPct, picks]);
  const groups = (part.api ?? []).map((id) => ELYSSA_API.find((g) => g.id === id)).filter(Boolean) as typeof ELYSSA_API;
  const hasCode = pin ? Boolean(pinEntry?.sketch || pinExample(pin)) : Boolean(part.names || groups.length || part.example);
  const shownTab: TabId = tab === 'code' && !hasCode ? 'what' : tab;
  return (
    <div className="exp">
      <div className="exp-board-col">
        <div className="exp-stage" ref={stage} onPointerMove={onMove} onPointerLeave={onLeave}>
          <div className="exp-board">
            <div className={`exp-flip3d${side === 'back' ? ' is-back' : ''}`}>
          {(['front', 'back'] as const).map((face) => (
            <div className={`exp-sideface exp-sideface-${face}${face === side ? ' is-shown' : ''}`} key={face} aria-hidden={face !== side}>
              <div className="exp-board-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/elyssa_images/elyssa-${face}-cut.webp`}
                width={900}
                height={face === 'front' ? 1892 : 1890}
                alt={`Elyssa, ${face} (Blender render)`}
                draggable={false}
              />
              {PARTS.filter((p) => p.side === face && p.id !== 'pins' && p.id !== 'pins-back').sort((a, b) => b.w * b.h - a.w * a.h).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-part={p.id}
                  data-name={p.name}
                  tabIndex={face === side ? 0 : -1}
                  className={`exp-area${p.id === active ? ' is-on' : ''}`}
                  style={{ left: `${p.x - p.w / 2}%`, top: `${p.y - p.h / 2}%`, width: `${p.w}%`, height: `${p.h}%` }}
                  onClick={() => pick(p.id)}
                  aria-label={p.name}
                  aria-pressed={p.id === active}
                />
              ))}
              {PIN_SPOTS.filter((sp) => sp.side === face).map((sp) => {
                const id = `pin-${sp.pin.n}${face === 'back' ? '-b' : ''}`;
                const on = pinN === sp.pin.n;
                return (
                  <button
                    key={id}
                    type="button"
                    data-pin={sp.pin.n}
                    data-name={sp.pin.gpio !== undefined ? `${sp.pin.label} · GPIO${sp.pin.gpio}` : sp.pin.label}
                    tabIndex={face === side ? 0 : -1}
                    className={`exp-pin exp-pin-${sp.pin.kind}${on ? ' is-on' : ''}`}
                    style={{ left: `${sp.x - sp.w / 2}%`, top: `${sp.y - sp.h / 2}%`, width: `${sp.w}%`, height: `${sp.h}%`, '--pad': `${sp.pad}%` } as React.CSSProperties}
                    onClick={() => pick(id)}
                    aria-label={`Pin ${sp.pin.n}: ${sp.pin.label}`}
                    aria-pressed={on}
                  />
                );
              })}
              </div>
            </div>
          ))}
            </div>
          </div>
          {hover && <span className={`exp-follow${hover.left ? " is-left" : ""}`} style={{ left: hover.x, top: hover.y }}>{hover.name}</span>}
        </div>
        <div className="exp-flipbar">
          <span className="exp-flip-side">{side === 'front' ? 'Front' : 'Back'}</span>
          <button type="button" className="exp-flipbtn" onClick={flip} aria-label={side === 'front' ? 'Flip to the back' : 'Flip to the front'}>
            <span aria-hidden="true">↻</span> {side === 'front' ? 'Flip to the back' : 'Flip to the front'}
          </button>
        </div>
        <p className="exp-hint">Point at a part or a pin, or tap it</p>
      </div>

      <div className="exp-side">
        <div className="exp-chips" role="list" aria-label="Parts">
          {PARTS.filter((p) => p.id !== 'pins-back').map((p) => (
            <button key={p.id} type="button" role="listitem" className={p.id === active || ((active === 'pins-back' || pinN > 0) && p.id === 'pins') ? 'is-on' : ''} onClick={() => pick(p.id)}>
              {p.name}
            </button>
          ))}
        </div>

        <div className={`exp-card exp-k-${pin ? pin.kind : PART_KIND[part.id] ?? 'gpio'}`} ref={card}>
          <div className="exp-card-head">
            <div className="exp-pin-top">
              <p className="exp-kicker">
                {pin ? <>{pinSide === 'back' ? 'Back' : 'Front'} · pin {pin.n} of {HEADER_PINS.length}</> : <>{part.side === 'front' ? 'Front' : 'Back'} · part</>}
              </p>
              {pin && (
                <div className="exp-pin-step">
                  <button type="button" aria-label="Previous pin" disabled={pin.n === 1} onClick={() => pick(`pin-${pin.n - 1}${pinSide === 'back' ? '-b' : ''}`)}>←</button>
                  <button type="button" aria-label="Next pin" disabled={pin.n === HEADER_PINS.length} onClick={() => pick(`pin-${pin.n + 1}${pinSide === 'back' ? '-b' : ''}`)}>→</button>
                </div>
              )}
            </div>
            <h3 className={pin ? `exp-pin-name exp-pin-${pin.kind}` : undefined}>{pin ? pin.label : part.name}</h3>
          </div>

          <div className="exp-tabs" role="tablist" aria-label="About this part">
            {TABS.filter((t) => t.id !== 'code' || hasCode).map((t) => (
              <button key={t.id} type="button" role="tab" id={`exp-tab-${t.id}`} aria-controls="exp-panel" aria-selected={shownTab === t.id} className={shownTab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="exp-panel exp-names" id="exp-panel" role="tabpanel" aria-labelledby={`exp-tab-${shownTab}`} aria-live="polite" data-lenis-prevent>
            {shownTab === 'what' && (pin ? (<>
              <p className="exp-plain">{pinPlain(pin)}</p>
              {pinEntry?.safety && (
                <div className={`exp-pin-safety is-${pinEntry.safety.safety}`}>
                  <span className={`badge badge-${pinEntry.safety.safety}`}>{SAFETY_LABEL[pinEntry.safety.safety]}</span>
                  <p><b>{pinEntry.safety.useFor}.</b> {pinEntry.safety.note}</p>
                </div>
              )}
            </>) : (
              <p className="exp-plain">{part.plain}</p>
            ))}

            {shownTab === 'code' && (pin ? (<>
              {pinEntry?.sketch && (
                <ul className="exp-sigs">{pinEntry.sketch.split(' · ').map((n) => <li key={n}><code>{n}</code></li>)}</ul>
              )}
              {pinExample(pin) && <Code text={pinExample(pin) as string} />}
            </>) : (<>
              {part.names && (
                <ul className="exp-sigs">{part.names.map((n) => <li key={n}><code>{n}</code></li>)}</ul>
              )}
              {groups.length === 1 && (<>
                <p className="exp-group-intro">{groups[0].intro}</p>
                <ApiList dark items={groups[0].items.filter((it) => PROJECTS_PUBLIC || it.sig !== 'AMBOUBA').map((it) => ({ ...it, what: clean(it.what) }))} />
              </>)}
              {groups.length > 1 && groups.map((g) => (
                <details key={g.id}>
                  <summary>
                    <span className="exp-sum-title">{g.title}</span>
                    <span className="exp-sum-count">{g.items.filter((it) => PROJECTS_PUBLIC || it.sig !== 'AMBOUBA').length} to use</span>
                  </summary>
                  <p className="exp-group-intro">{g.intro}</p>
                  <ApiList dark items={g.items.filter((it) => PROJECTS_PUBLIC || it.sig !== 'AMBOUBA').map((it) => ({ ...it, what: clean(it.what) }))} />
                </details>
              ))}
              {part.example && (<><p className="exp-label">Try it in a sketch</p><Code text={part.example} /></>)}
            </>))}

            {shownTab === 'specs' && (pin ? (<>
              <ul className="exp-pin-tags">
                <li className="is-kind">{KIND_LABEL[pin.kind]}</li>
                {pin.gpio !== undefined && <li>GPIO {pin.gpio}</li>}
                {pinEntry?.adc && <li>Analog {pinEntry.adc}</li>}
                {pinEntry?.touch && <li>Touch {pinEntry.touch}</li>}
              </ul>
              <p className="exp-tech">{pin.detail}</p>
            </>) : (
              <p className="exp-tech">{clean(part.tech)}</p>
            ))}
          </div>

          <div className="exp-links">
            {pin ? (
              <Link className="text-link" href={pin.label === 'Vin' || pin.kind === 'power' ? '/docs#power' : '/docs#pins'}>{pin.kind === 'power' ? 'Power rules' : 'Pin finder + all pins'} →</Link>
            ) : (<>
              {PROJECTS_PUBLIC && part.project && <Link className="button button-acid" href={part.project.href}>{part.project.label} <span>→</span></Link>}
              {part.docs && <Link className="text-link" href={part.docs.href}>{part.docs.label} →</Link>}
            </>)}
          </div>
        </div>
      </div>
    </div>
  );
}
