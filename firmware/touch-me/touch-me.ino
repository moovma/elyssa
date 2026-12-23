// Touch me: touch IO0 and the LED lights up
// Mess IO0 w l'led tech3el
// Project 06 · moovma.tn

int calm;  // the number when nobody touches · l'raqm ki 7add ma ymess

void setup() {
  hello_elyssa();          // hello in Serial Monitor · ahla
  touchRead(T0); delay(50);  // the first reading is wrong: skip it · awel qis ghalet, ma na7sbouhch
  calm = touchRead(T0);    // measure IO0, hands off · qis IO0, ma tmessouch
}

void loop() {
  int now = touchRead(T0);         // read the touch pin · aqra pin l'mess
  Serial.println(now);             // see the number · chouf l'raqm
  if (now > calm + calm / 5) {     // 20% higher = touched · akther b 20% = mmessous
    setLedColor(ELYSSA_GREEN);     // touched: green · mmessous: a5dher
  } else {
    setLedColor(ELYSSA_OFF);       // not touched: off · mouch mmessous: taffi
  }
  delay(50);
}
