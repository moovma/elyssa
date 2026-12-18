// Press me: hold the BOOT button to light the LED
// Odhghot 3lia: chedd l'bouton BOOT bech tech3el l'led
// Project 05 · moovma.tn

void setup() {
  hello_elyssa();                      // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);  // button = input · l'bouton input
}

void loop() {
  if (digitalRead(BOOT_BUTTON) == LOW) {  // pressed? · madghout?
    setLedColor(ELYSSA_GREEN);            // yes: green · ey: a5dher
  } else {
    setLedColor(ELYSSA_OFF);              // no: off · le: taffi
  }
}
