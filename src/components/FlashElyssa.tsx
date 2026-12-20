'use client';

import React, { useEffect, useRef, useState } from 'react';
import { track } from '../lib/track';

/**
 * "Upload to Elyssa" from the browser (Web Serial + Espressif's esptool-js). Flashes the files built by
 * `npm run firmware` into public/flash/<sketch>/. Works in Chrome / Edge on a computer.
 *
 * Elyssa normally runs in USB-OTG (TinyUSB) mode. To flash, the chip must be in its ROM upload mode, which shows
 * up as a NEW port (USB JTAG/serial, PID 0x1001). No BOOT/RESET buttons needed:
 *  1. the running sketch is asked to restart into upload mode: 1200-baud "touch" (like Arduino IDE) plus the full
 *     DTR/RTS sequence the core's USBCDC::_onLineState() waits for: (!DTR,RTS) → (DTR,RTS) → (DTR,!RTS) → (!DTR,!RTS);
 *  2. the upload-mode port is taken by itself if the browser already allowed it (getPorts), else the user picks it
 *     once (browser rule: a new device needs one click; Chrome remembers it afterwards);
 *  3. after flashing, RTC_CNTL_FORCE_DOWNLOAD_BOOT is cleared (set by the restart in step 1, otherwise the reset goes
 *     back into upload mode: arduino-esp32 issue 6762, same fix as esptool.py) and the chip is reset with RTS.
 */

const ESPRESSIF_VID = 0x303a;
const USB_JTAG_PID = 0x1001;
// ESP32-S3: RTC_CNTL_OPTION1_REG, bit 0 = FORCE_DOWNLOAD_BOOT (values from esptool.py targets/esp32s3.py)
const RTC_CNTL_OPTION1_REG = 0x6000812c;
const RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK = 0x1;

type Phase = 'idle' | 'reboot' | 'pick' | 'connect' | 'flash' | 'done' | 'error' | 'unsupported';

interface Manifest {
  parts: { file: string; address: number; size: number }[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPort = any;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function FlashElyssa({ sketch, label }: { sketch: string; label: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [pct, setPct] = useState(0);
  const [msg, setMsg] = useState('');
  const busy = useRef(false);
  const [onPhone, setOnPhone] = useState(false);
  const [linkMsg, setLinkMsg] = useState('');

  useEffect(() => {
    // Phones and tablets always get the phone message: iPhone/iPad have no Web Serial at all, and a
    // phone browser that has it may not reach a board over a USB cable.
    const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    if (phone || !('serial' in navigator)) {
      setOnPhone(phone);
      setPhase('unsupported');
    }
  }, []);

  /** Phone visitors: send this page to their computer (share sheet, or copy the link). */
  const sendLink = async () => {
    const url = window.location.href.split('#')[0];
    try {
      if (navigator.share) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setLinkMsg('Link copied. Open it on your computer.');
    } catch {
      setLinkMsg(url);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serial = () => (navigator as any).serial;

  /** Step log for support: last upload steps in this browser (localStorage "elyssa-upload-log"), no personal data. */
  const log = (m: string) => {
    try {
      const k = 'elyssa-upload-log';
      const a: string[] = JSON.parse(localStorage.getItem(k) || '[]');
      a.push(`${new Date().toISOString().slice(11, 23)} ${sketch}: ${m}`);
      localStorage.setItem(k, JSON.stringify(a.slice(-80)));
    } catch {
      /* private mode */
    }
  };

  /** Step 1: ask the running Elyssa sketch to restart into upload mode (esptool's DTR/RTS reset sequence). */
  const reboot = async () => {
    if (busy.current) return;
    busy.current = true;
    setMsg('');
    try {
      // the port list first: Chrome only shows it right after the click
      log('click Upload');
      const port: AnyPort = await serial().requestPort({ filters: [{ usbVendorId: ESPRESSIF_VID }] });
      const info = port.getInfo();
      log(`picked port pid=${info.usbProductId} open=${!!port.readable}`);
      if (info.usbProductId === USB_JTAG_PID) {
        // already in upload mode: flash right away
        busy.current = false;
        await flash(port);
        return;
      }
      setPhase('reboot');
      // a live code box (this tab or another) may hold the port: it lets go first
      const live = await freeLivePorts();
      log(`live boxes holding the port: ${live.holding}`);
      // 1200 baud = "restart into upload mode" for the Elyssa core (same as Arduino IDE). Elyssa often restarts
      // during open() itself, so open() then fails: that is a success, the upload port shows up right after.
      for (let i = 0; i < 4; i++) {
        let opened = false;
        try {
          await port.open({ baudRate: 1200 });
          opened = true;
          log('opened at 1200');
        } catch (e) {
          log(`open (${i}): ${e instanceof Error ? e.message : e}`);
        }
        if (opened) {
          try {
            const seq: [boolean, boolean][] = [[true, true], [false, true], [true, true], [true, false], [false, false]];
            for (const [dtr, rts] of seq) {
              await port.setSignals({ dataTerminalReady: dtr, requestToSend: rts });
              await sleep(60);
            }
          } catch {
            /* the board restarted in the middle: that is what we want */
          }
          try {
            await port.close();
          } catch {
            /* already gone */
          }
        }
        const ready = await waitForUploadPort(opened ? 8000 : 3000);
        log(`upload port: ${ready ? 'found' : 'not found'}`);
        if (ready) {
          busy.current = false;
          await flash(ready);
          return;
        }
        if (opened) break; // restart signal went out but no allowed upload port: ask the user to pick it
        await sleep(400);
        if (i === 3) {
          throw new Error('Elyssa is busy: another program is using it. Close the Arduino Serial Monitor and other tabs that show Elyssa projects, then click Upload again.');
        }
      }
      busy.current = false;
      setPhase('pick');
    } catch (e) {
      fail(e);
    } finally {
      busy.current = false;
    }
  };

  /** Asks every live code box (all tabs) to close Elyssa's port. Boxes that hold it answer "holding", then "freed". */
  const freeLivePorts = async () => {
    const r = { holding: 0, freed: 0 };
    if (typeof BroadcastChannel === 'undefined') return r;
    const ch = new BroadcastChannel('elyssa-port');
    ch.onmessage = (e) => {
      if (e.data === 'holding') r.holding++;
      if (e.data === 'freed') r.freed++;
    };
    ch.postMessage('flash-start');
    await sleep(300);
    const end = Date.now() + 3000;
    while (r.freed < r.holding && Date.now() < end) await sleep(100);
    ch.close();
    return r;
  };

  /** The upload-mode port, if the browser already allowed it (no click needed). Waits up to `ms`. */
  const waitForUploadPort = async (ms: number): Promise<AnyPort | null> => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const ports: AnyPort[] = await serial().getPorts();
      const p = ports.find((x) => {
        const i = x.getInfo();
        return i.usbVendorId === ESPRESSIF_VID && i.usbProductId === USB_JTAG_PID;
      });
      if (p) {
        await sleep(1200); // let Windows finish setting up the port
        return p;
      }
      await sleep(250);
    }
    return null;
  };

  /** Step 2: pick the upload-mode port and write the files. */
  const pickAndFlash = async () => {
    try {
      const port: AnyPort = await serial().requestPort({ filters: [{ usbVendorId: ESPRESSIF_VID, usbProductId: USB_JTAG_PID }] });
      await flash(port);
    } catch (e) {
      fail(e);
    }
  };

  const flash = async (port: AnyPort) => {
    if (busy.current) return;
    busy.current = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let transport: any = null;
    try {
      setPhase('connect');
      setPct(0);
      const base = `/flash/${sketch}`;
      const manifest: Manifest = await (await fetch(`${base}/manifest.json`, { cache: 'no-store' })).json();
      const files = await Promise.all(
        manifest.parts.map(async (p) => ({
          address: p.address,
          data: new Uint8Array(await (await fetch(`${base}/${p.file}`, { cache: 'no-store' })).arrayBuffer()),
        })),
      );
      const total = files.reduce((n, f) => n + f.data.length, 0);

      const { ESPLoader, Transport } = await import('esptool-js');
      // The port is already in upload mode (that is why it is the USB JTAG/serial port): talk to it as it is.
      // Resetting it again (esptool's default_reset) makes Elyssa start the old sketch and the port vanishes.
      // The port is already in upload mode (that is why it is the USB JTAG/serial port): talk to it as it is.
      // Never reset it first (esptool's default_reset): Elyssa would start the old sketch and the port would vanish.
      // Windows needs a moment after the port appears, so retry a few times.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let loader: any = null;
      let chip = '';
      let lastErr: unknown = null;
      for (let attempt = 1; attempt <= 6 && !chip; attempt++) {
        try {
          transport = new Transport(port, false);
          loader = new ESPLoader({ transport, baudrate: 921600, romBaudrate: 115200 });
          chip = await loader.main('no_reset');
        } catch (e) {
          lastErr = e;
          try {
            await transport?.disconnect();
          } catch {
            /* ignore */
          }
          await sleep(700);
        }
      }
      if (!chip) throw lastErr ?? new Error('Could not talk to Elyssa.');
      if (!/ESP32-S3/i.test(chip)) throw new Error(`This is not an Elyssa (found ${chip}).`);

      setPhase('flash');
      const done: number[] = files.map(() => 0);
      await loader.writeFlash({
        fileArray: files,
        flashMode: 'keep',
        flashFreq: 'keep',
        flashSize: 'keep',
        eraseAll: false,
        compress: true,
        reportProgress: (i: number, written: number, size: number) => {
          done[i] = (written / size) * files[i].data.length;
          setPct(Math.min(100, Math.round((done.reduce((a, b) => a + b, 0) / total) * 100)));
        },
      });
      // Leave upload mode for good, then reset (esptool-js only lowers RTS, which does not reset the chip)
      try {
        await loader.writeReg(RTC_CNTL_OPTION1_REG, 0, RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK);
      } catch {
        /* older ROMs: the reset below still works when the flag is not set */
      }
      try {
        await transport.setDTR(false);
        await transport.setRTS(true);
        await sleep(120);
        await transport.setRTS(false);
      } catch {
        /* Elyssa restarted and left the port: the reset worked */
      }
      setPct(100);
      setPhase('done');
      // a live code box (LiveCode) for this sketch connects by itself
      window.dispatchEvent(new CustomEvent('elyssa-flash-done', { detail: sketch }));
      track('flash_project', { sketch });
    } catch (e) {
      fail(e);
    } finally {
      try {
        await transport?.disconnect();
      } catch {
        /* ignore */
      }
      busy.current = false;
    }
  };

  const fail = (e: unknown) => {
    const text = e instanceof Error ? e.message : String(e);
    if (/No port selected|NotFoundError/i.test(text)) {
      setPhase((p) => (p === 'pick' ? 'pick' : 'idle'));
      return;
    }
    setMsg(text);
    setPhase('error');
  };

  if (phase === 'unsupported') {
    return (
      <div className="flash-box">
        <p className="flash-title">{onPhone ? 'Uploading needs a computer' : 'Your browser cannot upload'}</p>
        {onPhone ? (
          <>
            <p className="flash-note">Phones cannot talk to a USB board from a web page (iPhone and Android browsers block it). Read the lesson here, then open this page on a computer in <strong>Chrome</strong> or <strong>Edge</strong> to upload with one click.</p>
            <button type="button" className="button flash-link" onClick={sendLink}>Send this page to my computer <span>→</span></button>
            {linkMsg && <p className="flash-note flash-link-msg">{linkMsg}</p>}
          </>
        ) : (
          <p className="flash-note">Only <strong>Chrome</strong> and <strong>Edge</strong> can talk to a USB board from a web page. Open this page in one of them to upload with one click, or copy the code into Arduino IDE.</p>
        )}
      </div>
    );
  }

  return (
    <div className="flash-box" aria-live="polite">
      <p className="flash-title">Upload {label} to Elyssa <span>· Chrome or Edge</span></p>

      {(phase === 'idle' || phase === 'error') && (
        <>
          <button type="button" className="button button-acid flash-go" onClick={reboot}>Upload to Elyssa <span>↑</span></button>
          {phase === 'error' && (
            <p className="flash-error">
              It did not work: {msg}
              <br />Click Upload again. Still stuck? Unplug Elyssa, plug it back in and try once more. Last resort: hold <strong>BOOT</strong>, press and release <strong>RESET</strong>, release <strong>BOOT</strong>, then click Upload and choose <strong>USB JTAG/serial debug unit</strong>.
            </p>
          )}
        </>
      )}

      {phase === 'reboot' && <p className="flash-note">Asking Elyssa to get ready…</p>}

      {phase === 'pick' && (
        <>
          <p className="flash-note">Elyssa is ready. One more click (only the first time): choose it again, now it is called <strong>USB JTAG/serial debug unit</strong>.</p>
          <button type="button" className="button button-acid flash-go" onClick={pickAndFlash}>Choose the port and upload <span>↑</span></button>
          <p className="flash-small">Not in the list? Unplug Elyssa, plug it back in, and click Upload again.</p>
        </>
      )}

      {(phase === 'connect' || phase === 'flash') && (
        <div className="flash-progress">
          <div className="flash-bar"><span style={{ width: `${pct}%` }} /></div>
          <p className="flash-note">{phase === 'connect' ? 'Connecting to Elyssa…' : `Uploading… ${pct}%`} Keep the cable plugged in.</p>
        </div>
      )}

      {phase === 'done' && (
        <>
          <p className="flash-ok">Done! Look at Elyssa: {label} is running.</p>
          <button type="button" className="text-link flash-again" onClick={() => setPhase('idle')}>Upload again</button>
        </>
      )}
    </div>
  );
}
