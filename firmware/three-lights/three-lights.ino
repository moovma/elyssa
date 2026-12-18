// Three lights: red, green and blue, one by one
// Tlata alwen: a7mer, a5dher w azra9, wa7ed wa7ed
// Project 02 · moovma.tn

void setup() {
  // runs once · yetna3mel mara barka
  hello_elyssa();              // hello in Serial Monitor · ahla
  pinMode(LED_RED, OUTPUT);    // red = output · l'a7mer output
  pinMode(LED_GREEN, OUTPUT);  // green = output · l'a5dher output
  pinMode(LED_BLUE, OUTPUT);   // blue = output · l'azra9 output
}

void loop() {
  // repeats forever · y3awed dima
  digitalWrite(LED_RED, HIGH);    // red ON · ch3el l'a7mer
  delay(500);                     // 500 ms · stanna chwaya
  digitalWrite(LED_RED, LOW);     // red OFF · taffi l'a7mer

  digitalWrite(LED_GREEN, HIGH);  // green ON · ch3el l'a5dher
  delay(500);                     // 500 ms · stanna chwaya
  digitalWrite(LED_GREEN, LOW);   // green OFF · taffi l'a5dher

  digitalWrite(LED_BLUE, HIGH);   // blue ON · ch3el l'azra9
  delay(500);                     // 500 ms · stanna chwaya
  digitalWrite(LED_BLUE, LOW);    // blue OFF · taffi l'azra9
}
