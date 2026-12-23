// Both or one: BOOT and touch together
// Ezzouz walla wa7ed: BOOT w l'mess ma3 ba3dhhom
// Project 10 · moovma.tn

int calm;  // IO0, hands off · IO0 bla mess

void setup() {
  hello_elyssa();                      // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);  // button = input · l'bouton input
  touchRead(T0); delay(50);  // the first reading is wrong: skip it · awel qis ghalet, ma na7sbouhch
  calm = touchRead(T0);                // measure IO0 · qis IO0
}

void loop() {
  bool pressed = digitalRead(BOOT_BUTTON) == LOW;  // BOOT pressed? · BOOT madghout?
  bool touched = touchRead(T0) > calm + calm / 5;  // IO0 touched? · IO0 mmessous?

  if (pressed && touched) {          // && = both · ezzouz
    setLedColor(ELYSSA_WHITE);
  } else if (pressed || touched) {   // || = one of them · wa7ed menhom
    setLedColor(ELYSSA_BLUE);
  } else {
    setLedColor(ELYSSA_OFF);         // neither · 7atta wa7ed
  }
  delay(50);
}
