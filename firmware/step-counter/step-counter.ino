// Step counter: Elyssa counts your steps
// 3addad l'khatwat: Elyssa t3idd khatwatek
// Project 10 · moovma.tn

uint16_t last = 0;  // steps shown last time · l'khatwat l'e5rin

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);   // BOOT = start again · BOOT = 3awed
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);           // stop here · o9ef houni
  }
  elyssa_imu_start_steps();             // turn on the step counter · ched l'3addad
  elyssa_imu_reset_steps();             // start from 0 · ebda mel 0
}

void loop() {
  uint16_t steps = elyssa_imu_steps();  // steps so far · l'khatwat l'ken
  if (steps != last) {                  // a new step? · khatwa jdida?
    Serial.println(steps);
    setLedColor(ELYSSA_GREEN);          // short green blink · a5dher chwaya
    delay(60);
    setLedColor(ELYSSA_OFF);
    last = steps;
  }

  if (digitalRead(BOOT_BUTTON) == LOW) {  // BOOT pressed? · BOOT madghout?
    elyssa_imu_reset_steps();             // back to 0 · rja3 l 0
    last = 0;
    Serial.println(0);
    setLedColor(ELYSSA_BLUE);             // blue = new start · azre9 = bdeya jdida
    delay(300);
    setLedColor(ELYSSA_OFF);
  }
  delay(100);
}
