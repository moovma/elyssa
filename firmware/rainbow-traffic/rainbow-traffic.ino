// Traffic light with Elyssa colours
// Dhaw a7mer b alwen Elyssa
// Project 03 · moovma.tn

void setup() {
  hello_elyssa();  // hello in Serial Monitor · ahla
}

void loop() {
  setLedColor(ELYSSA_RED);     // stop · o9ef
  delay(3000);                 // 3 seconds · 3 thawani
  setLedColor(ELYSSA_GREEN);   // go · emchi
  delay(3000);                 // 3 seconds · 3 thawani
  setLedColor(ELYSSA_YELLOW);  // get ready to stop · rod belek
  delay(1000);                 // 1 second · thanya
}
