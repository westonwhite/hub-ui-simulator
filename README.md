# Hub UI Simulator

Interactive browser simulator of Weston's ESP32 displays, for previewing and testing screens before an update ships.

Live: https://westonwhite.github.io/hub-ui-simulator/

- **Smitty's Dash** (Dad's 7-inch, 800x480, firmware v1.0.10): Main, Tracker, Wx, News, Stocks, Setup. Setup has Brightness, Auto Dim at Night (30% overlay) and Auto Screen Off at Night with adjustable windows.
- **TarponHub10** (10-inch, 1024x600, firmware 0.5.34-p19): all 13 tabs. System > Night opens the Night display panel (Brightness, Auto Dim at Night 5%, Auto Screen Off at Night).
- **Bathroom Mini** (TarponWeatherClock, Waveshare ESP32-C6-LCD-1.47, 172x320): MAIN, WIDE, KCLW and STOCKS views, auto-cycling about every 4 s; tap or BOOT steps views.
- **Tony's 7-inch Hub**: placeholder template.

The simulated clock slider drives dimming and screen-off. In the screen-off window a tap wakes the screen for 60 seconds.

Static site, no build step. Demo data only; no credentials, network addresses or personal addresses are included.
