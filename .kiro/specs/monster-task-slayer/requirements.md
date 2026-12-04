# Requirements: Monster Task Slayer

## Introduction
A Halloween-themed single-page task manager. Each task is a monster; completing tasks slays monsters with animation and sound. Built for Kiroween 2026, Costume Contest category.

## Requirements

### Requirement 1: Task management
- The user can add a task with a title via an input field and button (Enter key also works).
- The user can delete a task.
- Tasks persist in localStorage across reloads.

### Requirement 2: Monsters
- Each added task spawns a monster card with a random monster type (ghost, pumpkin, vampire, zombie, witch, skeleton, spider) shown as a large emoji plus a name.
- Each monster has HP (1-3 based on a difficulty select: Easy=1, Normal=2, Hard=3).
- Clicking "Attack" (or the complete button) reduces HP with a hit animation and a WebAudio slash sound.
- When HP reaches 0, the monster is slain: a death animation (fade/shrink with ghost float-up) and a victory sound play, and the slain counter increases.

### Requirement 3: Halloween presentation (Costume Contest)
- Dark haunted UI: night gradient background, glowing full moon, drifting fog, flying bat animation, pumpkin-orange accent color.
- A score header shows "Monsters Slain" count and remaining monsters.
- A "Graveyard" section lists slain monsters.
- When all monsters are slain, a celebratory message appears with a fanfare sound.

### Requirement 4: Sound
- All sounds are synthesized with WebAudio API (no audio files): attack slash, monster death, add-task pop, victory fanfare.
- A mute toggle is provided.

### Requirement 5: Static and self-contained
- Only index.html, style.css, app.js. No external resources (no CDN, no web fonts, no images).
