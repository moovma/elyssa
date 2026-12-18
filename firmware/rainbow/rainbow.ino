// Rainbow: all 8 Elyssa colours, one line each
// Rainbow: el 8 alwen mta3 Elyssa, kol loun fi star
// Project 03 · moovma.tn

void setup() {
  hello_elyssa();  // hello in Serial Monitor · ahla
}

void loop() {
  setLedColor(ELYSSA_RED);      // red · a7mer
  delay(400);
  setLedColor(ELYSSA_YELLOW);   // yellow = red + green · asfer
  delay(400);
  setLedColor(ELYSSA_GREEN);    // green · a5dher
  delay(400);
  setLedColor(ELYSSA_CYAN);     // cyan = green + blue · cyan
  delay(400);
  setLedColor(ELYSSA_BLUE);     // blue · azra9
  delay(400);
  setLedColor(ELYSSA_MAGENTA);  // magenta = red + blue · magenta
  delay(400);
  setLedColor(ELYSSA_WHITE);    // white = all three · abyedh
  delay(400);
  setLedColor(ELYSSA_OFF);      // off · taffi
  delay(400);
}
