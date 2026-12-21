/**
 * Every built-in Moovma function and name of the Elyssa board package, grouped.
 * Source of truth: platform/variants/elyssa/pins_arduino.h and variant.cpp in github.com/moovma/Elyssa-dev-board.
 * Keep this in sync when the board package changes. Never add a function that is not in pins_arduino.h.
 */
export interface ApiItem {
  /** How it is written in code. */
  sig: string;
  /** Returns (for functions). */
  ret?: string;
  what: string;
  /** Slugs of projects that use it. */
  usedIn?: string[];
}

export interface ApiGroup {
  id: string;
  title: string;
  intro: string;
  items: ApiItem[];
}

export const ELYSSA_API: ApiGroup[] = [
  {
    id: 'start',
    title: 'Say hello',
    intro: 'The first line of many Elyssa sketches.',
    items: [
      { sig: 'hello_elyssa(wait_ms = 3000)', ret: 'bool', what: 'Starts Serial at 115200 baud, waits up to wait_ms for the Serial Monitor, then prints the Elyssa welcome banner. Returns false (and skips the banner) when no monitor is open.', usedIn: ['ambouba'] },
    ],
  },
  {
    id: 'rgb',
    title: 'RGB LED',
    intro: 'One LED with three colours inside. Active high: HIGH = on. All three are switched off when a sketch starts.',
    items: [
      { sig: 'LED_RED', what: 'Red channel, GPIO 39. Also AMBOUBA.', usedIn: ['three-lights'] },
      { sig: 'LED_GREEN', what: 'Green channel, GPIO 38. Also LED_BUILTIN, so the Arduino Blink example works.', usedIn: ['three-lights'] },
      { sig: 'LED_BLUE', what: 'Blue channel, GPIO 33.', usedIn: ['three-lights'] },
      { sig: 'AMBOUBA', what: 'Elyssa\'s own name for the red LED (GPIO 39), same pin as LED_RED. Board package 1.1.4 or newer (older versions: green).', usedIn: ['ambouba'] },
      { sig: 'LED_BUILTIN', what: 'Same as LED_GREEN (GPIO 38). Other names for it: BUILTIN_LED, STATUS_LED, USER_LED, ONBOARD_LED.', usedIn: ['three-lights'] },
      { sig: 'setLedColor(color)', ret: 'void', what: 'Sets a named colour in one line. You can switch freely between setLedColor(), setLedRGB() and digitalWrite().', usedIn: ['ambouba', 'rainbow', 'press-me'] },
      { sig: 'ELYSSA_OFF · ELYSSA_RED · ELYSSA_GREEN · ELYSSA_YELLOW · ELYSSA_BLUE · ELYSSA_MAGENTA · ELYSSA_CYAN · ELYSSA_WHITE', what: 'The 8 colours for setLedColor(). Yellow = red + green, magenta = red + blue, cyan = green + blue, white = all three.', usedIn: ['ambouba', 'rainbow'] },
      { sig: 'setLedRGB(r, g, b)', ret: 'void', what: 'Mixes any colour with PWM: 0 = off, 255 = full brightness, for each channel.', usedIn: ['any-colour', 'step-buddy'] },
    ],
  },
  {
    id: 'imu',
    title: 'Motion sensor: reading',
    intro: 'The 6-axis motion sensor (LSM6DS3TR-C): acceleration in g, rotation in degrees per second.',
    items: [
      { sig: 'elyssa_imu_begin()', ret: 'bool', what: 'Starts the motion sensor. Call it first.', usedIn: ['motion-numbers', 'which-side', 'tap-tap', 'step-counter', 'step-buddy'] },
      { sig: 'elyssa_imu_ready()', ret: 'bool', what: 'True when a new sample is ready.' },
      { sig: 'elyssa_imu_accel_x() · _y() · _z()', ret: 'float', what: 'Acceleration on one axis, in g.', usedIn: ['motion-numbers'] },
      { sig: 'elyssa_imu_gyro_x() · _y() · _z()', ret: 'float', what: 'Rotation speed on one axis, in degrees per second.', usedIn: ['motion-numbers'] },
      { sig: 'elyssa_imu_temperature()', ret: 'float', what: 'Temperature of the sensor, in °C.', usedIn: ['motion-numbers'] },
      { sig: 'elyssa_imu_read_accel(x, y, z)', ret: 'bool', what: 'Reads the 3 acceleration axes from the same sample.' },
      { sig: 'elyssa_imu_read_gyro(x, y, z)', ret: 'bool', what: 'Reads the 3 rotation axes from the same sample.' },
    ],
  },
  {
    id: 'imu-settings',
    title: 'Motion sensor: settings',
    intro: 'Change range, speed and power use.',
    items: [
      { sig: 'elyssa_imu_set_accel_range(g)', ret: 'bool', what: 'Acceleration range: 2, 4, 8 or 16 g. elyssa_imu_get_accel_range() reads it back.' },
      { sig: 'elyssa_imu_set_gyro_range(dps)', ret: 'bool', what: 'Rotation range: 125, 250, 500, 1000 or 2000 degrees per second. elyssa_imu_get_gyro_range() reads it back.' },
      { sig: 'elyssa_imu_set_rate(hz)', ret: 'bool', what: 'Samples per second for both sensors, 12.5 to 6660 Hz. elyssa_imu_get_rate() reads it back.' },
      { sig: 'elyssa_imu_low_power(on)', ret: 'bool', what: 'Turns the low-power mode on or off.' },
      { sig: 'elyssa_imu_calibrate_gyro(ms = 1000)', ret: 'bool', what: 'Calibrates the gyroscope. Keep the board still while it runs.' },
    ],
  },
  {
    id: 'imu-angles',
    title: 'Motion sensor: angles',
    intro: 'Which way is the board facing? Worked out from gravity.',
    items: [
      { sig: 'elyssa_imu_pitch()', ret: 'float', what: 'Pitch angle, in degrees.', usedIn: ['which-side'] },
      { sig: 'elyssa_imu_roll()', ret: 'float', what: 'Roll angle, in degrees.', usedIn: ['which-side'] },
      { sig: 'elyssa_imu_orientation()', ret: 'ElyssaOrientation', what: 'Which side faces up: ELYSSA_FACE_UP (flat, components up), ELYSSA_FACE_DOWN, ELYSSA_X_UP, ELYSSA_X_DOWN, ELYSSA_Y_UP, ELYSSA_Y_DOWN, or ELYSSA_ORIENTATION_UNKNOWN (between two sides).', usedIn: ['which-side', 'step-buddy'] },
    ],
  },
  {
    id: 'imu-events',
    title: 'Motion sensor: events',
    intro: 'Each check returns true once per event. Tap cannot be used together with free-fall or motion in the same sketch.',
    items: [
      { sig: 'elyssa_imu_enable_tap()', ret: 'bool', what: 'Turns on tap detection (sets 416 Hz if the rate is lower). Check often.', usedIn: ['tap-tap'] },
      { sig: 'elyssa_imu_tapped() · elyssa_imu_double_tapped()', ret: 'bool', what: 'True once after a tap or a double tap.', usedIn: ['tap-tap'] },
      { sig: 'elyssa_imu_enable_freefall()', ret: 'bool', what: 'Turns on free-fall detection.' },
      { sig: 'elyssa_imu_fell()', ret: 'bool', what: 'True once after the board falls.' },
      { sig: 'elyssa_imu_enable_motion(sensitivity = 2)', ret: 'bool', what: 'Turns on motion detection. 1 = most sensitive, up to 63.' },
      { sig: 'elyssa_imu_moved()', ret: 'bool', what: 'True once after the board moves.' },
    ],
  },
  {
    id: 'imu-steps',
    title: 'Step counter and sleep',
    intro: 'Count steps, and wake Elyssa from deep sleep with a movement.',
    items: [
      { sig: 'elyssa_imu_start_steps()', ret: 'bool', what: 'Starts the step counter (sets 26 Hz if the rate is lower).', usedIn: ['step-counter', 'step-buddy'] },
      { sig: 'elyssa_imu_steps()', ret: 'uint16_t', what: 'Number of steps counted.', usedIn: ['step-counter', 'step-buddy'] },
      { sig: 'elyssa_imu_reset_steps()', ret: 'bool', what: 'Sets the step count back to 0.', usedIn: ['step-counter', 'step-buddy'] },
      { sig: 'elyssa_imu_wake_on_motion(sensitivity = 2)', ret: 'bool', what: 'Call just before esp_deep_sleep_start(): a movement wakes Elyssa up.' },
    ],
  },
  {
    id: 'pins',
    title: 'Pin names',
    intro: 'Names printed on the board, ready to use in code.',
    items: [
      { sig: 'IO0 … IO6', what: 'Header pins IO0 to IO6 (GPIO 1 to 7). Also analog A0 to A6 and touch T0 to T6.', usedIn: ['touch-me', 'step-buddy'] },
      { sig: 'BOOT_BUTTON', what: 'The BOOT button, GPIO 0. Reads LOW when pressed. Older name: BUTTON_BUILTIN.', usedIn: ['press-me', 'step-counter', 'step-buddy'] },
      { sig: 'BAT_SENSE', what: 'Battery voltage (half of it), GPIO 7. Works only if solder jumper JP3 is bridged; then do not use IO6 for anything else.' },
      { sig: 'SDA · SCL', what: 'I2C on the header and the Qwiic connector (GPIO 8 and 9, 4.7 kΩ pull-ups on board). Also A8/A9 and T8/T9.' },
      { sig: 'CS · CLK · MOSI · MISO', what: 'SPI on the header (GPIO 34, 36, 35, 37). CS = SS and CLK = SCK.' },
      { sig: 'SD_CS · SD_SCK · SD_MOSI · SD_MISO', what: 'The microSD card on its own SPI bus (GPIO 10, 12, 11, 13).' },
      { sig: 'PWM1 · PWM2 · PWM3', what: 'PWM pins (GPIO 14, 47, 48). PWM1 is also touch T10: use it for one or the other.' },
      { sig: 'TX · RX', what: 'UART on the header (GPIO 43 and 44).' },
    ],
  },
];

export const API_COUNT = ELYSSA_API.reduce((n, g) => n + g.items.length, 0);
