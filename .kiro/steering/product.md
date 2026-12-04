# Product Steering: Monster Task Slayer

Monster Task Slayer is a Halloween-themed, single-page task manager built for the Kiroween 2026 hackathon (Costume Contest category).

Core concept:
- Every task the user adds spawns a monster (ghost, pumpkin, vampire, zombie, witch, etc.) with hit points.
- Completing a task "slays" the monster with an animated attack effect and a WebAudio sound.
- The whole UI is a dark, spooky Halloween scene: haunted-house gradient sky, full moon, fog, bats, jack-o'-lantern accents.

Tech constraints:
- Pure static site: index.html, style.css, app.js. No build step, no frameworks, no external network assets (all art is CSS/emoji/SVG inline).
- State persists in localStorage.
- Sound is generated with the WebAudio API only (no audio files).
- Must run by simply opening index.html or serving the folder statically.
