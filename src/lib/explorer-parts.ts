import { HEADER_PINS, type HeaderPin, type PinKind } from './elyssa-docs';

/**
 * Parts of Elyssa for the Explorer (tap a part on the 3D render, see what it does and its built-in names).
 * Touch areas sit on the cut-outs of the studio render (elyssa_images/elyssa-front-cut.webp, elyssa-back-cut.webp).
 */

export interface Part {
  id: string;
  side: 'front' | 'back';
  /** touch area: centre and size, % of its side's cut-out */
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  /** plain words first */
  plain: string;
  /** technical detail second */
  tech: string;
  /** ids of ELYSSA_API groups to list (src/lib/elyssa-api.ts) */
  api?: string[];
  /** extra names when no API group fits */
  names?: string[];
  example?: string;
  project?: { href: string; label: string };
  docs?: { href: string; label: string };
}

// Boxes (centre x, centre y, width, height) in pixels of each cut-out, measured on a grid:
// (old cut-out grid: 450 × 936 front, 447 × 933 back; the Blender renders, 900 px wide, use the same proportions)
const box = (w: number, h: number) => (x: number, y: number, bw: number, bh: number) => ({
  x: (x / w) * 100,
  y: (y / h) * 100,
  w: (bw / w) * 100,
  h: (bh / h) * 100,
});
const F = box(450, 936);
const B = box(447, 933);

export const PARTS: Part[] = [
  {
    id: 'rgb', side: 'front', ...F(426, 493, 40, 46),
    name: 'RGB LED',
    plain: 'A tiny light with three colours inside: red, green and blue. Mix them to make any colour.',
    tech: 'Red GPIO 39 (AMBOUBA), green GPIO 38 (LED_BUILTIN), blue GPIO 33. Active high.',
    api: ['rgb'],
    example: 'setLedColor(ELYSSA_RED);   // red\nsetLedRGB(255, 120, 0);    // orange',
    project: { href: '/elyssa/projects/ambouba', label: 'Project 01: blink AMBOUBA' },
  },
  {
    id: 'imu', side: 'front', ...F(271, 466, 46, 40),
    name: 'Motion sensor',
    plain: 'Feels every move: tilt, shake, tap, fall, even your steps. The x and y arrows are printed next to it.',
    tech: 'LSM6DS3TR-C, 6-axis (accelerometer + gyroscope) + temperature, on its own I2C bus.',
    api: ['imu', 'imu-angles', 'imu-events', 'imu-steps', 'imu-settings'],
    example: 'elyssa_imu_begin();\nfloat tilt = elyssa_imu_pitch();',
  },
  {
    id: 'mcu', side: 'front', ...F(225, 225, 100, 100),
    name: 'The brain',
    plain: 'Runs your code. Fast, with Wi-Fi and Bluetooth built in.',
    tech: 'ESP32-S3, 2 cores, 240 MHz · 8 MB flash · 512 KB RAM.',
    names: ['setup()', 'loop()'],
  },
  {
    id: 'antenna', side: 'front', ...F(280, 47, 190, 70),
    name: 'Wi-Fi + Bluetooth antenna',
    plain: 'Talks to your Wi-Fi and your phone. No extra module needed.',
    tech: 'On-board antenna · Wi-Fi 2.4 GHz + BLE 5.',
  },
  {
    id: 'usb', side: 'front', ...F(52, 470, 104, 122),
    name: 'USB-C',
    plain: 'One cable for power, uploading your code and talking to the Serial Monitor.',
    tech: '5 V input. Use a cable that carries data.',
    api: ['start'],
    example: 'hello_elyssa();   // says hello in the Serial Monitor',
  },
  {
    id: 'boot', side: 'front', ...F(72, 603, 58, 42),
    name: 'BOOT button',
    plain: 'A button you can use in your code. Held while you press RESET, it puts Elyssa in upload mode.',
    tech: 'GPIO 0. Reads LOW when pressed.',
    names: ['BOOT_BUTTON'],
    example: 'if (digitalRead(BOOT_BUTTON) == LOW) {\n  setLedColor(ELYSSA_GREEN);\n}',
  },
  {
    id: 'rst', side: 'front', ...F(71, 340, 58, 42),
    name: 'RESET button',
    plain: 'Restarts Elyssa: your code starts again from setup().',
    tech: 'Resets the ESP32-S3.',
  },
  {
    id: 'leds', side: 'front', ...F(45, 218, 48, 156),
    name: 'Status lights',
    plain: 'Four small lights printed pwr, Tx, Rx and Chrg: power, serial data and battery charging.',
    tech: 'Printed next to each light on the board.',
  },
  {
    id: 'charger', side: 'front', ...F(257, 655, 58, 46),
    name: 'Battery charger',
    plain: 'Charges a battery from the USB cable, so Elyssa can run without wires.',
    tech: 'BQ24092, about 540 mA, for one 3.7 V Li-Ion or Li-Po cell.',
    names: ['BAT_SENSE'],
    example: '// needs solder jumper JP3 bridged\nint mv = analogReadMilliVolts(BAT_SENSE) * 2;',
    docs: { href: '/docs#power', label: 'Power rules' },
  },
  {
    id: 'buck', side: 'front', ...F(129, 680, 104, 62),
    name: 'Power (3.3 V)',
    plain: 'Strong, steady power for Elyssa and your sensors.',
    tech: 'TLV62569 step-down (buck) regulator, up to 2 A on the 3.3 V rail.',
    docs: { href: '/docs#power', label: 'Power rules' },
  },
  {
    id: 'battery', side: 'front', ...F(97, 828, 118, 28),
    name: 'Battery pads',
    plain: 'Solder one battery cell here: + and − are printed on the board.',
    tech: 'One 3.7 V Li-Ion or Li-Po cell. Never two cells.',
    docs: { href: '/docs#power', label: 'Power rules' },
  },
  {
    id: 'qwiic', side: 'front', ...F(248, 891, 116, 82),
    name: 'Qwiic connector',
    plain: 'Click in sensors and screens with one cable. No soldering.',
    tech: 'I2C on SDA (GPIO 8) and SCL (GPIO 9), 4.7 kΩ pull-ups on board. Shared with the header.',
    names: ['SDA', 'SCL'],
    example: 'Wire.begin(SDA, SCL);',
  },
  {
    id: 'pins', side: 'front', ...F(429, 493, 26, 800),
    name: 'Pins',
    plain: 'Connect your own LEDs, buttons, motors and sensors here. Tap any pin on the board to see what it does.',
    tech: 'IO0–IO6, PWM1–3, SPI, I2C, UART, 3.3 V, Vin and Gnd.',
    api: ['pins'],
    docs: { href: '/docs#pins', label: 'Pin finder + all pins' },
  },
  {
    id: 'sd', side: 'back', ...B(211, 820, 220, 210),
    name: 'microSD card',
    plain: 'Saves your data: measurements, logs, files.',
    tech: 'Socket on its own SPI bus (GPIO 10, 11, 12, 13).',
    names: ['SD_CS', 'SD_SCK', 'SD_MOSI', 'SD_MISO'],
    example: 'SPI.begin(SD_SCK, SD_MISO, SD_MOSI, SD_CS);\nSD.begin(SD_CS);',
  },
  {
    id: 'pins-back', side: 'back', ...B(20, 490, 26, 800),
    name: 'Pins',
    plain: 'The same pins, seen from below.',
    tech: 'IO0–IO6, PWM1–3, SPI, I2C, UART, 3.3 V, Vin and Gnd.',
    api: ['pins'],
    docs: { href: '/docs#pins', label: 'Pin finder + all pins' },
  },
];

/* ---------- Header pins on the board pictures (owner, 19 Dec 2026: tap a pin for its data) ---------- */


/** Pad centres measured on the cut-outs: pitch ~33.9 px, pins 1–11 then a 3-pitch gap (the RGB LED) and pins 12–22. */
const padY = (n: number, top: number, bottom: number, pitch: number) => (n <= 11 ? top - (11 - n) * pitch : bottom - (22 - n) * pitch);

export interface PinSpot {
  pin: HeaderPin;
  side: 'front' | 'back';
  /** touch area over the pad and its printed label, % of the cut-out */
  x: number;
  y: number;
  w: number;
  h: number;
  /** where the pad sits inside the touch area, % of its width */
  pad: number;
}

export const PIN_SPOTS: PinSpot[] = HEADER_PINS.flatMap((pin) => [
  { pin, side: 'front' as const, ...F(407, padY(pin.n, 441, 882, 33.9), 80, 31), pad: 76 },
  { pin, side: 'back' as const, ...B(42, padY(pin.n, 440, 879, 33.8), 80, 31), pad: 23 },
]);

export const KIND_LABEL: Record<PinKind, string> = {
  power: 'Power / ground',
  gpio: 'Analog · touch · digital',
  comm: 'UART · SPI · I2C',
  pwm: 'PWM',
};

/** Plain words first for each pin (facts from elyssa-docs.ts). */
export function pinPlain(p: HeaderPin): string {
  if (p.label === 'Gnd') return 'Ground: the 0 V return for everything you connect.';
  if (p.label === '+3.3') return '3.3 V out for your sensors and modules, from the 2 A regulator.';
  if (p.label === 'Vin') return '5 V, wired straight to the USB-C port. Take 5 V out, or power Elyssa here when USB is unplugged.';
  if (p.kind === 'gpio') return 'A general-purpose pin: read a sensor or a button, light an LED, or sense a touch.';
  if (p.kind === 'pwm') return 'Sends PWM: dim an LED or set the speed of a motor driver.';
  if (p.detail.startsWith('UART')) return 'Serial link (UART) to another board or module. Free for you: the Serial Monitor uses USB.';
  if (p.detail.startsWith('SPI')) return 'Part of the SPI bus: a fast link to screens, sensors and memory chips.';
  return 'Part of the I2C bus, shared with the Qwiic connector. Pull-ups are already on the board.';
}

/** A short sketch for the pin, using the names from pins_arduino.h. */
export function pinExample(p: HeaderPin): string | undefined {
  if (p.kind === 'gpio') return `pinMode(${p.label}, OUTPUT);\ndigitalWrite(${p.label}, HIGH);  // on\nint v = analogRead(A${p.label.slice(2)});`;
  if (p.kind === 'pwm') return `analogWrite(${p.label}, 128);  // half`;
  if (p.label === 'Tx' || p.label === 'Rx') return 'Serial1.begin(115200, SERIAL_8N1, RX, TX);\nSerial1.println("hello");';
  if (['MISO', 'CLK', 'MOSI', 'CS'].includes(p.label)) return 'SPI.begin(SCK, MISO, MOSI, SS);';
  if (p.label === 'SDA' || p.label === 'SCL') return 'Wire.begin(SDA, SCL);';
  return undefined;
}
