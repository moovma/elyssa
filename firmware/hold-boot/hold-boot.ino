// Hold on: the longer you hold BOOT, the more the colour changes
// Chedd: kol ma tchedd BOOT akther, l'lawn ybaddel
// Project 09 · moovma.tn

void setup() {
  hello_elyssa();                      // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);  // button = input · l'bouton input
}

void loop() {
  int held = 0;                              // how long, in tenths of a second · 9addech chaddit
  while (digitalRead(BOOT_BUTTON) == LOW) {  // as long as BOOT is down · ma dem madghout
    held = held + 1;                         // one more tenth · 3achra o5ra
    if (held < 10) {
      setLedColor(ELYSSA_GREEN);             // under 1 s: green · a9al men 1 s
    } else if (held < 20) {
      setLedColor(ELYSSA_YELLOW);            // 1 to 2 s: yellow · bin 1 w 2 s
    } else {
      setLedColor(ELYSSA_RED);               // 2 s or more: red · 2 s w akther
    }
    delay(100);                              // a tenth of a second · 3achra men seconde
  }
  setLedColor(ELYSSA_OFF);                   // let go: off · na77it: taffi
}
