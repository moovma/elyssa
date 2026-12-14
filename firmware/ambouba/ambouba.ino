// AMBOUBA: blink Elyssa's red LED
// AMBOUBA: na3mlou blink lel led l7amra mta3 Elyssa
// Project 01 · moovma.tn

void setup() {
  // runs once · yetna3mel mara barka
  hello_elyssa();            // hello in Serial Monitor · ahla
  pinMode(AMBOUBA, OUTPUT);  // red LED = output · l'AMBOUBA output
}

void loop() {
  // repeats forever · y3awed dima
  digitalWrite(AMBOUBA, HIGH);  // ON · ch3el l'AMBOUBA
  delay(500);                   // 500 ms · stanna chwaya
  digitalWrite(AMBOUBA, LOW);   // OFF · taffi l'AMBOUBA
  delay(500);                   // 500 ms · w 3awed
}
