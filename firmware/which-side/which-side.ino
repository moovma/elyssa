// Which side is up? A colour for each side of Elyssa
// Ena jiha l'fou9? Lawn l'kol jiha
// Project 08 · moovma.tn

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);           // stop here · o9ef houni
  }
}

void loop() {
  ElyssaOrientation side = elyssa_imu_orientation();  // which side faces up · ena jiha l'fou9

  if (side == ELYSSA_FACE_UP) {
    setLedColor(ELYSSA_GREEN);          // flat, parts up · ta7t, l'pieces l'fou9
  } else if (side == ELYSSA_FACE_DOWN) {
    setLedColor(ELYSSA_RED);            // upside down · ma9loub
  } else if (side == ELYSSA_X_UP) {
    setLedColor(ELYSSA_BLUE);           // standing on one edge · wa9ef 3la jnab
  } else if (side == ELYSSA_X_DOWN) {
    setLedColor(ELYSSA_YELLOW);         // the other edge · l'jnab le5or
  } else if (side == ELYSSA_Y_UP) {
    setLedColor(ELYSSA_MAGENTA);        // standing on one end · wa9ef 3la rass
  } else if (side == ELYSSA_Y_DOWN) {
    setLedColor(ELYSSA_CYAN);           // the other end · r-rass le5or
  } else {
    setLedColor(ELYSSA_OFF);            // between two sides · bin jihtin
  }

  Serial.printf("pitch %.0f  roll %.0f\n", elyssa_imu_pitch(), elyssa_imu_roll());  // tilt in degrees · l'mayla
  delay(100);
}
