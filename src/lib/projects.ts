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
  /** Names shown in the Mode chip, e.g. ["Walk", "Show", "Sleep"]. Default: Mode 1, Mode 2... */
  modeNames?: string[];
  /** Inputs other than BOOT (touch, motion): the block is picked from the colour the sketch shows on the LED.
   *  The colour that matches lights its lines, and its chip says what Elyssa feels. Hides the BOOT chip. */
  colors?: { color: LedName; lines: number[]; chip: string }[];
  /** Hint in the live strip. Default: "Press BOOT and watch the code." */
  tip?: string;
}

export type LedName = 'off' | 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white';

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
  /** Hard challenge (no code on the page): what the student can use, short clues, and hints opened one by one. */
  mystery?: { inputs: string[]; clues: string[]; hints: string[] };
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
    slug: 'touch-me',
    n: 6,
    title: 'Touch me: a light you',
    em: 'touch',
    tag: 'Touch · T0 (IO0)',
    level: 'Beginner',
    minutes: 15,
    summary: 'Turn the IO0 pin into a touch button: touch it with your finger and the LED lights green.',
    simple:
      'Some of Elyssa\'s pins can feel your finger, with no button at all. In code, the touch version of IO0 is called T0. touchRead(T0) gives a number, and that number goes up when you touch the pin. The sketch remembers the number at start, then lights the LED when it gets clearly higher.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge). Keep your hands off IO0 while it starts.' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Touch IO0', text: 'Touch the IO0 pin on the header with one finger: the LED turns green. Let go: it turns off.' },
    ],
    functions: [
      { sig: 'T0 … T6', what: 'The touch names of the header pins IO0 to IO6 (GPIO 1 to 7). T8 and T9 are SDA and SCL, T10 is PWM1. There is no T7.' },
      { sig: 'touchRead(T0)', what: 'Arduino\'s touch reading for one pin. On Elyssa the number goes up when a finger touches the pin.' },
      { sig: 'setLedColor(color)', what: 'Shows the result in one line (from project 03).' },
    ],
    code: [{ label: 'Touch light', intro: 'Green while you touch IO0, off when you let go.', sketch: 'touch-me', flashLabel: 'Touch me', live: { colors: [{ color: 'green', lines: [16, 17], chip: 'Touched' }, { color: 'off', lines: [18, 19], chip: 'Not touched' }], printed: 'touch', tip: 'Touch IO0 and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Skip the first reading', text: 'The first touchRead(T0) after start gives a wrong, very big number, because the touch sensor is still waking up. So the sketch reads once, waits 50 ms, and only then measures.' },
      { title: 'Remember the calm number', text: 'In setup(), calm = touchRead(T0) saves the number while nobody touches the pin. Every board and every room gives a different number, so the sketch measures its own.' },
      { title: 'Read again and again', text: 'loop() reads the pin every 50 ms and prints the number, so you can watch it in the Serial Monitor.' },
      { title: '20% higher = touched', text: 'calm / 5 is 20% of the calm number. If the new number is higher than calm + 20%, a finger is on the pin, so the LED turns green; else it turns off.' },
    ],
    tryThis: [
      'Another pin: change T0 to T3 everywhere and touch IO3.',
      'More or less sensitive: change calm / 5 to calm / 10 (more sensitive) or calm / 2 (less).',
      'Your colour: replace ELYSSA_GREEN with ELYSSA_CYAN.',
      'Watch the numbers: open the Serial Plotter at 115200 baud and touch the pin.',
    ],
    faq: [
      { q: 'Which pins can feel touch?', a: 'IO0 to IO6 (T0 to T6), SDA and SCL (T8, T9) and PWM1 (T10). There is no T7. Avoid T8 and T9 for touch when you use I2C: they have 4.7 kΩ pull-ups on the board.' },
      { q: 'It lights up without a touch, or never lights. Why?', a: 'The calm number was measured while something touched the pin, or your board needs another limit. Press RESET with your hands off IO0, or change calm / 5 (see Try this).' },
      { q: 'Can I touch a wire or a piece of foil instead?', a: 'Yes: connect a jumper wire or a piece of aluminium foil to IO0 and touch that. Press RESET after you connect it, so the calm number is measured with it.' },
      { q: 'Is it safe to touch the pins?', a: 'Yes, touch the pin with a dry finger: that is how touch works. Never connect anything above 3.3 V to a pin.' },
      { q: 'Do I need a library?', a: 'No. T0 and setLedColor() come with the Elyssa board package, and touchRead() is part of Arduino for the ESP32.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'touch-switch',
    n: 7,
    title: 'Touch switch: on, then',
    em: 'off',
    tag: 'Touch · on / off',
    level: 'Beginner',
    minutes: 15,
    summary: 'Touch IO0 once to turn the light on, touch it again to turn it off, like the light switch of a room.',
    simple:
      'In project 06 the light was on only while your finger stayed. Here the light remembers. A variable called on is true or false. Each touch flips it: false becomes true, true becomes false. Then the LED follows it.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge). Keep your hands off IO0 while it starts.' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Touch, let go, touch', text: 'Touch IO0 and let go: green. Touch it again: off.' },
    ],
    functions: [
      { sig: 'T0 · touchRead(T0)', what: 'The touch reading of IO0, compared with its calm number (from project 06).' },
      { sig: 'bool on = false;', what: 'A variable that is only true or false. It remembers if the light is on.' },
      { sig: 'on = !on;', what: 'The ! means "the opposite". This line flips on: true becomes false, false becomes true.' },
      { sig: 'setLedColor(color)', what: 'Shows the result (from project 03).' },
    ],
    code: [{ label: 'Touch switch', intro: 'One touch: on. Next touch: off.', sketch: 'touch-switch', flashLabel: 'Touch switch', live: { colors: [{ color: 'green', lines: [17, 18], chip: 'Light on' }, { color: 'off', lines: [19, 20], chip: 'Light off' }], tip: 'Touch IO0, let go, and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'A memory: bool', text: 'bool on = false; makes a variable that can only be true or false. It starts false: the light is off.' },
      { title: 'Flip it with !', text: 'When IO0 is touched, on = !on; makes on the opposite of what it was. Easy to remember: ! = not.' },
      { title: 'if (on)', text: 'if (on) is the same as if (on == true). Green when on is true, off when it is false.' },
      { title: 'One touch, one flip', text: 'The while line waits until you take your finger away. Without it, one long touch would flip the light again and again.' },
    ],
    tryThis: [
      'Your colour: replace ELYSSA_GREEN with ELYSSA_YELLOW.',
      'Two colours: replace ELYSSA_OFF with ELYSSA_BLUE, so the light is green or blue.',
      'Remove the while line, hold your finger on IO0 and see what happens.',
      'Another pin: change T0 to T5 everywhere and touch IO5.',
    ],
    faq: [
      { q: 'One touch turns it on and off at once. Why?', a: 'Your finger came off and back on very fast, or the calm number is too close. Press RESET with your hands off IO0, or make the delay(100) a bit longer.' },
      { q: 'What is the difference with project 06?', a: 'Project 06 lights only while you touch. This one remembers: the light stays on after you let go, until the next touch.' },
      { q: 'Do I need a library?', a: 'No. T0 and setLedColor() come with the Elyssa board package, and touchRead() is part of Arduino for the ESP32.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'two-touch',
    n: 8,
    title: 'Two touches: one on, one',
    em: 'off',
    tag: 'Touch · T0 and T3',
    level: 'Beginner',
    minutes: 15,
    summary: 'Use two touch pins as two buttons: IO0 turns the light on, IO3 turns it off.',
    simple:
      'Elyssa has seven touch pins on the header, T0 to T6. Here you use two of them. Each pin gets its own calm number and its own if. IO0 turns the light green, IO3 turns it off.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge). Keep your hands off IO0 and IO3 while it starts.' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Touch IO0, then IO3', text: 'Touch IO0: green, and it stays. Touch IO3: off.' },
    ],
    functions: [
      { sig: 'T0 … T6', what: 'The touch names of IO0 to IO6. Here T0 (IO0) and T3 (IO3). There is no T7.' },
      { sig: 'touchRead(T3)', what: 'The same touchRead() as project 06, on another pin.' },
      { sig: 'setLedColor(color)', what: 'Shows the result (from project 03).' },
    ],
    code: [{ label: 'On and off pins', intro: 'IO0 = on, IO3 = off.', sketch: 'two-touch', flashLabel: 'Two touches', live: { colors: [{ color: 'green', lines: [16, 17], chip: 'On (IO0)' }, { color: 'off', lines: [19, 20], chip: 'Off (IO3)' }], tip: 'Touch IO0, then IO3, and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'One calm number per pin', text: 'calm0 is for IO0 and calm3 for IO3. Each pin has its own number, so each one is measured on its own.' },
      { title: 'Two ifs, no else', text: 'Each if checks one pin. There is no else: when nobody touches, nothing changes and the LED keeps its colour.' },
      { title: 'Names that help', text: 'The 0 and 3 at the end of calm0 and calm3 match T0 and T3. Good names make code easy to read.' },
    ],
    tryThis: [
      'Other pins: use T1 and T5 instead of T0 and T3.',
      'A third pin: add touchRead(T5) to the line that skips the first readings, then calm5 and an if for T5 that shows ELYSSA_BLUE.',
      'Swap: make IO3 turn the light on and IO0 turn it off.',
      'Your colours: choose the colour that IO0 turns on.',
    ],
    faq: [
      { q: 'Where are IO0 and IO3?', a: 'On the header, marked IO0 to IO6. Open the pin finder in the docs to see where each one is.' },
      { q: 'Why does the light stay on after I let go?', a: 'There is no else: the sketch only changes the LED when a pin is touched. That is what makes it work like on and off buttons.' },
      { q: 'Do I need a library?', a: 'No. T0, T3 and setLedColor() come with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'hold-boot',
    n: 9,
    title: 'Hold on: count the',
    em: 'time',
    tag: 'Button · while',
    level: 'Beginner',
    minutes: 15,
    summary: 'Hold BOOT: green first, yellow after 1 second, red after 2 seconds. Let go: off.',
    simple:
      'A while loop repeats as long as something is true. Here: as long as BOOT is held. Each turn adds 1 to a counter and waits a tenth of a second, so the counter tells how long you held. The colour depends on that number.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Hold BOOT', text: 'Press and keep holding: green, then yellow after 1 s, then red after 2 s. Let go: off.' },
    ],
    functions: [
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, LOW when pressed (from project 05).' },
      { sig: 'while (...) { }', what: 'Repeats the block as long as the test is true. Here: while BOOT reads LOW.' },
      { sig: 'held = held + 1;', what: 'A counter: adds one each time. It counts tenths of a second.' },
    ],
    code: [{ label: 'Hold on', intro: 'The longer you hold, the further the colour goes.', sketch: 'hold-boot', flashLabel: 'Hold on', live: { colors: [{ color: 'green', lines: [12, 13, 14, 15], chip: 'Held under 1 s' }, { color: 'yellow', lines: [12, 13, 16, 17], chip: 'Held 1 to 2 s' }, { color: 'red', lines: [12, 13, 18, 19], chip: 'Held 2 s or more' }, { color: 'off', lines: [23], chip: 'Not held' }], tip: 'Hold BOOT and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Start at 0', text: 'int held = 0; at the top of loop() starts the counter at 0 every time you let go.' },
      { title: 'while = as long as', text: 'while (digitalRead(BOOT_BUTTON) == LOW) repeats its block as long as BOOT is held. When you let go, it stops and the code goes on below.' },
      { title: '10 tenths = 1 second', text: 'Each turn waits delay(100), a tenth of a second. So held < 10 means under 1 second, held < 20 under 2 seconds.' },
      { title: 'Off at the end', text: 'The line after the while runs once you let go: the LED turns off.' },
    ],
    tryThis: [
      'A fourth step: add else if (held < 30) with ELYSSA_BLUE before the last else.',
      'Slower: change 10 and 20 to 20 and 40.',
      'Keep the colour: remove the last setLedColor(ELYSSA_OFF); line.',
      'Your colours: choose the colour of each step.',
    ],
    faq: [
      { q: 'Why does the colour start again from green?', a: 'int held = 0; is at the top of loop(), so the counter goes back to 0 each time you let go.' },
      { q: 'Is holding BOOT safe?', a: 'Yes, while your sketch runs. Only holding BOOT when Elyssa starts or resets puts it in upload mode.' },
      { q: 'Do I need a library?', a: 'No. BOOT_BUTTON and setLedColor() come with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'both-or-one',
    n: 10,
    title: 'Both or one: && and',
    em: '||',
    tag: 'Button & touch · && ||',
    level: 'Beginner',
    minutes: 15,
    summary: 'BOOT and IO0 together: white. Only one of them: blue. None: off.',
    simple:
      'Two signs join two tests. && means "and": both must be true. || means "or": one is enough. The sketch reads BOOT and IO0, keeps each answer in a bool, then picks a colour.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge). Keep your hands off IO0 while it starts.' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Try all four', text: 'Nothing: off. Press BOOT: blue. Touch IO0: blue. Both at once: white.' },
    ],
    functions: [
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, LOW when pressed (from project 05).' },
      { sig: 'T0 · touchRead(T0)', what: 'Touch on IO0 (from project 06).' },
      { sig: '&& · ||', what: '&& = and (both true). || = or (at least one true). Easy to remember: two signs, two tests.' },
      { sig: 'bool pressed = ...;', what: 'Keeps a test\'s answer, true or false, in a name you can read.' },
    ],
    code: [{ label: 'Both or one', intro: 'White for both, blue for one, off for none.', sketch: 'both-or-one', flashLabel: 'Both or one', live: { colors: [{ color: 'white', lines: [18, 19], chip: 'Both' }, { color: 'blue', lines: [20, 21], chip: 'One of them' }, { color: 'off', lines: [22, 23], chip: 'Neither' }], tip: 'Press BOOT, touch IO0, try both, and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Answers with names', text: 'bool pressed = ... and bool touched = ... keep the two answers. The if lines then read almost like English.' },
      { title: '&& first', text: 'The both-case is checked first. If || came first, it would also be true when both are pressed, and white would never show.' },
      { title: 'else = none', text: 'When neither test is true, the last else switches the LED off.' },
    ],
    tryThis: [
      'Only both: remove the else if and its line, so only both together light the LED.',
      'Three colours: show ELYSSA_RED for BOOT alone and ELYSSA_GREEN for IO0 alone.',
      'Two touch pins: replace BOOT with a second touch pin, T3.',
      'Swap the order: put the || test first and see why white never shows.',
    ],
    faq: [
      { q: 'How do I type | ?', a: 'It is the vertical bar, usually Shift + the key next to Enter or AltGr + 6 on a French keyboard. Type it twice: ||.' },
      { q: 'Why is white never showing?', a: 'Check that the && test comes before the || test. The first true test wins.' },
      { q: 'Do I need a library?', a: 'No. Everything comes with the Elyssa board package, and touchRead() is part of Arduino for the ESP32.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'light-quest',
    n: 11,
    title: 'Light quest: ten projects in',
    em: 'one',
    tag: 'Light & button · Interactive recap',
    level: 'Intermediate',
    minutes: 20,
    summary: 'One sketch with six modes that use everything from projects 01 to 10. The BOOT button moves from one to the next.',
    simple:
      'This project puts projects 01 to 10 together. The BOOT button switches between six modes: AMBOUBA, three lights, rainbow, breathing, your own colour, and a touch mode with IO0 and IO3. To make the button work even while the light is waiting, you meet a new trick: a wait() that keeps checking the button.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Press BOOT', text: 'Mode 1 blinks AMBOUBA. Each press of BOOT moves to the next mode: three lights, rainbow, breathing, orange, then touch: IO0 cyan, IO3 magenta, both white.' },
    ],
    functions: [
      { sig: 'AMBOUBA · LED_RED · LED_GREEN · LED_BLUE', what: 'The three LED pins by name (projects 01 and 02).' },
      { sig: 'setLedColor(color)', what: 'One of the 8 ELYSSA_ colours in one line (project 03). Here it also switches the LED off between modes.' },
      { sig: 'setLedRGB(r, g, b)', what: 'Any brightness from 0 to 255 per colour (project 04). Used for breathing and for the orange of mode 5.' },
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, LOW when pressed (project 05). Here it moves to the next mode.' },
      { sig: 'T0 · T3 · touchRead()', what: 'Two touch pins with their calm numbers (projects 06 to 08), joined with && (project 10) in mode 6.' },
    ],
    code: [{ label: 'Light quest', intro: 'Six modes in one sketch. BOOT moves to the next one.', sketch: 'light-quest', flashLabel: 'Light quest', live: { down: [13, 14, 15], change: [26, 27, 28, 29, 30, 31], modes: [[49, 50, 51, 52, 53], [55, 56, 57, 58, 59, 60, 61], [63, 64, 65, 66, 67, 68, 69], [71, 72, 73], [75, 76, 77], [79, 80, 81, 82, 83, 84, 85, 86]] } }],
    codeIntro: 'One sketch, six modes. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'One variable picks the mode', text: 'mode goes from 0 to 5. loop() checks it with if / else if and runs the matching part.' },
      { title: 'pressed(): one press, one step', text: 'The same code as project 05: it waits until you let go of BOOT and ignores the bounce.' },
      { title: 'wait() instead of delay()', text: 'wait() waits like delay(), but checks BOOT every 10 ms. If you press it, it moves to the next mode and returns true, so loop() starts the new mode at once.' },
      { title: 'Back to the start with %', text: '(mode + 1) % MODES counts 0, 1, 2, 3, 4, 5, then back to 0. The % sign gives the rest of a division.' },
      { title: 'Mode 5: your colour', text: 'setLedRGB(255, 80, 0) mixes orange. Change the three numbers to make it your own colour.' },
      { title: 'Mode 6: touch', text: 'Two bools, a and b, say if IO0 and IO3 are touched. a && b (both) is checked first: white. Then IO0 alone is cyan and IO3 alone magenta.' },
    ],
    tryThis: [
      'Add a seventh mode: the touch switch from project 07. Change MODES to 7 and add an else if (mode == 5).',
      'Make the breathing slower: change wait(20) to wait(40).',
      'Start in rainbow: set int mode = 2; at the top.',
      'Your colour: change setLedRGB(255, 80, 0) in mode 5, for example to setLedRGB(255, 0, 80).',
    ],
    faq: [
      { q: 'Why does BOOT feel slow in some modes?', a: 'It should not: wait() checks the button every 10 ms. If a mode uses delay() instead of wait(), the button is only checked after the delay ends.' },
      { q: 'How do I know which mode I am in?', a: 'Open the Serial Monitor at 115200 baud: Elyssa prints Mode 1 to Mode 6 each time you press BOOT.' },
      { q: 'Why does the LED go off when I change mode?', a: 'wait() calls setLedColor(ELYSSA_OFF) at each change, so the new mode starts from a dark LED and no colour is left over.' },
      { q: 'Do I need a library?', a: 'No. Everything used here comes with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'mystery-1',
    n: 12,
    title: 'Mystery 01: crack the',
    em: 'code',
    tag: 'Challenge · BOOT, touch, RGB',
    level: 'Hard',
    minutes: 45,
    summary: 'Elyssa gets a secret program. No code on this page: upload it, find out what it does, and write it yourself in Arduino IDE.',
    simple:
      'This is a challenge. You upload a program you cannot see. Then you play with Elyssa: press BOOT, touch the pins, watch the LED. When you know what it does, you write the same program yourself, with what you learned in projects 01 to 11.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data. Keep your hands off the pins while it starts.' },
      { title: 'Upload the mystery', text: 'Choose Elyssa in the list. You will not see the code.' },
      { title: 'Investigate, then write it', text: 'Find every thing it does, then write a sketch in Arduino IDE that does exactly the same.' },
    ],
    functions: [
      { sig: 'BOOT_BUTTON', what: 'Project 05.' },
      { sig: 'T0 … T6 · touchRead()', what: 'Projects 06 to 08.' },
      { sig: 'setLedColor(color)', what: 'Project 03.' },
      { sig: 'while · && · counters', what: 'Projects 09 and 10.' },
    ],
    // mystery: the page shows no code. The sketch (firmware/mystery-1/) is git-ignored, only public/flash/mystery-1/ is committed.
    code: [{ label: 'Mystery 01', intro: '', sketch: 'mystery-1', flashLabel: 'the mystery' }],
    mystery: {
      inputs: ['BOOT', 'IO0', 'IO3', 'The RGB LED'],
      clues: [
        'It does nothing until you do something.',
        'It reacts to three things: BOOT, IO0 and IO3.',
        'There are four different things to find.',
      ],
      hints: [
        'Press BOOT once and let go. Count the colours, and their order.',
        'Hold a finger on IO0 for a few seconds. Does the light stay?',
        'Some things only happen when two inputs work at the same time.',
        'IO3 is patient. It counts.',
        'Everything you need is in projects 03, 05, 06, 09 and 10: setLedColor(), BOOT_BUTTON, touchRead(), while, && and a counter.',
      ],
    },
    codeIntro: '',
    codeSteps: [],
    tryThis: [],
    faq: [
      { q: 'Where is the answer?', a: 'There is none on the site: that is the challenge. When your sketch does all four things exactly like the mystery, you cracked it.' },
      { q: 'How do I compare?', a: 'Upload your sketch from Arduino IDE and try everything again. Then upload the mystery from this page and compare. You can switch as many times as you like.' },
      { q: 'I am stuck.', a: 'Open the hints one by one, and go back to the projects they name. You can also ask us with the contact form.' },
    ],
    image: IMAGE,
    repo: REPO,
  },
];

/** Parked (owner, 21 Dec 2026): motion-sensor lessons kept for a later block. Not on the site (no page, link or
 *  sitemap entry); old links redirect to /elyssa/projects (next.config.mjs). Their sketches stay in firmware/.
 *  To bring one back, move it into PROJECTS, give it its new number, and add it to the sitemap and llms.txt. */
export const PARKED_PROJECTS: Project[] = [
  {
    slug: 'motion-numbers',
    n: 7,
    title: 'Motion numbers: Elyssa',
    em: 'feels',
    tag: 'Motion sensor · reading',
    level: 'Beginner',
    minutes: 15,
    summary: 'Start the motion sensor on Elyssa and watch three numbers change as you tilt and move the board.',
    simple:
      'Elyssa has a motion sensor on the board. It feels how the board is pulled and pushed, on three directions called x, y and z. elyssa_imu_begin() starts it, then elyssa_imu_accel_x(), _y() and _z() give one number each. Open the Serial Plotter and you see three lines move when you tilt Elyssa.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Open the Serial Plotter', text: 'In Arduino IDE, Tools > Serial Plotter at 115200 baud. Tilt Elyssa slowly, then shake it, and watch the lines.' },
    ],
    functions: [
      { sig: 'elyssa_imu_begin()', what: 'Starts the motion sensor. Call it first. It gives false if the sensor does not answer.' },
      { sig: 'elyssa_imu_accel_x() · _y() · _z()', what: 'Acceleration on one direction, in g. 1 g is the pull of the Earth.' },
      { sig: 'elyssa_imu_gyro_z()', what: 'How fast Elyssa turns, in degrees per second (Way 2). _x() and _y() work the same way.' },
      { sig: 'elyssa_imu_temperature()', what: 'Temperature of the sensor, in °C (Way 2).' },
    ],
    code: [
      { label: 'Way 1: tilt', intro: 'x, y and z in g. Tilt and shake Elyssa.', sketch: 'motion-numbers', flashLabel: 'Motion numbers' },
      { label: 'Way 2: spin and warmth', intro: 'How fast Elyssa turns, and how warm the sensor is.', sketch: 'motion-numbers-spin', flashLabel: 'Spin and warmth' },
    ],
    codeIntro: 'Two versions: tilt, or spin and warmth. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Start the sensor', text: 'elyssa_imu_begin() wakes the motion sensor up. If it gives false, the sketch prints a message and stops, so you know something is wrong.' },
      { title: 'Three numbers', text: 'elyssa_imu_accel_x(), _y() and _z() each give a decimal number (a float). When Elyssa lies still, the direction that points up shows about 1 g (or −1), the others close to 0.' },
      { title: 'Ready for the plotter', text: 'printf prints x:0.02 y:-0.01 z:1.00 on one line. The Serial Plotter reads the names before the colons and draws one line for each.' },
      { title: 'Spin and warmth', text: 'In Way 2, elyssa_imu_gyro_z() is 0 when Elyssa is still and grows when you turn it on the table. elyssa_imu_temperature() is the temperature inside the sensor.' },
    ],
    tryThis: [
      'Faster: change delay(100) to delay(20) and shake Elyssa.',
      'All turning: in Way 2, print elyssa_imu_gyro_x() and elyssa_imu_gyro_y() too.',
      'A light: add if (z < 0) setLedColor(ELYSSA_RED); else setLedColor(ELYSSA_OFF); and turn Elyssa over.',
      'Warm it up: hold the board in your hand and watch the temperature in Way 2.',
    ],
    faq: [
      { q: 'It says Motion sensor not found. What do I do?', a: 'Unplug Elyssa, plug it in again and press RESET. If it keeps happening, ask us with the contact form.' },
      { q: 'What is a g?', a: 'The pull of the Earth. A still board feels 1 g pointing down. A shake gives more, for a moment.' },
      { q: 'Why is it not the room temperature?', a: 'It is the temperature of the sensor chip on the board, not of the air, so it can be a few degrees different.' },
      { q: 'Why do the numbers move a little when the board is still?', a: 'Every sensor has a tiny noise. It is normal: look at the big changes, not the last digit.' },
      { q: 'Do I need a library?', a: 'No. Every elyssa_imu_ function comes with the Elyssa board package: no #include needed.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'which-side',
    n: 8,
    title: 'Which side is facing',
    em: 'up',
    tag: 'Motion sensor · angles',
    level: 'Beginner',
    minutes: 15,
    summary: 'Elyssa finds which of its six sides faces up and shows a different colour for each one.',
    simple:
      'A box has six sides, and so does Elyssa. elyssa_imu_orientation() tells which side faces up: face up, face down, or one of the four edges. The sketch gives each side its own colour, and prints the tilt in degrees.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Turn it', text: 'Flat on the table: green. Stand it on each edge: blue, yellow, magenta, cyan. Upside down: red (the LED faces the table).' },
    ],
    functions: [
      { sig: 'elyssa_imu_orientation()', what: 'Which side faces up: ELYSSA_FACE_UP (flat, components up), ELYSSA_FACE_DOWN, ELYSSA_X_UP, ELYSSA_X_DOWN, ELYSSA_Y_UP, ELYSSA_Y_DOWN, or ELYSSA_ORIENTATION_UNKNOWN (between two sides).' },
      { sig: 'elyssa_imu_pitch() · elyssa_imu_roll()', what: 'How much Elyssa leans, in degrees, front to back (pitch) and side to side (roll).' },
      { sig: 'elyssa_imu_begin()', what: 'Starts the motion sensor (from project 07).' },
    ],
    code: [{ label: 'Six sides', intro: 'A colour for each side. Turn Elyssa in your hand.', sketch: 'which-side', flashLabel: 'Which side', live: { colors: [{ color: 'green', lines: [16, 17], chip: 'Face up' }, { color: 'red', lines: [18, 19], chip: 'Face down' }, { color: 'blue', lines: [20, 21], chip: 'X up' }, { color: 'yellow', lines: [22, 23], chip: 'X down' }, { color: 'magenta', lines: [24, 25], chip: 'Y up' }, { color: 'cyan', lines: [26, 27], chip: 'Y down' }, { color: 'off', lines: [28, 29], chip: 'Between two sides' }], tip: 'Turn Elyssa and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'A new type', text: 'ElyssaOrientation side = ... keeps the answer in a variable called side. Its type, ElyssaOrientation, can only hold one of the seven ELYSSA_ side names.' },
      { title: 'if / else if', text: 'The sketch checks side against each name, one after the other. The first one that matches sets the colour, and the rest is skipped.' },
      { title: 'Between two sides', text: 'When Elyssa leans halfway, no side is clearly up. That is ELYSSA_ORIENTATION_UNKNOWN, and the last else switches the LED off.' },
      { title: 'Angles in degrees', text: 'elyssa_imu_pitch() and elyssa_imu_roll() print how much the board leans, so you can see the numbers change before the side changes.' },
    ],
    tryThis: [
      'Your colours: give each side the colour you like.',
      'Only flat or not: keep the first if and the last else, and remove the rest.',
      'A spirit level: light green only when pitch and roll are both between -3 and 3.',
      'Watch the angles: open the Serial Monitor and lean Elyssa slowly.',
    ],
    faq: [
      { q: 'Which edge is X and which is Y?', a: 'They follow the axes of the motion sensor. Stand Elyssa on each edge and read the chip on the live code, or the colour: that is the fastest way to learn them.' },
      { q: 'Why is the LED off when I hold it at an angle?', a: 'Halfway between two sides, no side is clearly up: elyssa_imu_orientation() gives ELYSSA_ORIENTATION_UNKNOWN and the last else turns the LED off.' },
      { q: 'I cannot see the red colour.', a: 'Red is face down: the LED faces the table. Lift the board a little and look under it.' },
      { q: 'Do I need a library?', a: 'No. elyssa_imu_orientation(), the ELYSSA_ side names and setLedColor() come with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'tap-tap',
    n: 9,
    title: 'Tap tap: Elyssa',
    em: 'listens',
    tag: 'Motion sensor · tap',
    level: 'Beginner',
    minutes: 15,
    summary: 'Tap the board: one tap shows green, a double tap shows blue.',
    simple:
      'The motion sensor can feel a small knock, like a tap with your finger. elyssa_imu_enable_tap() turns that on. Then elyssa_imu_tapped() and elyssa_imu_double_tapped() say yes once after each tap or double tap. The sketch shows green for a tap and blue for a double tap.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Tap it', text: 'Tap the board once with your finger: green. Tap twice quickly: blue.' },
    ],
    functions: [
      { sig: 'elyssa_imu_enable_tap()', what: 'Turns on tap detection. Check for taps often: no long delay() in loop().' },
      { sig: 'elyssa_imu_tapped() · elyssa_imu_double_tapped()', what: 'True once after a tap or a double tap, then false until the next one.' },
      { sig: 'elyssa_imu_begin()', what: 'Starts the motion sensor (from project 07).' },
    ],
    code: [{ label: 'Tap and double tap', intro: 'One tap: green. Two quick taps: blue.', sketch: 'tap-tap', flashLabel: 'Tap tap', live: { colors: [{ color: 'green', lines: [18, 19, 20], chip: 'Tap' }, { color: 'blue', lines: [15, 16, 17], chip: 'Double tap' }, { color: 'off', lines: [], chip: 'Waiting for a tap' }], tip: 'Tap Elyssa and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Turn taps on', text: 'elyssa_imu_enable_tap() in setup() asks the motion sensor to watch for knocks.' },
      { title: 'True only once', text: 'Each tap makes elyssa_imu_tapped() true one time. The next check is false again, so one tap gives one message.' },
      { title: 'Double tap first', text: 'A double tap starts with a tap, so the sketch checks double_tapped() first. Otherwise every double tap would also look like a tap.' },
      { title: 'Check often', text: 'delay(2) is very short on purpose: the sketch checks for taps about every 2 milliseconds, so it does not miss one.' },
    ],
    tryThis: [
      'Your colours: change ELYSSA_GREEN and ELYSSA_BLUE.',
      'Off with a double tap: replace ELYSSA_BLUE with ELYSSA_OFF.',
      'Count taps: add int taps = 0; at the top, taps = taps + 1; after each tap, and print it.',
      'Print it: open the Serial Monitor at 115200 baud and watch Tap and Double tap appear.',
    ],
    faq: [
      { q: 'It does not see my taps.', a: 'Tap a bit firmer, on the board itself. And keep delay() short: a long delay can miss a tap.' },
      { q: 'Can I use taps with the free-fall or motion detection in the same sketch?', a: 'No. Tap needs one setting of the sensor chip and free-fall or motion need another, so use one of them per sketch.' },
      { q: 'Why is the LED off at the start?', a: 'Nothing has been tapped yet. The colour changes at your first tap and stays until the next one.' },
      { q: 'Do I need a library?', a: 'No. Every elyssa_imu_ function comes with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'step-counter',
    n: 10,
    title: 'Step counter: walk with',
    em: 'Elyssa',
    tag: 'Motion sensor · steps',
    level: 'Beginner',
    minutes: 15,
    summary: 'Elyssa counts your steps, blinks green at each one, and starts again from 0 when you press BOOT.',
    simple:
      'The motion sensor has a step counter inside. elyssa_imu_start_steps() turns it on, and elyssa_imu_steps() gives the number of steps so far. Hold Elyssa (on a long USB-C cable or a battery) and walk: the LED blinks at each new step. BOOT sets the count back to 0.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge).' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Walk', text: 'Hold Elyssa and walk, or shake it up and down in a steady rhythm. Counting starts after a few steps. Press BOOT to start again.' },
    ],
    functions: [
      { sig: 'elyssa_imu_start_steps()', what: 'Turns on the step counter of the motion sensor.' },
      { sig: 'elyssa_imu_steps()', what: 'Number of steps counted so far (a whole number from 0 to 65535).' },
      { sig: 'elyssa_imu_reset_steps()', what: 'Sets the step count back to 0.' },
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, LOW when pressed (from project 05). Here it starts the count again.' },
    ],
    code: [{ label: 'Count my steps', intro: 'A green blink for each step. BOOT goes back to 0.', sketch: 'step-counter', flashLabel: 'Step counter', live: { down: [28, 29, 30, 31, 32, 33, 34], up: [19, 20, 21, 22, 23, 24, 25], printed: 'steps', tip: 'Walk with Elyssa, or press BOOT, and watch the code.' } }],
    codeIntro: 'One sketch. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'Turn it on, start at 0', text: 'In setup(), elyssa_imu_start_steps() turns the counter on and elyssa_imu_reset_steps() starts it from 0.' },
      { title: 'Only when it changes', text: 'last keeps the number from last time. if (steps != last) is true only when a new step was counted, so each step prints once and blinks once.' },
      { title: 'uint16_t', text: 'The step count is a uint16_t: a whole number that cannot be negative, from 0 to 65535.' },
      { title: 'BOOT starts again', text: 'When BOOT reads LOW, the count goes back to 0, last too, and a blue blink says it is a new start.' },
    ],
    tryThis: [
      'A goal: light ELYSSA_WHITE and keep it on when steps reaches 20.',
      'Every 10 steps: blink only when steps % 10 == 0.',
      'Count down: print 100 - steps to see how many are left to 100.',
      'Your colours: change the green blink and the blue start.',
    ],
    faq: [
      { q: 'The first steps are not counted.', a: 'That is normal: counting starts after a few steps in a row. Keep walking.' },
      { q: 'How do I walk with a board on a cable?', a: 'Use a long USB-C cable, a power bank, or a LiPo battery on the battery connector (Elyssa has a charger built in). Open the Serial Monitor only when it is plugged into the computer.' },
      { q: 'Can it count while I shake it?', a: 'Yes, if you shake it up and down in a steady rhythm, like steps.' },
      { q: 'Do I need a library?', a: 'No. Every elyssa_imu_ function and BOOT_BUTTON come with the Elyssa board package.' },
    ],
    youtube: TEMP_VIDEO,
    image: IMAGE,
    repo: REPO,
  },
  {
    slug: 'step-buddy',
    n: 12,
    title: 'Step buddy: touch, turn and',
    em: 'walk',
    tag: 'Touch & motion · Interactive recap',
    level: 'Intermediate',
    minutes: 25,
    summary: 'One sketch that uses projects 06 to 10 together: it counts steps, shows how close you are to your goal when you touch IO0, and sleeps face down.',
    simple:
      'Step buddy counts your steps like project 10. Touch IO0 (project 06) and the LED shows how close you are to 100 steps, from red to green. Turn Elyssa face down (project 08) and it sleeps with the LED off. BOOT starts again from 0. A variable called mode remembers which of the three it is doing.',
    need: NEED,
    steps: [
      { title: 'Plug in Elyssa', text: 'Use a USB-C cable that carries data (some cables only charge). Keep your hands off IO0 while it starts.' },
      { title: 'Click Upload', text: 'Choose Elyssa in the list. It takes about 20 seconds.' },
      { title: 'Walk, touch, turn', text: 'Walk: a green blink per step. Touch IO0: red when far from the goal, green when you reach it. Face down: off. BOOT: back to 0.' },
    ],
    functions: [
      { sig: 'T0 · touchRead(T0)', what: 'Touch on IO0, measured against its calm number (project 06).' },
      { sig: 'elyssa_imu_begin()', what: 'Starts the motion sensor (project 07).' },
      { sig: 'elyssa_imu_orientation()', what: 'Here only ELYSSA_FACE_DOWN matters: it puts Step buddy to sleep (project 08).' },
      { sig: 'elyssa_imu_start_steps() · elyssa_imu_steps() · elyssa_imu_reset_steps()', what: 'The step counter (project 10).' },
      { sig: 'setLedRGB(r, g, b)', what: 'Mixes red and green to show your progress (project 04).' },
      { sig: 'BOOT_BUTTON', what: 'Starts the count again (project 05).' },
    ],
    code: [{ label: 'Step buddy', intro: 'Three modes in one sketch: walk, show, sleep.', sketch: 'step-buddy', flashLabel: 'Step buddy', live: { modes: [[30, 31, 32, 33, 34, 35, 36, 37], [38, 39, 40], [41, 42]], modeNames: ['Walk', 'Show my goal', 'Sleep'], down: [45, 46, 47, 48], printed: 'steps', tip: 'Walk, touch IO0, turn Elyssa over, and watch the code.' } }],
    codeIntro: 'One sketch, three modes. Comments in English and Tunisian.',
    codeSteps: [
      { title: 'A constant for the goal', text: 'const int GOAL = 100 is a number that never changes while the sketch runs. Change it once at the top and the whole sketch follows.' },
      { title: 'Pick the mode first', text: 'At the start of loop(), the sketch decides: face down = 2 (sleep), else IO0 touched = 1 (show), else 0 (walk). Face down is checked first, so it always wins.' },
      { title: 'One block per mode', text: 'if (mode == 0) ... else if (mode == 1) ... else ... runs only the block of the current mode, like project 11 did with BOOT.' },
      { title: 'From red to green', text: 'done goes from 0 to 255 as steps go from 0 to GOAL. setLedRGB(255 - done, done, 0) is full red at 0 steps, yellow halfway and full green at the goal. min() stops it at the goal.' },
      { title: 'BOOT in every mode', text: 'The BOOT check sits after the three blocks, so it works whatever the mode is.' },
    ],
    tryThis: [
      'A bigger goal: change GOAL to 1000.',
      'Blue sleep: in mode 2, use setLedColor(ELYSSA_BLUE) for a moment before going dark.',
      'Sleep on another side: change ELYSSA_FACE_DOWN to ELYSSA_X_UP and stand Elyssa on its edge.',
      'Your colours: make the goal colour white with setLedRGB(255, 255, 255) when steps reaches GOAL.',
    ],
    faq: [
      { q: 'Touching IO0 does nothing.', a: 'The calm number was measured while you touched IO0. Press RESET with your hands off the pin.' },
      { q: 'Why does it stop blinking when I touch IO0?', a: 'Touching switches to mode 1, which shows the goal colour instead of blinking. The steps are still counted by the sensor.' },
      { q: 'Do I need a library?', a: 'No. Everything used here comes with the Elyssa board package, and touchRead() is part of Arduino for the ESP32.' },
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
