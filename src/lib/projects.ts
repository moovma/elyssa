import fs from 'node:fs';
import path from 'node:path';

/**
 * Elyssa projects (/projects/<slug>): short lessons that teach the built-in Moovma functions of the Elyssa board
 * package (hello_elyssa, RGB LED, IMU, ...). One entry = one page.
 * Facts come only from the Elyssa repo (pins_arduino.h, variant.cpp, README): never invent behaviour or numbers.
 *
 * HIDDEN FOR NOW (owner decision, 14 Dec 2026): not linked from the site, not in the sitemap, and `noindex`
 * (meta + X-Robots-Tag header), so only people with the URL can see them.
 * To launch: set PROJECTS_PUBLIC to true, remove the header block in next.config.mjs, add the pages to the
 * sitemap and public/llms.txt, and link them from the site.
 */
export { PROJECTS_PUBLIC } from './projects-flag';

export interface ElyssaFn {
  /** How it is written in code, e.g. setLedColor(color) */
  sig: string;
  what: string;
}

export interface Project {
  slug: string;
  /** Lesson number, shown as "Project 01". */
  n: number;
  title: string;
  /** Word shown in italic + acid at the end of the title. */
  em: string;
  tag: string;
  level: string;
  minutes: number;
  summary: string;
  /** One or two sentences a 12-year-old understands. Shown first, also used by AI assistants. */
  simple: string;
  need: string[];
  steps: { title: string; text: string }[];
  /** The Moovma functions and names this project uses. */
  functions: ElyssaFn[];
  /** One or more sketches: firmware/<sketch>/<sketch>.ino (shown on the page) and public/flash/<sketch>/ (uploaded
   *  from the browser, built by npm run firmware). */
  code: { label: string; intro: string; sketch: string }[];
  /** What the code does, line by line, in plain words. */
  codeSteps: { title: string; text: string }[];
  tryThis: string[];
  faq: { q: string; a: string }[];
  /** YouTube video for this project. Leave out until the video exists. */
  youtube?: { id: string; title: string; uploadDate: string; seconds: number };
  /** Picture in public/ shown in the hero. */
  image: { src: string; width: number; height: number; alt: string };
  repo: string;
}

const REPO = 'https://github.com/moovma/Elyssa-dev-board';

export const PROJECTS: Project[] = [
  {
    slug: 'ambouba',
    n: 1,
    title: 'AMBOUBA: blink the red',
    em: 'LED',
    tag: 'RGB LED · First project',
    level: 'Beginner',
    minutes: 10,
    summary:
      "Elyssa has a tiny light with three colours. The red one is called AMBOUBA. Let's make it blink!",
    simple:
      'Elyssa has a small light with three colours inside: red, green and blue. The red one has its own name: AMBOUBA. In this project you tell it to switch on, wait, switch off, wait, again and again. That is called blinking, and it is the "hello world" of electronics.',
    need: [
      'An Elyssa board',
      'A USB-C cable that carries data (some cables only charge)',
      'Chrome or Edge on a computer, to upload from this page in one click',
      'Or Arduino IDE 2 with the Elyssa board package 1.1.4 or newer (see the quick start), to change the code',
    ],
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Watch it blink', text: 'The red LED goes on, off, on, off… That is AMBOUBA!' },
    ],
    functions: [
      { sig: 'hello_elyssa()', what: 'Starts the Serial Monitor at 115200 baud, waits up to 3 seconds for it to open, then prints the Elyssa welcome banner. Returns false if no monitor is open, and your sketch simply carries on.' },
      { sig: 'AMBOUBA', what: 'The red LED (GPIO 39), by its Elyssa name. Same pin as LED_RED. The LED is active high: HIGH = on, LOW = off.' },
      { sig: 'LED_GREEN · LED_BLUE', what: 'The other two colours: green on GPIO 38 (also LED_BUILTIN), blue on GPIO 33.' },
      { sig: 'setLedColor(color)', what: 'Switches the RGB LED to a named colour in one line: ELYSSA_OFF, ELYSSA_RED, ELYSSA_GREEN, ELYSSA_YELLOW, ELYSSA_BLUE, ELYSSA_MAGENTA, ELYSSA_CYAN or ELYSSA_WHITE.' },
      { sig: 'setLedRGB(r, g, b)', what: 'Mixes any colour, 0 to 255 per channel. You will use it in the next project.' },
    ],
    code: [
      {
        label: 'Way 1: pin by pin',
        intro: "The classic Arduino way, with Elyssa's name for the red LED.",
        sketch: 'ambouba',
      },
      {
        label: 'Way 2: the Moovma shortcut',
        intro: 'Same blink with setLedColor(), built into the Elyssa board package. No pinMode() needed.',
        sketch: 'ambouba-shortcut',
      },
    ],
    codeSteps: [
      { title: 'setup() runs once', text: 'When Elyssa starts, setup() runs one time. Here it says hello in the Serial Monitor and makes the AMBOUBA pin an output.' },
      { title: 'loop() runs forever', text: 'After setup(), loop() runs again and again, as fast as it can, until you unplug the board.' },
      { title: 'HIGH and LOW', text: 'digitalWrite(AMBOUBA, HIGH) sends 3.3 V to the LED: it lights up. LOW sends 0 V: it goes dark.' },
      { title: 'delay(500)', text: 'Elyssa waits 500 milliseconds, half a second. Without the waits the LED would blink too fast to see.' },
    ],
    tryThis: [
      'Blink faster: change both delay(500) to delay(100).',
      'Go green: in Way 1, replace AMBOUBA with LED_GREEN.',
      'Change colour: in Way 2, replace ELYSSA_RED with ELYSSA_BLUE or ELYSSA_MAGENTA.',
      'Heartbeat: two quick blinks (100 ms), then a long pause (800 ms).',
    ],
    faq: [
      { q: 'What is AMBOUBA?', a: "Elyssa's own name for the red LED of its RGB LED, on GPIO 39. In code AMBOUBA is the same pin as LED_RED." },
      { q: 'My board blinks green, not red. Why?', a: 'You have an older Elyssa board package, where AMBOUBA was the green LED. Update it in Arduino IDE: Tools > Board > Boards Manager, search Moovma, install the latest version.' },
      { q: 'Do I need to install a library?', a: 'No. hello_elyssa(), AMBOUBA and setLedColor() are built into the Elyssa board package. No #include is needed.' },
      { q: 'Why is the red LED on while I upload?', a: 'Normal. The red LED shares GPIO 39 with the chip\'s JTAG clock, which is pulled up while the board is in upload mode. It turns off as soon as your sketch starts.' },
      { q: 'Does the standard Arduino Blink example work?', a: 'Yes, but it blinks green: LED_BUILTIN is the green LED (GPIO 38). Use AMBOUBA or LED_RED for red.' },
      { q: 'Can I mix Way 1 and Way 2 in the same sketch?', a: 'Yes. setLedColor() sets the pins up itself, so you can switch freely between setLedColor(), setLedRGB() and digitalWrite().' },
      { q: 'Nothing blinks. What should I check?', a: 'Check that Elyssa is chosen under Tools > Board, that the right port is picked, and that your USB-C cable carries data, not only charging.' },
      { q: 'Why is there a 3-second pause at start?', a: 'hello_elyssa() waits up to 3 seconds for the Serial Monitor so you do not miss the banner. Open the monitor, or remove the line if you do not need it.' },
    ],
    // Temporary: Moovma's only long video for now. Replace with the AMBOUBA video when it exists.
    youtube: { id: 'PC6VimrjFi0', title: 'Designing a wireless switch with the ESP32-C3 using KiCad', uploadDate: '2026-08-11T18:52:31-07:00', seconds: 902 },
    image: { src: '/product_images/_opt/front_elyssa_nobackground.webp', width: 1400, height: 1867, alt: 'Elyssa board, front' },
    repo: REPO,
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Source of a project sketch, read when the page is built. */
export function sketchSource(sketch: string): string {
  return fs.readFileSync(path.join(process.cwd(), 'firmware', sketch, `${sketch}.ino`), 'utf8').replace(/\r\n/g, '\n');
}

/** True when the browser uploader has files for this sketch. */
export function hasFlash(sketch: string): boolean {
  return fs.existsSync(path.join(process.cwd(), 'public', 'flash', sketch, 'manifest.json'));
}
