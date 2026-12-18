// Press me: each press of BOOT shows the next colour
// Odhghot 3lia: kol dhaghta loun jdid
// Project 05 · moovma.tn

ElyssaColor colors[] = {  // the 8 colours, in order · el 8 alwen
  ELYSSA_OFF, ELYSSA_RED, ELYSSA_YELLOW, ELYSSA_GREEN,
  ELYSSA_CYAN, ELYSSA_BLUE, ELYSSA_MAGENTA, ELYSSA_WHITE
};
int now = 0;  // which colour is on · ama loun tawa

void setup() {
  hello_elyssa();                      // hello in Serial Monitor · ahla
  pinMode(BOOT_BUTTON, INPUT_PULLUP);  // button = input · l'bouton input
}

void loop() {
  if (digitalRead(BOOT_BUTTON) == LOW) {  // pressed · tdhghat
    now = now + 1;                        // next colour · loun jdid
    if (now > 7) now = 0;                 // after white, back to off · nerj3ou lel bdeya
    setLedColor(colors[now]);
    Serial.println(now);                  // show the number · warri l'noumrou
    delay(50);                            // ignore the bounce · bouncing
    while (digitalRead(BOOT_BUTTON) == LOW) {}  // wait until you let go · stanna tna77i sob3ek
    delay(50);
  }
}
