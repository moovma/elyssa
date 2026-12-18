// The Arduino classic: blink LED_BUILTIN (green on Elyssa)
// L'classique mta3 Arduino: LED_BUILTIN (a5dher fi Elyssa)
// Project 02 · moovma.tn

void setup() {
  hello_elyssa();                // hello in Serial Monitor · ahla
  pinMode(LED_BUILTIN, OUTPUT);  // built-in LED = output · l'led output
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // ON · ch3el
  delay(1000);                      // 1 second · stanna ta9a
  digitalWrite(LED_BUILTIN, LOW);   // OFF · taffi
  delay(1000);                      // 1 second · w 3awed
}
