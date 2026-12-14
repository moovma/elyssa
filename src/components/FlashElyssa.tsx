'use client';

import React, { useEffect, useRef, useState } from 'react';
import { track } from '../lib/track';

/**
 * "Upload to Elyssa" from the browser (Web Serial + Espressif's esptool-js). Flashes the files built by
 * `npm run firmware` into public/flash/<sketch>/. Works in Chrome / Edge on a computer.
 *
 * Elyssa normally runs in USB-OTG (TinyUSB) mode. To flash, the chip must be in its ROM upload mode, which shows
 * up as a NEW port (USB JTAG/serial, PID 0x1001). So: step 1 asks the running sketch to restart into upload mode,
 * step 2 picks the new port and flashes. Users can also press BOOT + RESET by hand and go straight to step 2.
 */

const ESPRESSIF_VID = 0x303a;
const USB_JTAG_PID = 0x1001;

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

  useEffect(() => {
    if (!('serial' in navigator)) setPhase('unsupported');
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serial = () => (navigator as any).serial;

  /** Step 1: ask the running Elyssa sketch to restart into upload mode (esptool's DTR/RTS reset sequence). */
  const reboot = async () => {
    if (busy.current) return;
    busy.current = true;
    setMsg('');
    try {
      const port: AnyPort = await serial().requestPort({ filters: [{ usbVendorId: ESPRESSIF_VID }] });
      const info = port.getInfo();
      if (info.usbProductId === USB_JTAG_PID) {
        // already in upload mode: flash right away
        busy.current = false;
        await flash(port);
        return;
      }
      setPhase('reboot');
      await port.open({ baudRate: 115200 });
      await port.setSignals({ dataTerminalReady: false, requestToSend: true });
      await sleep(100);
      await port.setSignals({ dataTerminalReady: true, requestToSend: false });
      await sleep(100);
      await port.setSignals({ dataTerminalReady: false, requestToSend: false });
      await sleep(50);
      try {
        await port.close();
      } catch {
        /* the board may already be gone: that is what we want */
      }
      await sleep(1200);
      setPhase('pick');
    } catch (e) {
      fail(e);
    } finally {
      busy.current = false;
    }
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
      transport = new Transport(port, false);
      const loader = new ESPLoader({ transport, baudrate: 921600, romBaudrate: 115200 });
      const chip = await loader.main('default_reset');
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
      await loader.after('hard_reset');
      setPct(100);
      setPhase('done');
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
        <p className="flash-title">Upload from the browser</p>
        <p className="flash-note">Open this page in <strong>Chrome</strong> or <strong>Edge</strong> on a computer to upload with one click. Or copy the code into Arduino IDE.</p>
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
              <br />Try this: hold <strong>BOOT</strong>, press and release <strong>RESET</strong>, release <strong>BOOT</strong>, then click Upload again and choose the port called <strong>USB JTAG/serial debug unit</strong>.
            </p>
          )}
        </>
      )}

      {phase === 'reboot' && <p className="flash-note">Asking Elyssa to get ready…</p>}

      {phase === 'pick' && (
        <>
          <p className="flash-note">Elyssa is ready. Choose it again: now it is called <strong>USB JTAG/serial debug unit</strong>.</p>
          <button type="button" className="button button-acid flash-go" onClick={pickAndFlash}>Choose the port and upload <span>↑</span></button>
          <p className="flash-small">Not in the list? Hold BOOT, press RESET, release BOOT, then click the button.</p>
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
          <p className="flash-small">Nothing happens? Press RESET once on the board.</p>
          <button type="button" className="text-link flash-again" onClick={() => setPhase('idle')}>Upload again</button>
        </>
      )}
    </div>
  );
}
