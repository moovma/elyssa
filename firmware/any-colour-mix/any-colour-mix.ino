// Mix your own colours with setLedRGB(r, g, b)
// A3mel alwenek enti b setLedRGB(r, g, b)
// Project 04 · moovma.tn

void setup() {
  hello_elyssa();  // hello in Serial Monitor · ahla
}

void loop() {
  setLedRGB(255, 80, 0);   // orange: lots of red, a little green · bortgali
  delay(1000);
  setLedRGB(255, 0, 80);   // pink: red + a little blue · rose
  delay(1000);
  setLedRGB(120, 0, 255);  // purple: blue + some red · banafsaji
  delay(1000);
  setLedRGB(0, 150, 255);  // sky blue: blue + some green · azra9 sma
  delay(1000);
  setLedRGB(20, 20, 20);   // dim white: all three, low · abyedh dh3if
  delay(1000);
}
