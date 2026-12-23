// Touch switch: touch IO0 to turn the light on, touch again to turn it off
// Interrupteur b l'mess: mess IO0 ycha3el, mess marra o5ra ytaffi
// Project 07 · moovma.tn

int calm;          // the number when nobody touches · l'raqm ki 7add ma ymess
bool on = false;   // is the light on? · l'dhaw cha3el?

void setup() {
  hello_elyssa();          // hello in Serial Monitor · ahla
  touchRead(T0); delay(50);  // the first reading is wrong: skip it · awel qis ghalet, ma na7sbouhch
  calm = touchRead(T0);    // measure IO0, hands off · qis IO0, ma tmessouch
}

void loop() {
  if (touchRead(T0) > calm + calm / 5) {  // touched? · mmessous?
    on = !on;                             // flip: on <-> off · a9leb
    if (on) {
      setLedColor(ELYSSA_GREEN);          // on · cha3el
    } else {
      setLedColor(ELYSSA_OFF);            // off · taffi
    }
    while (touchRead(T0) > calm + calm / 5) {}  // wait until you let go · stanna tna77i sob3ek
    delay(100);
  }
}
