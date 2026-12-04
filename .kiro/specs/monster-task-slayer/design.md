# Design: Monster Task Slayer

## Architecture
Three static files, no build step:
- `index.html` — page structure: header (title, moon, slain counter, mute toggle), add-task form (title input, difficulty select, summon button), monster grid section, graveyard section, celebration banner.
- `style.css` — haunted night theme: dark purple/black gradient sky, glowing moon (CSS radial-gradient circle), animated fog (translucent blurred divs drifting), flying bats (CSS keyframe animation on emoji spans), pumpkin-orange (#ff7518) accents, monster card styles, hit shake animation, death animation (scale down + translateY float + fade), responsive grid.
- `app.js` — application logic.

## Data model
Task/monster object: `{ id, title, monster: {emoji, name}, hp, maxHp, slain: boolean, slainAt }`.
State: array of monsters + slainCount, serialized to localStorage key `monster-task-slayer-v1`.

## Components
- `MONSTERS`: array of {emoji, name} — ghost 👻, pumpkin 🎃, vampire 🧛, zombie 🧟, witch 🧙, skeleton 💀, spider 🕷️, bat 🦇.
- `SoundFX`: WebAudio helper. Lazily creates AudioContext on first user gesture. Functions: `slash()` (short noise burst + descending square blip), `death()` (descending minor arpeggio), `pop()` (short sine blip), `fanfare()` (ascending notes). Respects a `muted` flag persisted in localStorage.
- `render()`: re-renders monster grid and graveyard from state.
- Attack flow: click Attack → if hp>1, hp--, play slash, add `.hit` class briefly; if hp==1, mark slain, play death sound, animate, move to graveyard, check all-slain → show celebration + fanfare.
- Add flow: read title + difficulty (HP), pick random monster, push to state, play pop, save + render.

## Error handling
- Empty title: shake the input, do not add.
- localStorage unavailable: fall back to in-memory state.
