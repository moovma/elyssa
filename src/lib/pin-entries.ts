import { HEADER_PINS, PIN_CAPS, PIN_SAFETY, type PinSafety } from './elyssa-docs';

/** One entry per pin (header J12 + on-board pins), shared by the pin finder and the board explorer. */
export const SAFETY_LABEL = { safe: 'Safe', caution: 'Caution', reserved: 'Reserved' } as const;

/** GPIO numbers listed in a PIN_SAFETY row, e.g. "1 – 6" or "34 / 35 / 36 / 37". */
export function gpiosOf(row: PinSafety): number[] {
  const range = row.gpio.match(/^(\d+)\s*–\s*(\d+)$/);
  if (range) {
    const out: number[] = [];
    for (let g = +range[1]; g <= +range[2]; g++) out.push(g);
    return out;
  }
  return row.gpio.split('/').map((s) => parseInt(s, 10)).filter((n) => !Number.isNaN(n));
}

export interface PinEntry {
  key: string;
  name: string;
  /** "Pin 4 of 22 on the header" or "Not on the header". */
  where: string;
  gpio?: number;
  safety?: PinSafety;
  detail: string;
  adc?: string;
  touch?: string;
  sketch?: string;
  aliases: string[];
}

/** Silkscreen label -> constant name in pins_arduino.h, where they differ. */
const SKETCH_NAME: Record<string, string> = { Tx: 'TX', Rx: 'RX', CS: 'SS', CLK: 'SCK' };

/** One entry per header pin, plus the on-board pins that are not on the header. */
export function buildPinEntries(): PinEntry[] {
  const entries: PinEntry[] = HEADER_PINS.map((p) => {
    const safety = p.gpio !== undefined ? PIN_SAFETY.find((r) => gpiosOf(r).includes(p.gpio as number)) : undefined;
    const cap = PIN_CAPS.find((c) => c.gpio === p.gpio);
    const aliases = [p.label, ...(p.gpio !== undefined ? [`gpio${p.gpio}`, String(p.gpio)] : [])];
    p.detail.split(/[·\s()]+/).forEach((word) => {
      if (/^[A-Z]\d+$/.test(word) || /^[A-Z][A-Z0-9_]{2,}$/.test(word)) aliases.push(word); // A0, T0, UART, SPI, I2C, BAT_SENSE …
    });
    // This pin's own names in a sketch (the safety table lists them per group, e.g. "IO0…IO5")
    const own = SKETCH_NAME[p.label] ?? p.label;
    const sketch = p.gpio === undefined ? undefined : [own, ...aliases.filter((a) => /^[AT]\d+$/.test(a))].join(' · ');
    if (p.label === '+3.3') aliases.push('3.3', '3v3', '3.3v');
    if (p.label === 'Gnd') aliases.push('ground');
    return {
      key: `h${p.n}`,
      name: p.label,
      where: `Pin ${p.n} of ${HEADER_PINS.length} on the header`,
      gpio: p.gpio,
      safety,
      detail: p.detail,
      adc: cap?.adc,
      touch: cap?.touch,
      sketch,
      aliases,
    };
  });
  // On-board pins that are not on the header
  PIN_SAFETY.filter((r) => r.safety === 'reserved').forEach((r, i) => {
    const words = r.sketch.split(/[·/]/).map((s) => s.replace(/\(.*?\)/g, '').trim()).filter(Boolean);
    entries.push({
      key: `r${i}`,
      name: r.pin,
      where: 'On the board, not on the header',
      safety: r,
      detail: '',
      sketch: r.sketch,
      aliases: [r.pin, ...r.pin.split(/[/(),]/), ...words, ...gpiosOf(r).map((g) => `gpio${g}`)],
    });
  });
  return entries;
}

