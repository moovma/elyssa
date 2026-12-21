// Motion numbers: spin and warmth
// Ar9am l'7araka: dawaran w s5ana
// Project 07 · moovma.tn

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);           // stop here · o9ef houni
  }
}

void loop() {
  float spin = elyssa_imu_gyro_z();       // turning speed, degrees per second · sor3et d'dawaran
  float warm = elyssa_imu_temperature();  // sensor temperature, °C · s5anet l'capteur
  Serial.printf("spin:%.1f warm:%.1f\n", spin, warm);
  delay(100);
}
