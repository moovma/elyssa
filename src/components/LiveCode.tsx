'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { LiveRules } from '../lib/projects';

/**
 * Live code (projects with an input only). The firmware uploaded from the page holds a hidden module
 * (firmware/<sketch>/elyssa_link.cpp, never shown) that reports the BOOT button over USB serial ("@E {json}" lines).
 * This wrapper lights up the lines of the code box that are running, so the student sees their code react to their
 * finger. It connects by itself after an upload from this page. Nothing is sent to a server.
 */

const ESPRESSIF_VID = 0x303a;
const USB_JTAG_PID = 0x1001;
const PRESS_MS = 700;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPort = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const serial = () => (navigator as any).serial;

export default function LiveCode({ sketch, rules, children }: { sketch: string; rules: LiveRules; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const port = useRef<AnyPort>(null);
  const reader = useRef<AnyPort>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const btnRef = useRef(0);
  const [phase, setPhase] = useState<'off' | 'connecting' | 'live' | 'other' | 'unsupported'>('off');
  const [btn, setBtn] = useState(0);
  const [printed, setPrinted] = useState<string | null>(null);
  const [lit, setLit] = useState<number[]>([]);
  const modeRef = useRef(-1);
  const [mode, setMode] = useState(-1);
  const ledRef = useRef('off');
  const [led, setLed] = useState('off');

  // light up the code lines
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.querySelectorAll('.ino-line.is-live').forEach((n) => n.classList.remove('is-live'));
    if (phase !== 'live') return;
    lit.forEach((ln) => el.querySelector(`.ino-line[data-ln="${ln}"]`)?.classList.add('is-live'));
  }, [lit, phase]);

  // BOOT held: the "down" lines; let go: the running mode's block (light-quest) or the "up" lines
  const restLines = (b: number) =>
    (b && rules.down
      ? rules.down
      : rules.colors
        ? rules.colors.find((c) => c.color === ledRef.current)?.lines
        : rules.modes && modeRef.current >= 0
          ? rules.modes[modeRef.current]
          : b ? rules.down : rules.up) ?? [];

  // touch / motion projects: the LED colour tells which block ran (each channel on or off)
  const onLed = (r: number, g: number, b: number) => {
    const names = ['off', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
    const name = names[(r > 0 ? 1 : 0) | (g > 0 ? 2 : 0) | (b > 0 ? 4 : 0)];
    if (name === ledRef.current) return;
    ledRef.current = name;
    setLed(name);
    if (!pressTimer.current) setLit(restLines(btnRef.current));
  };

  const onMode = (m: number) => {
    if (m === modeRef.current) return;
    const first = modeRef.current < 0;
    modeRef.current = m;
    setMode(m);
    if (!first && rules.change) {
      // the "next mode" code runs once, then the new mode's block
      setLit(rules.change);
      if (pressTimer.current) clearTimeout(pressTimer.current);
      pressTimer.current = setTimeout(() => {
        pressTimer.current = null;
        setLit(restLines(btnRef.current));
      }, PRESS_MS);
    } else if (!pressTimer.current) setLit(restLines(btnRef.current));
  };

  const onButton = (b: number) => {
    const was = btnRef.current;
    btnRef.current = b;
    setBtn(b);
    if (b && !was && rules.press) {
      // one press: the "pressed" block runs once
      setLit(rules.press);
      if (pressTimer.current) clearTimeout(pressTimer.current);
      pressTimer.current = setTimeout(() => {
        pressTimer.current = null;
        setLit(restLines(btnRef.current));
      }, PRESS_MS);
      return;
    }
    if (!pressTimer.current) setLit(restLines(b));
  };

  const onLine = (line: string) => {
    if (line.startsWith('@E ')) {
      try {
        const j = JSON.parse(line.slice(3));
        if (typeof j.hi === 'string') {
          if (j.hi === sketch) {
            setPhase('live');
            setLit(restLines(btnRef.current));
          } else setPhase('other');
        }
        if (typeof j.mode === 'number') onMode(j.mode);
        if (rules.colors && typeof j.r === 'number') onLed(j.r, j.g, j.b);
        if (typeof j.btn === 'number') onButton(j.btn);
      } catch {
        /* half line */
      }
      return;
    }
    if (rules.printed && /^\s*-?\d+\s*$/.test(line)) setPrinted(line.trim());
  };

  const disconnect = async () => {
    const p = port.current;
    port.current = null;
    try { await reader.current?.cancel(); } catch { /* ignore */ }
    try { reader.current?.releaseLock(); } catch { /* ignore */ }
    reader.current = null;
    try { await p?.close(); } catch { /* ignore */ }
    setPhase((ph) => (ph === 'unsupported' ? ph : 'off'));
  };

  const readLoop = async (p: AnyPort) => {
    const dec = new TextDecoder();
    let buf = '';
    try {
      reader.current = p.readable.getReader();
      for (;;) {
        const { value, done } = await reader.current.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          onLine(buf.slice(0, i).replace(/\r$/, ''));
          buf = buf.slice(i + 1);
        }
      }
    } catch {
      /* unplugged */
    }
    if (port.current === p) await disconnect();
  };

  /** ask = true: may open the browser's port list (needs a click). */
  const connect = async (ask: boolean) => {
    if (port.current) return;
    setPhase('connecting');
    try {
      const known: AnyPort[] = await serial().getPorts();
      let p = known.find((x) => {
        const i = x.getInfo();
        return i.usbVendorId === ESPRESSIF_VID && i.usbProductId !== USB_JTAG_PID;
      });
      if (!p && ask) p = await serial().requestPort({ filters: [{ usbVendorId: ESPRESSIF_VID }] });
      if (!p) { setPhase('off'); return; }
      await p.open({ baudRate: 115200 });
      await p.setSignals({ dataTerminalReady: true, requestToSend: false });
      port.current = p;
      void readLoop(p);
      setTimeout(() => setPhase((ph) => (ph === 'connecting' ? 'other' : ph)), 4000);
    } catch {
      port.current = null;
      setPhase('off');
    }
  };

  useEffect(() => {
    if (!('serial' in navigator)) { setPhase('unsupported'); return; }
    // an upload is starting (in this tab or another one): let go of the port and tell the uploader when it is free
    const ch = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('elyssa-port');
    if (ch) {
      ch.onmessage = (e) => {
        if (e.data !== 'flash-start' || !port.current) return;
        ch.postMessage('holding');
        void disconnect().then(() => ch.postMessage('freed'));
      };
    }
    // after an upload from this page, come alive by itself
    const onDone = (e: Event) => {
      if ((e as CustomEvent).detail !== sketch) return;
      // Elyssa needs a moment to restart and show up again: try a few times
      void (async () => {
        for (let i = 0; i < 6 && !port.current; i++) {
          await new Promise((r) => setTimeout(r, i === 0 ? 2000 : 1500));
          await connect(false);
        }
      })();
    };
    window.addEventListener('elyssa-flash-done', onDone);
    return () => {
      ch?.close();
      window.removeEventListener('elyssa-flash-done', onDone);
      void disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sketch]);

  return (
    <div ref={box} className={`live-code${phase === 'live' ? ' is-on' : ''}`}>
      {children}
      {phase !== 'unsupported' && (
        <div className="live-strip" aria-live="polite">
          {phase === 'live' ? (
            <>
              <span className="live-dot" /> <b>Live</b>
              {rules.colors ? (
                <span className="live-chip">{rules.colors.find((c) => c.color === led)?.chip ?? 'Waiting'}</span>
              ) : (
                <span className={`live-chip${btn ? ' is-down' : ''}`}>BOOT {btn ? 'pressed' : 'not pressed'}</span>
              )}
              {rules.printed && printed !== null && <span className="live-chip">{rules.printed} = {printed}</span>}
              {rules.modes && mode >= 0 && <span className="live-chip">{rules.modeNames?.[mode] ?? `Mode ${mode + 1}`}</span>}
              <span className="live-tip">{rules.tip ?? 'Press BOOT and watch the code.'}</span>
              <button type="button" className="live-link" onClick={disconnect}>Stop</button>
            </>
          ) : phase === 'other' ? (
            <>
              <span>Elyssa is running another sketch. Upload this one, then it comes alive.</span>
              <button type="button" className="live-link" onClick={disconnect}>OK</button>
            </>
          ) : (
            <>
              <span>Watch this code run on your Elyssa.</span>
              <button type="button" className="live-link" onClick={() => void connect(true)} disabled={phase === 'connecting'}>
                {phase === 'connecting' ? 'Connecting…' : 'Watch it live'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
