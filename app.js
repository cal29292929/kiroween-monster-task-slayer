'use strict';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'monster-task-slayer-v1';

const MONSTERS = [
  { emoji: '👻', name: 'Ghost' },
  { emoji: '🎃', name: 'Pumpkin' },
  { emoji: '🧛', name: 'Vampire' },
  { emoji: '🧟', name: 'Zombie' },
  { emoji: '🧙', name: 'Witch' },
  { emoji: '💀', name: 'Skeleton' },
  { emoji: '🕷️', name: 'Spider' },
  { emoji: '🦇', name: 'Bat' },
];

// ─── State ────────────────────────────────────────────────────────────────────

let state = {
  monsters: [],   // array of monster objects
  slainCount: 0,
  muted: false,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = Object.assign(state, parsed);
    }
  } catch (_) {
    // localStorage unavailable — stay with in-memory state
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {
    // ignore
  }
}

// ─── WebAudio SoundFX ─────────────────────────────────────────────────────────

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

const SoundFX = {
  /** Short sine blip — task added */
  pop() {
    if (state.muted) return;
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  },

  /** Noise burst + descending square blip — attack */
  slash() {
    if (state.muted) return;
    const ctx = getAudioCtx();
    const now = ctx.currentTime;

    // Noise burst
    const bufLen = ctx.sampleRate * 0.08;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.8;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.1);

    // Descending square blip
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
    oscGain.gain.setValueAtTime(0.15, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now + 0.03);
    osc.stop(now + 0.18);
  },

  /** Descending minor arpeggio — monster dies */
  death() {
    if (state.muted) return;
    const ctx = getAudioCtx();
    const notes = [494, 440, 370, 294]; // B4 A4 F#4 D4
    const stepTime = 0.1;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      const t = ctx.currentTime + i * stepTime;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + stepTime);
      osc.start(t);
      osc.stop(t + stepTime + 0.05);
    });
  },

  /** Ascending ascending fanfare — all monsters slain */
  fanfare() {
    if (state.muted) return;
    const ctx = getAudioCtx();
    // C4 E4 G4 C5 E5 G5 C6
    const notes = [261, 329, 392, 523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      const t = ctx.currentTime + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  },
};

// ─── Render ───────────────────────────────────────────────────────────────────

function render() {
  const grid = document.getElementById('monster-grid');
  const graveyardList = document.getElementById('graveyard-list');

  const active = state.monsters.filter(m => !m.slain);
  const slain  = state.monsters.filter(m => m.slain);

  // Update score
  document.querySelector('#score-slain strong').textContent = state.slainCount;
  document.querySelector('#score-remaining strong').textContent = active.length;

  // Monster grid
  grid.innerHTML = '';
  if (active.length === 0) {
    const hint = document.createElement('p');
    hint.className = 'empty-hint';
    hint.textContent = 'No monsters yet. Summon one above! 👆';
    grid.appendChild(hint);
  } else {
    active.forEach(m => grid.appendChild(buildCard(m)));
  }

  // Graveyard
  graveyardList.innerHTML = '';
  if (slain.length === 0) {
    const hint = document.createElement('p');
    hint.className = 'empty-hint';
    hint.textContent = 'No souls claimed… yet.';
    graveyardList.appendChild(hint);
  } else {
    slain.forEach(m => {
      const entry = document.createElement('div');
      entry.className = 'grave-entry';
      entry.innerHTML = `<span class="g-emoji">${m.monster.emoji}</span><span>${m.monster.name} · ${escHtml(m.title)}</span>`;
      graveyardList.appendChild(entry);
    });
  }

  // Mute button
  const muteBtn = document.getElementById('mute-btn');
  muteBtn.textContent = state.muted ? '🔇' : '🔊';
  muteBtn.classList.toggle('muted', state.muted);

  // Celebration
  const hasActive = state.monsters.some(m => !m.slain);
  const hasAny    = state.monsters.length > 0;
  document.getElementById('celebration').classList.toggle(
    'hidden',
    !(hasAny && !hasActive)
  );
}

function buildCard(monster) {
  const card = document.createElement('div');
  card.className = 'monster-card';
  card.dataset.id = monster.id;

  const hpPct = Math.round((monster.hp / monster.maxHp) * 100);

  card.innerHTML = `
    <span class="monster-emoji">${monster.monster.emoji}</span>
    <span class="monster-name">${escHtml(monster.monster.name)}</span>
    <span class="monster-title">${escHtml(monster.title)}</span>
    <div class="hp-bar-wrap">
      <div class="hp-bar" style="width:${hpPct}%"></div>
    </div>
    <span class="hp-text">HP: ${monster.hp} / ${monster.maxHp}</span>
    <div class="card-actions">
      <button class="btn-attack" data-id="${monster.id}">⚔️ Attack</button>
      <button class="btn-delete" data-id="${monster.id}" title="Delete task">🗑</button>
    </div>
  `;

  card.querySelector('.btn-attack').addEventListener('click', () => handleAttack(monster.id));
  card.querySelector('.btn-delete').addEventListener('click', () => handleDelete(monster.id));

  return card;
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Event Handlers ───────────────────────────────────────────────────────────

function handleAdd(e) {
  e.preventDefault();
  const input = document.getElementById('task-input');
  const title = input.value.trim();

  if (!title) {
    // Shake input
    input.classList.remove('shake');
    void input.offsetWidth; // force reflow to restart animation
    input.classList.add('shake');
    input.addEventListener('animationend', () => input.classList.remove('shake'), { once: true });
    return;
  }

  const difficulty = parseInt(document.getElementById('difficulty-select').value, 10);
  const monsterType = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];

  const monster = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title,
    monster: monsterType,
    hp: difficulty,
    maxHp: difficulty,
    slain: false,
    slainAt: null,
  };

  state.monsters.push(monster);
  saveState();

  SoundFX.pop();
  input.value = '';
  render();
}

function handleAttack(id) {
  const monster = state.monsters.find(m => m.id === id);
  if (!monster || monster.slain) return;

  if (monster.hp > 1) {
    monster.hp--;
    saveState();
    SoundFX.slash();

    // Hit animation
    const card = document.querySelector(`.monster-card[data-id="${id}"]`);
    if (card) {
      card.classList.remove('hit');
      void card.offsetWidth;
      card.classList.add('hit');
      card.addEventListener('animationend', () => card.classList.remove('hit'), { once: true });

      // Update HP bar without full re-render
      const hpBar  = card.querySelector('.hp-bar');
      const hpText = card.querySelector('.hp-text');
      const hpPct  = Math.round((monster.hp / monster.maxHp) * 100);
      if (hpBar)  hpBar.style.width = hpPct + '%';
      if (hpText) hpText.textContent = `HP: ${monster.hp} / ${monster.maxHp}`;
    }
  } else {
    // Final blow — slay
    monster.hp = 0;
    monster.slain = true;
    monster.slainAt = Date.now();
    state.slainCount++;
    saveState();
    SoundFX.death();

    const card = document.querySelector(`.monster-card[data-id="${id}"]`);
    if (card) {
      card.classList.add('dying');
      card.addEventListener('animationend', () => {
        render();
        // Check all slain
        const anyActive = state.monsters.some(m => !m.slain);
        if (!anyActive && state.monsters.length > 0) {
          SoundFX.fanfare();
        }
      }, { once: true });
    } else {
      render();
    }
  }
}

function handleDelete(id) {
  state.monsters = state.monsters.filter(m => m.id !== id);
  saveState();
  render();
}

function handleMute() {
  state.muted = !state.muted;
  saveState();
  render();
  if (!state.muted) SoundFX.pop(); // confirm sound is on
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

function init() {
  loadState();

  document.getElementById('add-form').addEventListener('submit', handleAdd);
  document.getElementById('mute-btn').addEventListener('click', handleMute);

  render();
}

document.addEventListener('DOMContentLoaded', init);
