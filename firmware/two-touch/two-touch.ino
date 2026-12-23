// Two touches: IO0 turns the light on, IO3 turns it off
// Zouz pins: IO0 ycha3el, IO3 ytaffi
// Project 08 · moovma.tn

int calm0;  // IO0, hands off · IO0 bla mess
int calm3;  // IO3, hands off · IO3 bla mess

void setup() {
  hello_elyssa();           // hello in Serial Monitor · ahla
  touchRead(T0); touchRead(T3); delay(50);  // first readings are wrong: skip them · awel qis ghalet, ma na7sbouhch
  calm0 = touchRead(T0);    // measure IO0 · qis IO0
  calm3 = touchRead(T3);    // measure IO3 · qis IO3
}

void loop() {
  if (touchRead(T0) > calm0 + calm0 / 5) {  // IO0 touched: on · IO0 mmessous: ched
    setLedColor(ELYSSA_GREEN);
  }
  if (touchRead(T3) > calm3 + calm3 / 5) {  // IO3 touched: off · IO3 mmessous: taffi
    setLedColor(ELYSSA_OFF);
  }
  delay(50);
}
