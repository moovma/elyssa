// Motion numbers: read Elyssa's motion sensor
// Ar9am l'7araka: aqra l'capteur mta3 Elyssa
// Project 07 · moovma.tn

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);           // stop here · o9ef houni
  }
}

void loop() {
  float x = elyssa_imu_accel_x();       // left / right · ysar / ymin
  float y = elyssa_imu_accel_y();       // front / back · 9oddem / teli
  float z = elyssa_imu_accel_z();       // up / down · fou9 / ta7t
  Serial.printf("x:%.2f y:%.2f z:%.2f\n", x, y, z);  // in g · b l'g
  delay(100);
}
