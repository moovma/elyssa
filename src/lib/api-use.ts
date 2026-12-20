/**
 * One real line of code for each built-in name or function (owner, 19 Dec 2026: "show it in use").
 * Keyed by ApiItem.sig in elyssa-api.ts. Only names and signatures from pins_arduino.h / the board package.
 */
export const API_USE: Record<string, string> = {
  'hello_elyssa(wait_ms = 3000)': 'hello_elyssa();',

  LED_RED: 'digitalWrite(LED_RED, HIGH);',
  LED_GREEN: 'digitalWrite(LED_GREEN, HIGH);',
  LED_BLUE: 'digitalWrite(LED_BLUE, HIGH);',
  AMBOUBA: 'digitalWrite(AMBOUBA, HIGH);',
  LED_BUILTIN: 'digitalWrite(LED_BUILTIN, HIGH);',
  'setLedColor(color)': 'setLedColor(ELYSSA_RED);',
  'ELYSSA_OFF · ELYSSA_RED · ELYSSA_GREEN · ELYSSA_YELLOW · ELYSSA_BLUE · ELYSSA_MAGENTA · ELYSSA_CYAN · ELYSSA_WHITE': 'setLedColor(ELYSSA_CYAN);',
  'setLedRGB(r, g, b)': 'setLedRGB(255, 120, 0);',

  'elyssa_imu_begin()': 'elyssa_imu_begin();',
  'elyssa_imu_ready()': 'if (elyssa_imu_ready()) { }',
  'elyssa_imu_accel_x() · _y() · _z()': 'float ax = elyssa_imu_accel_x();',
  'elyssa_imu_gyro_x() · _y() · _z()': 'float gz = elyssa_imu_gyro_z();',
  'elyssa_imu_temperature()': 'float t = elyssa_imu_temperature();',
  'elyssa_imu_read_accel(x, y, z)': 'float x, y, z;\nelyssa_imu_read_accel(x, y, z);',
  'elyssa_imu_read_gyro(x, y, z)': 'float x, y, z;\nelyssa_imu_read_gyro(x, y, z);',

  'elyssa_imu_set_accel_range(g)': 'elyssa_imu_set_accel_range(4);',
  'elyssa_imu_set_gyro_range(dps)': 'elyssa_imu_set_gyro_range(500);',
  'elyssa_imu_set_rate(hz)': 'elyssa_imu_set_rate(104);',
  'elyssa_imu_low_power(on)': 'elyssa_imu_low_power(true);',
  'elyssa_imu_calibrate_gyro(ms = 1000)': 'elyssa_imu_calibrate_gyro();',

  'elyssa_imu_pitch()': 'float p = elyssa_imu_pitch();',
  'elyssa_imu_roll()': 'float r = elyssa_imu_roll();',
  'elyssa_imu_orientation()': 'if (elyssa_imu_orientation() == ELYSSA_FACE_UP) { }',

  'elyssa_imu_enable_tap()': 'elyssa_imu_enable_tap();',
  'elyssa_imu_tapped() · elyssa_imu_double_tapped()': 'if (elyssa_imu_tapped()) setLedColor(ELYSSA_BLUE);',
  'elyssa_imu_enable_freefall()': 'elyssa_imu_enable_freefall();',
  'elyssa_imu_fell()': 'if (elyssa_imu_fell()) setLedColor(ELYSSA_RED);',
  'elyssa_imu_enable_motion(sensitivity = 2)': 'elyssa_imu_enable_motion(2);',
  'elyssa_imu_moved()': 'if (elyssa_imu_moved()) setLedColor(ELYSSA_GREEN);',

  'elyssa_imu_start_steps()': 'elyssa_imu_start_steps();',
  'elyssa_imu_steps()': 'uint16_t n = elyssa_imu_steps();',
  'elyssa_imu_reset_steps()': 'elyssa_imu_reset_steps();',
  'elyssa_imu_wake_on_motion(sensitivity = 2)': 'elyssa_imu_wake_on_motion();\nesp_deep_sleep_start();',

  'IO0 … IO6': 'pinMode(IO0, OUTPUT);',
  BOOT_BUTTON: 'if (digitalRead(BOOT_BUTTON) == LOW) { }',
  BAT_SENSE: 'int mv = analogReadMilliVolts(BAT_SENSE) * 2;',
  'SDA · SCL': 'Wire.begin(SDA, SCL);',
  'CS · CLK · MOSI · MISO': 'SPI.begin(SCK, MISO, MOSI, SS);',
  'SD_CS · SD_SCK · SD_MOSI · SD_MISO': 'SPI.begin(SD_SCK, SD_MISO, SD_MOSI, SD_CS);',
  'PWM1 · PWM2 · PWM3': 'analogWrite(PWM1, 128);',
  'TX · RX': 'Serial1.begin(115200, SERIAL_8N1, RX, TX);',
};
