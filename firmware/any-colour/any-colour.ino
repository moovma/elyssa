// Breathing light: fade the red LED in and out
// Dhaw yetnaffes: l'a7mer yech3el w yetfa bechwaya
// Project 04 · moovma.tn

void setup() {
  hello_elyssa();  // hello in Serial Monitor · ahla
}

void loop() {
  for (int b = 0; b <= 255; b++) {  // brighter · y9wa bechwaya
    setLedRGB(b, 0, 0);             // red = b, green = 0, blue = 0
    delay(4);                       // 4 ms per step · stanna chwaya
  }
  for (int b = 255; b >= 0; b--) {  // dimmer · yedh3af bechwaya
    setLedRGB(b, 0, 0);
    delay(4);
  }
}
