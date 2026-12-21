// Elyssa Link (hidden part of interactive projects, not shown on the website)
// Lets the project page see the BOOT button and the LEDs, over the same USB serial port, so the page can light up
// the block of code that is running ("live code"). Used only by projects with an input.
// Template: firmware/_link/elyssa_link.cpp. npm run firmware copies it into every sketch folder that has one,
// with ELYSSA_LINK_PROJECT set to the sketch name. Edit the template, not the copies.
//  board -> page  lines "@E {json}":  {"hi":"<project>"}  {"r":0-255,"g":0-255,"b":0-255,"btn":0|1[,"mode":n]}
//  "mode" is sent only when the sketch has a global  int mode  (e.g. light-quest), so the page can light the
//  block of the mode that is running. Read only, never changed.
//  page  -> board line  "@E ping" (asks for the hello again)
// It only reads the LED pins and the BOOT button; it never changes the student's code.
// Nothing leaves the user's computer: the page only shows it.
#include <Arduino.h>
#include "esp32-hal-periman.h"
#include "soc/gpio_reg.h"

#define ELYSSA_LINK_PROJECT "touch-switch"

// The sketch's own  int mode  if it has one (weak: sketches without it still build, and &mode is then null)
extern int mode __attribute__((weak));

static uint8_t ledLevel(uint8_t pin) {
  if (perimanGetPinBusType(pin) == ESP32_BUS_TYPE_LEDC) {  // setLedRGB() / analogWrite(): PWM duty
    uint32_t d = ledcRead(pin);
    return d > 255 ? 255 : (uint8_t)d;
  }
  // digitalWrite() / setLedColor(): output register (LED pins are 33, 38, 39 = GPIO_OUT1)
  uint32_t out = pin < 32 ? REG_READ(GPIO_OUT_REG) : REG_READ(GPIO_OUT1_REG);
  return (out >> (pin & 31)) & 1 ? 255 : 0;
}

static void handle(String line) {
  line.trim();
  if (!line.startsWith("@E ")) return;
  line = line.substring(3);
  if (line == "ping") {
    Serial.printf("@E {\"hi\":\"%s\"}\n", ELYSSA_LINK_PROJECT);
  }
}

static void linkTask(void *) {
  vTaskDelay(pdMS_TO_TICKS(1500));
  int lr = -1, lg = -1, lb = -1, lbtn = -1, lmode = -1;
  bool was = false;
  uint32_t lastHi = 0;
  String in;
  for (;;) {
    bool on = (bool)Serial;  // a page or monitor has the port open
    if (on) {
      if (!was || millis() - lastHi > 2000) {
        Serial.printf("@E {\"hi\":\"%s\"}\n", ELYSSA_LINK_PROJECT);
        lastHi = millis();
        lr = -1;  // resend the state
      }
      int r = ledLevel(LED_RED), g = ledLevel(LED_GREEN), b = ledLevel(LED_BLUE);
      int btn = digitalRead(BOOT_BUTTON) == LOW ? 1 : 0;
      int md = &mode ? mode : -1;
      if (r != lr || g != lg || b != lb || btn != lbtn || md != lmode) {
        if (md >= 0) Serial.printf("@E {\"r\":%d,\"g\":%d,\"b\":%d,\"btn\":%d,\"mode\":%d}\n", r, g, b, btn, md);
        else Serial.printf("@E {\"r\":%d,\"g\":%d,\"b\":%d,\"btn\":%d}\n", r, g, b, btn);
        lr = r; lg = g; lb = b; lbtn = btn; lmode = md;
      }
      while (Serial.available()) {
        char c = Serial.read();
        if (c == '\n') { handle(in); in = ""; }
        else if (in.length() < 64) in += c;
      }
    }
    was = on;
    vTaskDelay(pdMS_TO_TICKS(40));
  }
}

// Starts by itself: the project sketch needs no #include and no extra line.
static struct ElyssaLinkStart {
  ElyssaLinkStart() { xTaskCreatePinnedToCore(linkTask, "elyssa_link", 4096, nullptr, 1, nullptr, 1); }
} elyssaLinkStart;
