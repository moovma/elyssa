// Tap tap: tap Elyssa to change the colour
// Do99 do99: do99 3la Elyssa bech ybaddel l'lawn
// Project 09 · moovma.tn

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);           // stop here · o9ef houni
  }
  elyssa_imu_enable_tap();              // listen for taps · esma3 d'do99
}

void loop() {
  if (elyssa_imu_double_tapped()) {     // two taps? · do99tin?
    Serial.println("Double tap!");
    setLedColor(ELYSSA_BLUE);           // blue · azre9
  } else if (elyssa_imu_tapped()) {     // one tap? · do99a wa7da?
    Serial.println("Tap");
    setLedColor(ELYSSA_GREEN);          // green · a5dher
  }
  delay(2);                             // check often · thabbet barcha
}
