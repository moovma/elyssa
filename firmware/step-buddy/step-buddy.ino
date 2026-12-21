// Step buddy: steps, touch and sides in one sketch
// Sa7bek l'khatwat: l'khatwat, l'mess w l'jnoub f sketch wa7ed
// Project 12 · moovma.tn

const int GOAL = 100;  // your step goal · l'hadaf mte3ek
int calm;              // touch number, hands off · raqm l'mess bla mess
int mode = 0;          // 0 walk, 1 show, 2 sleep · 0 mchi, 1 warri, 2 rgued
uint16_t last = 0;     // steps seen last time · l'khatwat l'e5rin

void setup() {
  hello_elyssa();                       // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);   // BOOT = start again · BOOT = 3awed
  if (!elyssa_imu_begin()) {            // start the motion sensor · ched l'capteur
    Serial.println("Motion sensor not found");
    while (true) delay(1000);
  }
  elyssa_imu_start_steps();             // step counter on · l'3addad ye5dem
  elyssa_imu_reset_steps();             // from 0 · mel 0
  calm = touchRead(T0);                 // measure IO0, hands off · qis IO0
}

void loop() {
  uint16_t steps = elyssa_imu_steps();

  // pick the mode · e5tar l'mode
  if (elyssa_imu_orientation() == ELYSSA_FACE_DOWN) mode = 2;  // face down: sleep · ma9loub: rgued
  else if (touchRead(T0) > calm + calm / 5) mode = 1;           // IO0 touched: show · mmessous: warri
  else mode = 0;                                                // else: walk · sinon: mchi

  if (mode == 0) {                      // walk: a blink for each step · mchi: ghamza l'kol khatwa
    if (steps != last) {
      Serial.println(steps);
      setLedColor(ELYSSA_GREEN);
      delay(60);
      last = steps;
    }
    setLedColor(ELYSSA_OFF);
  } else if (mode == 1) {               // show: red far, green at the goal · a7mer b3id, a5dher wselt
    int done = min((int)steps, GOAL) * 255 / GOAL;
    setLedRGB(255 - done, done, 0);
  } else {                              // sleep: LED off · rgued: taffi
    setLedColor(ELYSSA_OFF);
  }

  if (digitalRead(BOOT_BUTTON) == LOW) {  // BOOT: start again · 3awed
    elyssa_imu_reset_steps();
    last = 0;
    Serial.println(0);
  }
  delay(50);
}
