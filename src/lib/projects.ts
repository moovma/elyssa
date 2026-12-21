import fs from 'node:fs';
import path from 'node:path';

/**
 * Elyssa projects (/elyssa/projects/<slug>): short lessons that teach the built-in Moovma functions of the Elyssa board
 * package (hello_elyssa, RGB LED, IMU, ...). One entry = one page.
 * Facts come only from the Elyssa repo (pins_arduino.h, variant.cpp, README): never invent behaviour or numbers.
 *
 * LIVE since 15 Dec 2026 (PROJECTS_PUBLIC). Every page follows the AMBOUBA layout. When you add a project, also add
 * its page to src/app/sitemap.ts and public/llms.txt, and its slug to usedIn in src/lib/elyssa-api.ts.
 */
export { PROJECTS_PUBLIC } from './projects-flag';

export interface ElyssaFn {
  /** How it is written in code, e.g. setLedColor(color) */
  sig: string;
  what: string;
}

export interface LiveRules {
  down?: number[];
  up?: number[];
  press?: number[];
  /** Show the last number the sketch prints, with this label (e.g. "now"). */
  printed?: string;
  /** Sketches with a global `int mode` (the hidden link reports it): modes[n] = lines of mode n, lit while BOOT is up. */
  modes?: number[][];
  /** Lines lit for a moment when the mode changes (the "next mode" code). */
  change?: number[];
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
  code: {
    label: string;
    intro: string;
    sketch: string;
    /** Name in the Upload box, e.g. "AMBOUBA". Default: this version. */
    flashLabel?: string;
    /** Live code (projects with an input only): line numbers of the sketch to light up while BOOT is held (down),
     *  released (up), or for a moment at each press (press). Needs firmware/<sketch>/elyssa_link.cpp (hidden). */
    live?: LiveRules;
  }[];
  /** Line under "Pick the code", e.g. "Two versions, same blink." */
  codeIntro: string;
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

const NEED = [
  'An Elyssa board',
  'A USB-C cable that carries data (some cables only charge)',
  'Chrome or Edge on a computer, to upload from this page in one click',
  'Or Arduino IDE 2 with the Elyssa board package 1.1.4 or newer (see the quick start), to change the code',
];

// Temporary (owner decision, 18 Dec 2026): every project shows Moovma's long YouTube video until each project has
// its own. Replace TEMP_VIDEO per project when the videos exist.
const TEMP_VIDEO = { id: 'PC6VimrjFi0', title: 'Designing a wireless switch with the ESP32-C3 using KiCad', uploadDate: '2026-08-11T18:52:31-07:00', seconds: 902 };

const IMAGE = { src: '/product_images/_opt/front_elyssa_nobackground.webp', width: 1400, height: 1867, alt: 'Elyssa board, front' };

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
      { sig: 'setLedRGB(r, g, b)', what: 'Mixes any colour, 0 to 255 per channel. You will use it in project 04.' },
    ],
    code: [
      {
        label: 'Way 1: pin by pin',
        intro: "The classic Arduino way, with Elyssa's name for the red LED.",
        sketch: 'ambouba',
        flashLabel: 'AMBOUBA',
      },
      {
        label: 'Way 2: the Moovma shortcut',
        intro: 'Same blink with setLedColor(), built into the Elyssa board package. No pinMode() needed.',
        sketch: 'ambouba-shortcut',
      },
    ],
    codeIntro: 'Two versions, same blink. Comments in English and Tunisian.',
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
    youtube: TEMP_VIDEO,
    image: { src: '/product_images/_opt/front_elyssa_nobackground.webp', width: 1400, height: 1867, alt: 'Elyssa board, front' },
    repo: REPO,
  },
  {
    slug: 'three-lights',
    n: 2,
    title: 'Three lights: red, green and',
    em: 'blue',
    tag: 'RGB LED · Pin names',
    level: 'Beginner',
    minutes: 10,
    summary: "Elyssa's light has three colours inside. Let's switch them on one by one: red, green, blue.",
    simple:
      'The small light on Elyssa is really three tiny lights in one: red, green and blue. Each one has its own name in code: LED_RED, LED_GREEN and LED_BLUE. In this project you light them one after the other, and you meet LED_BUILTIN, the name every Arduino board uses for its own light.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Watch the colours', text: 'Red, then green, then blue, again and again. With Way 2, the green LED blinks once per second.' },
    ],
    functions: [
      { sig: 'LED_RED', what: 'The red LED, GPIO 39. Same pin as AMBOUBA.' },
      { sig: 'LED_GREEN', what: 'The green LED, GPIO 38.' },
      { sig: 'LED_BLUE', what: 'The blue LED, GPIO 33.' },
      { sig: 'LED_BUILTIN', what: 'The name every Arduino board uses for its own LED. On Elyssa it is the green LED (GPIO 38), so the Arduino Blink example works. Other names for it: BUILTIN_LED, STATUS_LED, USER_LED, ONBOARD_LED.' },
    ],
    code: [
      { label: 'Way 1: one colour at a time', intro: 'Red, green, blue, each with its own pin name.', sketch: 'three-lights' },
      { label: 'Way 2: the Arduino classic', intro: 'The famous Blink example with LED_BUILTIN. On Elyssa it blinks green.', sketch: 'three-lights-builtin' },
    ],
    codeIntro: 'Two versions: three colours, or the Arduino classic. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Three pins, three outputs', text: 'In setup(), pinMode() makes LED_RED, LED_GREEN and LED_BLUE outputs, so Elyssa can switch each one on and off.' },
      { title: 'One after the other', text: 'loop() lights red, waits half a second, turns it off, then does the same with green and blue.' },
      { title: 'All active HIGH', text: 'On Elyssa all three colours light up with HIGH and go dark with LOW.' },
      { title: 'LED_BUILTIN', text: 'Way 2 uses LED_BUILTIN, the standard Arduino name. Code written for other Arduino boards that blinks LED_BUILTIN runs on Elyssa without changes.' },
    ],
    tryThis: [
      'Make yellow: switch LED_RED and LED_GREEN on at the same time.',
      'Make white: switch all three on together.',
      'Change the order: blue first, then green, then red.',
      'Faster: change delay(500) to delay(150).',
    ],
    faq: [
      { q: 'Are there really three LEDs?', a: 'There are three tiny LEDs (red, green and blue) inside one small package. That is why it is called an RGB LED.' },
      { q: 'Why does the Arduino Blink example blink green?', a: 'On Elyssa, LED_BUILTIN is the green LED (GPIO 38). Use LED_RED or LED_BLUE for the other colours.' },
      { q: 'What is the difference between LED_RED and AMBOUBA?', a: 'None. They are two names for the same pin, GPIO 39. AMBOUBA is the Elyssa name, LED_RED is the plain one.' },
      { q: 'Do I need a library?', a: 'No. All these names come with the Elyssa board package. No #include is needed.' },
      { q: 'Nothing lights up. What should I check?', a: 'Check that Elyssa is chosen under Tools > Board, that the right port is picked, and that your USB-C cable carries data, not only charging.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'rainbow',
    n: 3,
    title: 'Rainbow: 8 colours, one',
    em: 'line each',
    tag: 'RGB LED · setLedColor',
    level: 'Beginner',
    minutes: 10,
    summary: 'Show all 8 Elyssa colours with setLedColor(), one line per colour. Then build a traffic light.',
    simple:
      'Mixing the three lights by hand takes many lines. Moovma built a shortcut into Elyssa: setLedColor(). You give it a colour name, like ELYSSA_YELLOW, and it switches the right lights on for you, in one line.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Watch the rainbow', text: 'Red, yellow, green, cyan, blue, magenta, white, off… With Way 2: red, green, yellow, like a traffic light.' },
    ],
    functions: [
      { sig: 'setLedColor(color)', what: 'Switches the RGB LED to a named colour in one line. It sets the pins up itself, so no pinMode() is needed.' },
      { sig: 'ELYSSA_RED · ELYSSA_GREEN · ELYSSA_BLUE', what: 'One colour on.' },
      { sig: 'ELYSSA_YELLOW · ELYSSA_MAGENTA · ELYSSA_CYAN', what: 'Two colours mixed: yellow = red + green, magenta = red + blue, cyan = green + blue.' },
      { sig: 'ELYSSA_WHITE · ELYSSA_OFF', what: 'All three on, or all three off.' },
    ],
    code: [
      { label: 'Way 1: the full rainbow', intro: 'All 8 colours, one setLedColor() line each.', sketch: 'rainbow' },
      { label: 'Way 2: traffic light', intro: 'Red, green, yellow with real traffic-light timings.', sketch: 'rainbow-traffic' },
    ],
    codeIntro: 'Two versions: the full rainbow, or a traffic light. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'No pinMode()', text: 'setLedColor() prepares the three LED pins itself, so setup() only says hello.' },
      { title: 'One line, one colour', text: 'setLedColor(ELYSSA_YELLOW) switches red and green on and blue off, all in one line.' },
      { title: 'Colour names', text: 'The 8 names (ELYSSA_OFF to ELYSSA_WHITE) are built into the board package. Typing a name is easier to read than three numbers.' },
      { title: 'delay() sets the rhythm', text: 'Each colour stays on until the next setLedColor(). The delay() between them decides how long.' },
    ],
    tryThis: [
      'Slow rainbow: change every delay(400) to delay(1000).',
      'Police light: alternate ELYSSA_RED and ELYSSA_BLUE every 200 ms.',
      'Your favourite three: keep only the colours you like.',
      'Traffic light for pedestrians: add ELYSSA_OFF blinks before red.',
    ],
    faq: [
      { q: 'Why only 8 colours?', a: 'setLedColor() switches each of the three lights fully on or fully off. Three lights, on or off, give 8 combinations. For any other colour, use setLedRGB() in project 04.' },
      { q: 'Can I mix setLedColor() with digitalWrite()?', a: 'Yes. setLedColor() sets the pins up every time, so you can switch freely between setLedColor(), setLedRGB() and digitalWrite().' },
      { q: 'Why does white look a bit blue or pink?', a: 'The three tiny LEDs are not equally bright to your eyes, so the mix is never a perfect white. That is normal for RGB LEDs.' },
      { q: 'Do I need a library?', a: 'No. setLedColor() and the ELYSSA_ colour names come with the Elyssa board package.' },
      { q: 'Nothing lights up. What should I check?', a: 'Check that Elyssa is chosen under Tools > Board, that the right port is picked, and that your USB-C cable carries data, not only charging.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'any-colour',
    n: 4,
    title: 'Any colour: mix your',
    em: 'own',
    tag: 'RGB LED · setLedRGB',
    level: 'Beginner',
    minutes: 15,
    summary: 'Fade the LED in and out like breathing, then mix orange, pink and purple with setLedRGB().',
    simple:
      'With setLedRGB() you choose how bright each colour is, from 0 (off) to 255 (full). Lots of red and a little green makes orange. Changing the brightness little by little makes the light breathe.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Watch it breathe', text: 'The red light slowly gets brighter, then dimmer. With Way 2: orange, pink, purple, sky blue, dim white.' },
    ],
    functions: [
      { sig: 'setLedRGB(r, g, b)', what: 'Sets the brightness of red, green and blue, each from 0 (off) to 255 (full), using PWM. Any colour you can mix.' },
    ],
    code: [
      { label: 'Way 1: breathing light', intro: 'Red goes from 0 to 255 and back, step by step.', sketch: 'any-colour' },
      { label: 'Way 2: mix colours', intro: 'Five colours that setLedColor() cannot make.', sketch: 'any-colour-mix' },
    ],
    codeIntro: 'Two versions: a breathing light, or your own colours. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Three numbers', text: 'setLedRGB(255, 80, 0) means red at full, green a little, blue off: orange.' },
      { title: 'PWM', text: 'Elyssa switches each LED on and off very fast. The longer it stays on, the brighter it looks. Your eyes see a smooth brightness, not the flicker.' },
      { title: 'The for loop', text: 'for (int b = 0; b <= 255; b++) counts b from 0 to 255. Each time, setLedRGB(b, 0, 0) makes red a little brighter.' },
      { title: 'Counting back', text: 'The second loop counts from 255 down to 0, so the light fades out. Then loop() starts again.' },
    ],
    tryThis: [
      'Breathe in blue: change setLedRGB(b, 0, 0) to setLedRGB(0, 0, b).',
      'Slower breath: change delay(4) to delay(10).',
      'Find your colour: try numbers in setLedRGB() until you like it.',
      'Sunset: fade from orange (255, 80, 0) to red (255, 0, 0).',
    ],
    faq: [
      { q: 'What does 0 to 255 mean?', a: '0 = off, 255 = full brightness, for each colour. 128 is about half.' },
      { q: 'Why does my orange look different from a screen?', a: 'An RGB LED and a screen do not mix colours the same way. Adjust the numbers until it looks right to you.' },
      { q: 'Can I go back to setLedColor() after setLedRGB()?', a: 'Yes. setLedColor() releases the PWM and sets the pins up again, so you can switch freely.' },
      { q: 'Why does the fade look faster at the dark end?', a: 'Your eyes notice small changes in dim light much more than in bright light. That is normal.' },
      { q: 'Do I need a library?', a: 'No. setLedRGB() comes with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'press-me',
    n: 5,
    title: 'Press me: the BOOT',
    em: 'button',
    tag: 'Button · BOOT_BUTTON',
    level: 'Beginner',
    minutes: 15,
    summary: 'Use the BOOT button on Elyssa as your own button: hold it to light the LED, or press to change colour.',
    simple:
      'Elyssa has a small button marked BOOT. After your sketch starts, it is yours to use. In code it is called BOOT_BUTTON. When you press it, it reads LOW. Your sketch checks it again and again and lights the LED when it is pressed.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Press BOOT', text: 'Hold the BOOT button: the LED turns green. With Way 2, each press shows the next colour.' },
    ],
    functions: [
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, GPIO 0. Reads LOW when pressed, HIGH when released. Older name: BUTTON_BUILTIN.' },
      { sig: 'setLedColor(color)', what: 'Shows the result: one named colour in one line (from project 03).' },
    ],
    code: [
      { label: 'Way 1: hold to light', intro: 'Green while you hold BOOT, off when you let go.', sketch: 'press-me', live: { down: [11, 12], up: [13, 14] } },
      { label: 'Way 2: next colour', intro: 'Each press moves to the next of the 8 colours.', sketch: 'press-me-next', live: { press: [17, 18, 19, 20, 21, 22], down: [23], printed: 'now' } },
    ],
    codeIntro: 'Two versions: hold to light, or press to change colour. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'An input', text: 'pinMode(BOOT_BUTTON, INPUT_PULLUP) makes the button pin an input that reads HIGH when nobody presses it.' },
      { title: 'Pressed = LOW', text: 'Pressing BOOT connects the pin to ground, so digitalRead(BOOT_BUTTON) gives LOW.' },
      { title: 'if / else', text: 'if the button reads LOW, show green, else switch off. loop() checks it thousands of times per second.' },
      { title: 'One press, one step', text: 'In Way 2, the while line waits until you let go, and the short delays ignore the tiny bounces of the button. So one press moves only one colour.' },
    ],
    tryThis: [
      'Your colour: replace ELYSSA_GREEN with ELYSSA_MAGENTA.',
      'Inverted: light the LED when the button is NOT pressed.',
      'Count presses: print a counter with Serial.println() and open the Serial Monitor.',
      'Only three colours: in Way 2, keep red, yellow and green and change 7 to 2.',
    ],
    faq: [
      { q: 'Is it safe to use the BOOT button in my sketch?', a: 'Yes, once your sketch is running. BOOT only has a special job at start-up: if you hold it while the board powers on or resets, Elyssa enters upload mode and your sketch does not start.' },
      { q: 'My sketch does not start. Why?', a: 'You were probably holding BOOT when you plugged in or reset Elyssa. Let go and press RESET (or unplug and plug in again).' },
      { q: 'Why does one press jump two colours?', a: 'Buttons bounce: the contact opens and closes a few times in a few milliseconds. Way 2 waits for you to let go and ignores bounces with short delays. If it still happens, make the delays a bit longer.' },
      { q: 'Why INPUT_PULLUP?', a: 'It keeps the pin HIGH when the button is not pressed, so the reading is always clear: HIGH = released, LOW = pressed.' },
      { q: 'Do I need a library?', a: 'No. BOOT_BUTTON and setLedColor() come with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'light-quest',
    n: 11,
    title: 'Light quest: all five in',
    em: 'one',
    tag: 'Light & button · Interactive recap',
    level: 'Intermediate',
    minutes: 20,
    summary: 'One sketch with five modes, one for each project from 01 to 05. The BOOT button moves from one to the next.',
    simple:
      'This project puts everything from projects 01 to 05 together. The BOOT button switches between five modes: AMBOUBA, three lights, rainbow, breathing and your own colour. To make the button work even while the light is waiting, you meet a new trick: a wait() that keeps checking the button.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Press BOOT', text: 'Mode 1 blinks AMBOUBA. Each press of BOOT moves to the next mode: three lights, rainbow, breathing, orange.' },
    ],
    functions: [
      { sig: 'AMBOUBA · LED_RED · LED_GREEN · LED_BLUE', what: 'The three LED pins by name (projects 01 and 02).' },
      { sig: 'setLedColor(color)', what: 'One of the 8 ELYSSA_ colours in one line (project 03). Here it also switches the LED off between modes.' },
      { sig: 'setLedRGB(r, g, b)', what: 'Any brightness from 0 to 255 per colour (project 04). Used for breathing and for the orange of mode 5.' },
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, LOW when pressed (project 05). Here it moves to the next mode.' },
    ],
    code: [{ label: 'Light quest', intro: 'Five modes in one sketch. BOOT moves to the next one.', sketch: 'light-quest', flashLabel: 'Light quest', live: { down: [11, 12, 13], change: [24, 25, 26, 27, 28, 29], modes: [[44, 45, 46, 47, 48], [50, 51, 52, 53, 54, 55, 56], [58, 59, 60, 61, 62, 63, 64], [66, 67, 68], [70, 71, 72]] } }],
    codeIntro: 'One sketch, five modes. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'One variable picks the mode', text: 'mode goes from 0 to 4. loop() checks it with if / else if and runs the matching part, from project 01 to 05.' },
      { title: 'pressed(): one press, one step', text: 'The same code as project 05: it waits until you let go of BOOT and ignores the bounce.' },
      { title: 'wait() instead of delay()', text: 'wait() waits like delay(), but checks BOOT every 10 ms. If you press it, it moves to the next mode and returns true, so loop() starts the new mode at once.' },
      { title: 'Back to the start with %', text: '(mode + 1) % MODES counts 0, 1, 2, 3, 4, then back to 0. The % sign gives the rest of a division.' },
      { title: 'Mode 5: your colour', text: 'setLedRGB(255, 80, 0) mixes orange. Change the three numbers to make it your own colour.' },
    ],
    tryThis: [
      'Add a sixth mode: traffic light from project 03. Change MODES to 6 and add an else if (mode == 4).',
      'Make the breathing slower: change wait(20) to wait(40).',
      'Start in rainbow: set int mode = 2; at the top.',
      'Your colour: change setLedRGB(255, 80, 0) in mode 5, for example to setLedRGB(255, 0, 80).',
    ],
    faq: [
      { q: 'Why does BOOT feel slow in some modes?', a: 'It should not: wait() checks the button every 10 ms. If a mode uses delay() instead of wait(), the button is only checked after the delay ends.' },
      { q: 'How do I know which mode I am in?', a: 'Open the Serial Monitor at 115200 baud: Elyssa prints Mode 1 to Mode 5 each time you press BOOT.' },
      { q: 'Why does the LED go off when I change mode?', a: 'wait() calls setLedColor(ELYSSA_OFF) at each change, so the new mode starts from a dark LED and no colour is left over.' },
      { q: 'Do I need a library?', a: 'No. Everything used here comes with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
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
