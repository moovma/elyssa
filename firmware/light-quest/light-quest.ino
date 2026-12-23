// Light quest: projects 01 to 10 in one sketch
// Light quest: el projets 01 hatta 10 fi sketch wa7ed
// Press BOOT to go to the next mode · odhghot BOOT bech temchi lel mode eli ba3dou
// Light & button 11 · moovma.tn

int mode = 0;          // which mode is running · ama mode ye5dem tawa
const int MODES = 6;   // AMBOUBA, three lights, rainbow, breathing, your colour, touch
int calm0;             // IO0, hands off · IO0 bla mess
int calm3;             // IO3, hands off · IO3 bla mess

// true once per press of BOOT · true mara wa7da f kol dhaghta
bool pressed() {
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50);                                  // ignore the bounce
    while (digitalRead(BOOT_BUTTON) == LOW) {}  // wait until you let go
    delay(50);
    return true;
  }
  return false;
}

// wait ms milliseconds, but stop early if BOOT is pressed
// stanna ms, ama o9ef ken dhghatt 3la BOOT
bool wait(int ms) {
  for (int t = 0; t < ms; t += 10) {
    if (pressed()) {
      mode = (mode + 1) % MODES;   // next mode, after the last one back to 0
      setLedColor(ELYSSA_OFF);
      Serial.print("Mode ");
      Serial.println(mode + 1);
      return true;
    }
    delay(10);
  }
  return false;
}

void setup() {
  hello_elyssa();                      // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);  // project 05
  setLedColor(ELYSSA_OFF);             // sets the 3 LED pins up · y7adher el 3 pins
  touchRead(T0); touchRead(T3); delay(50);  // first readings are wrong: skip them · awel qis ghalet, ma na7sbouhch
  calm0 = touchRead(T0);               // project 06: measure IO0 · qis IO0
  calm3 = touchRead(T3);               // project 08: measure IO3 · qis IO3
  Serial.println("Mode 1");
}

void loop() {
  if (mode == 0) {                      // project 01: AMBOUBA blinks
    digitalWrite(AMBOUBA, HIGH);
    if (wait(500)) return;
    digitalWrite(AMBOUBA, LOW);
    if (wait(500)) return;

  } else if (mode == 1) {               // project 02: three lights
    digitalWrite(LED_RED, HIGH);   if (wait(400)) return;
    digitalWrite(LED_RED, LOW);
    digitalWrite(LED_GREEN, HIGH); if (wait(400)) return;
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_BLUE, HIGH);  if (wait(400)) return;
    digitalWrite(LED_BLUE, LOW);

  } else if (mode == 2) {               // project 03: rainbow
    ElyssaColor rainbow[] = { ELYSSA_RED, ELYSSA_YELLOW, ELYSSA_GREEN, ELYSSA_CYAN,
                              ELYSSA_BLUE, ELYSSA_MAGENTA, ELYSSA_WHITE };
    for (int i = 0; i < 7; i++) {
      setLedColor(rainbow[i]);
      if (wait(400)) return;
    }

  } else if (mode == 3) {               // project 04: breathing
    for (int b = 0; b <= 255; b += 5) { setLedRGB(b, 0, b / 3); if (wait(20)) return; }
    for (int b = 255; b >= 0; b -= 5) { setLedRGB(b, 0, b / 3); if (wait(20)) return; }

  } else if (mode == 4) {               // mode 5: your own colour (project 04)
    setLedRGB(255, 80, 0);              // orange · bortgali
    wait(100);

  } else {                              // mode 6: touch (projects 06 to 10)
    bool a = touchRead(T0) > calm0 + calm0 / 5;  // IO0 touched? · IO0 mmessous?
    bool b = touchRead(T3) > calm3 + calm3 / 5;  // IO3 touched? · IO3 mmessous?
    if (a && b) setLedColor(ELYSSA_WHITE);       // both · ezzouz
    else if (a) setLedColor(ELYSSA_CYAN);        // only IO0 · ken IO0
    else if (b) setLedColor(ELYSSA_MAGENTA);     // only IO3 · ken IO3
    else setLedColor(ELYSSA_OFF);                // none · 7atta wa7ed
    wait(50);
  }
}
