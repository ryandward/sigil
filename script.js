/* ============================================
   SIGIL — Tarot & Journal
   ============================================
   State is declared via data-attributes.
   JS manages data; exceptions.css maps data to visuals.
   ============================================ */

const MAJOR_ARCANA = [
  { numeral: '0',     name: 'The Fool',            upright: 'New beginnings, innocence, spontaneity',         reversed: 'Recklessness, fear of the unknown, holding back' },
  { numeral: 'I',     name: 'The Magician',         upright: 'Willpower, manifestation, resourcefulness',      reversed: 'Manipulation, untapped talent, poor planning' },
  { numeral: 'II',    name: 'The High Priestess',   upright: 'Intuition, the unconscious, inner knowledge',    reversed: 'Secrets withheld, disconnected from intuition' },
  { numeral: 'III',   name: 'The Empress',           upright: 'Abundance, nurturing, fertility, nature',        reversed: 'Dependence, smothering, creative block' },
  { numeral: 'IV',    name: 'The Emperor',            upright: 'Authority, structure, stability, leadership',    reversed: 'Rigidity, tyranny, lack of discipline' },
  { numeral: 'V',     name: 'The Hierophant',        upright: 'Tradition, spiritual wisdom, conformity',        reversed: 'Rebellion, subversiveness, new approaches' },
  { numeral: 'VI',    name: 'The Lovers',             upright: 'Union, partnership, choices, alignment',         reversed: 'Disharmony, imbalance, misalignment of values' },
  { numeral: 'VII',   name: 'The Chariot',            upright: 'Determination, willpower, triumph, control',     reversed: 'Lack of direction, aggression, powerlessness' },
  { numeral: 'VIII',  name: 'Strength',               upright: 'Courage, patience, inner strength, compassion',  reversed: 'Self-doubt, weakness, raw emotion' },
  { numeral: 'IX',    name: 'The Hermit',             upright: 'Solitude, soul-searching, inner guidance',       reversed: 'Isolation, loneliness, withdrawal' },
  { numeral: 'X',     name: 'Wheel of Fortune',      upright: 'Cycles, destiny, turning points, luck',          reversed: 'Resistance to change, bad luck, broken cycles' },
  { numeral: 'XI',    name: 'Justice',                upright: 'Fairness, truth, law, cause and effect',         reversed: 'Dishonesty, unfairness, lack of accountability' },
  { numeral: 'XII',   name: 'The Hanged Man',        upright: 'Surrender, letting go, new perspective',         reversed: 'Resistance, stalling, indecision' },
  { numeral: 'XIII',  name: 'Death',                  upright: 'Transformation, endings, transition, release',   reversed: 'Fear of change, stagnation, resisting the inevitable' },
  { numeral: 'XIV',   name: 'Temperance',            upright: 'Balance, moderation, patience, purpose',         reversed: 'Imbalance, excess, lack of long-term vision' },
  { numeral: 'XV',    name: 'The Devil',              upright: 'Bondage, materialism, shadow self',              reversed: 'Release, breaking free, reclaiming power' },
  { numeral: 'XVI',   name: 'The Tower',              upright: 'Upheaval, sudden change, revelation, chaos',     reversed: 'Avoidance of disaster, fear of change' },
  { numeral: 'XVII',  name: 'The Star',               upright: 'Hope, renewal, serenity, inspiration',           reversed: 'Despair, disconnection, lack of faith' },
  { numeral: 'XVIII', name: 'The Moon',               upright: 'Illusion, intuition, the unconscious, fear',     reversed: 'Clarity, release of fear, repressed emotion' },
  { numeral: 'XIX',   name: 'The Sun',                upright: 'Joy, success, vitality, positivity',             reversed: 'Temporary sadness, lack of clarity' },
  { numeral: 'XX',    name: 'Judgement',              upright: 'Rebirth, reflection, reckoning, absolution',     reversed: 'Self-doubt, refusal of self-examination' },
  { numeral: 'XXI',   name: 'The World',              upright: 'Completion, accomplishment, wholeness, travel',  reversed: 'Incompletion, stagnation, lack of closure' },
];

// --- State ---
let currentSpreadType = 'three';
let currentSpread = [];
let flippedCount = 0;
let hasDrawn = false;

// --- DOM ---
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const spreadEl = $('#spread');
const drawBtn = $('#drawBtn');
const journalBtn = $('#journalBtn');
const themeToggle = $('#themeToggle');
const journalDate = $('#journalDate');
const journalCards = $('#journalCards');
const journalText = $('#journalText');
const saveBtn = $('#saveBtn');
const journalHistory = $('#journalHistory');

// --- Theme ---
function initTheme() {
  const saved = localStorage.getItem('sigil-theme');
  if (saved) {
    document.documentElement.dataset.theme = saved;
  } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.dataset.theme = 'light';
  }
}

function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('sigil-theme', next);
}

// --- Spread Type ---
function setSpreadType(type) {
  currentSpreadType = type;
  spreadEl.dataset.spread = type;

  // State via data-active (exception layer)
  $$('.spread-type').forEach(btn => {
    if (btn.dataset.type === type) {
      btn.setAttribute('data-active', '');
    } else {
      btn.removeAttribute('data-active');
    }
  });

  drawBtn.textContent = hasDrawn ? 'Shuffle & Redraw' : 'Draw Cards';
  if (type === 'single') {
    drawBtn.textContent = hasDrawn ? 'Shuffle & Redraw' : 'Draw a Card';
  }

  if (hasDrawn) {
    resetSpread();
  }
}

// --- Shuffle ---
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- Draw ---
function drawCards() {
  const count = currentSpreadType === 'single' ? 1 : 3;
  const deck = shuffle(MAJOR_ARCANA);
  currentSpread = deck.slice(0, count).map(card => ({
    ...card,
    isReversed: Math.random() < 0.28,
  }));

  flippedCount = 0;
  hasDrawn = true;

  drawBtn.textContent = 'Shuffle & Redraw';
  journalBtn.classList.add('hidden');

  const slots = $$('.card-slot');
  slots.forEach((slot, i) => {
    const card = slot.querySelector('.card');

    // Clear all state
    card.removeAttribute('data-flipped');
    slot.removeAttribute('data-dealt');
    slot.removeAttribute('data-empty');

    if (i < count) {
      slot.style.setProperty('--deal-delay', `${i * 180}ms`);

      // Double-rAF to trigger animation from clean state
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          slot.setAttribute('data-dealt', '');
        });
      });

      const front = card.querySelector('.card-front');
      populateCardFront(front, currentSpread[i]);
    } else {
      slot.setAttribute('data-empty', '');
    }
  });

  updateJournalMeta();
}

function populateCardFront(el, card) {
  el.innerHTML = `
    <div class="card-content" ${card.isReversed ? 'data-reversed' : ''}>
      <span class="card-numeral">${card.numeral}</span>
      <div class="card-divider"></div>
      <span class="card-name">${card.name}</span>
      <p class="card-meaning">${card.isReversed ? card.reversed : card.upright}</p>
    </div>
  `;
}

function resetSpread() {
  hasDrawn = false;
  currentSpread = [];
  flippedCount = 0;

  $$('.card-slot').forEach(slot => {
    slot.removeAttribute('data-dealt');
    slot.setAttribute('data-empty', '');
    slot.querySelector('.card').removeAttribute('data-flipped');
  });

  journalBtn.classList.add('hidden');
  drawBtn.textContent = currentSpreadType === 'single' ? 'Draw a Card' : 'Draw Cards';
}

// --- Flip ---
function flipCard(cardEl) {
  if (cardEl.hasAttribute('data-flipped')) return;
  if (!hasDrawn) return;

  const slot = cardEl.closest('.card-slot');
  const slotIndex = $$('.card-slot').indexOf(slot);
  if (slotIndex >= currentSpread.length) return;

  cardEl.setAttribute('data-flipped', '');
  flippedCount++;

  const expectedCount = currentSpreadType === 'single' ? 1 : 3;
  if (flippedCount >= expectedCount) {
    journalBtn.classList.remove('hidden');
  }
}

// --- Journal Meta ---
function updateJournalMeta() {
  const now = new Date();
  const opts = { year: 'numeric', month: 'long', day: 'numeric' };
  journalDate.textContent = now.toLocaleDateString('en-US', opts);

  journalCards.textContent = currentSpread.map(card =>
    `${card.numeral} ${card.name}${card.isReversed ? ', reversed' : ''}`
  ).join(' \u00B7 ');
}

// --- Journal Storage ---
function getEntries() {
  try {
    return JSON.parse(localStorage.getItem('sigil-entries') || '[]');
  } catch {
    return [];
  }
}

function saveEntry() {
  const text = journalText.value.trim();
  if (!text && currentSpread.length === 0) return;

  const entry = {
    id: Date.now(),
    date: new Date().toISOString().split('T')[0],
    cards: currentSpread.map(c => ({
      name: c.name,
      numeral: c.numeral,
      isReversed: c.isReversed,
    })),
    text,
    spreadType: currentSpreadType,
  };

  const entries = getEntries();
  entries.unshift(entry);
  localStorage.setItem('sigil-entries', JSON.stringify(entries));

  journalText.value = '';
  renderEntries();
}

function deleteEntry(id) {
  const entries = getEntries().filter(e => e.id !== id);
  localStorage.setItem('sigil-entries', JSON.stringify(entries));
  renderEntries();
}

function renderEntries() {
  const entries = getEntries();
  if (entries.length === 0) {
    journalHistory.innerHTML =
      '<p class="journal-empty color-faint" style="text-align:center; font-style:italic; padding:var(--space-8) 0;">No entries yet. Draw some cards and write about them.</p>';
    return;
  }

  journalHistory.innerHTML = entries.map(entry => {
    const date = formatDate(entry.date);
    const cardTags = entry.cards.map(c =>
      c.isReversed
        ? `<span class="journal-card-tag" data-reversed>${c.numeral} ${c.name}, reversed</span>`
        : `<span class="journal-card-tag">${c.numeral} ${c.name}</span>`
    ).join(' \u00B7 ');

    const preview = entry.text.length > 120
      ? entry.text.slice(0, 120) + '\u2026'
      : entry.text;

    return `
      <article class="journal-entry" data-id="${entry.id}">
        <div class="entry-header">
          <span class="entry-date">${date}</span>
          <div class="entry-cards">${cardTags}</div>
        </div>
        <div class="entry-text">
          <span class="entry-text-preview">${escapeHtml(preview)}</span>
          <span class="entry-text-full">${escapeHtml(entry.text)}</span>
        </div>
        <div class="entry-actions">
          <button class="btn-danger" data-delete="${entry.id}">Delete</button>
        </div>
      </article>
    `;
  }).join('');
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// --- Seed Data ---
function seedIfEmpty() {
  const entries = getEntries();
  if (entries.length > 0) return;

  const seeds = [
    {
      id: Date.now() - 86400000 * 3,
      date: '2026-04-03',
      cards: [
        { name: 'The Tower', numeral: 'XVI', isReversed: false },
        { name: 'The Star', numeral: 'XVII', isReversed: false },
        { name: 'The Empress', numeral: 'III', isReversed: true },
      ],
      text: 'The Tower followed by The Star \u2014 destruction that clears the way for hope. The reversed Empress is a reminder to nurture myself through this change rather than pouring everything outward. I keep pulling these two together. There is something being dismantled so it can grow back differently.',
      spreadType: 'three',
    },
    {
      id: Date.now() - 86400000,
      date: '2026-04-05',
      cards: [
        { name: 'The Hermit', numeral: 'IX', isReversed: false },
      ],
      text: 'A day for solitude and reflection. The Hermit confirms what I already felt \u2014 I need space to process before making any decisions. The lantern is held inward today.',
      spreadType: 'single',
    },
  ];

  localStorage.setItem('sigil-entries', JSON.stringify(seeds));
}

// --- Init ---
function init() {
  initTheme();
  seedIfEmpty();
  renderEntries();
  updateJournalMeta();

  themeToggle.addEventListener('click', toggleTheme);
  drawBtn.addEventListener('click', drawCards);

  journalBtn.addEventListener('click', () => {
    document.getElementById('journal').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => journalText.focus(), 500);
  });

  saveBtn.addEventListener('click', saveEntry);

  $$('.spread-type').forEach(btn => {
    btn.addEventListener('click', () => setSpreadType(btn.dataset.type));
  });

  // Card flip via click
  spreadEl.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (card) flipCard(card);
  });

  // Card flip via keyboard
  spreadEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.card');
      if (card) {
        e.preventDefault();
        flipCard(card);
      }
    }
  });

  // Journal entry expand/collapse and delete
  journalHistory.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('[data-delete]');
    if (deleteBtn) {
      e.stopPropagation();
      deleteEntry(Number(deleteBtn.dataset.delete));
      return;
    }

    const entry = e.target.closest('.journal-entry');
    if (entry) {
      entry.toggleAttribute('data-expanded');
    }
  });

  // Smooth scroll for anchor links (quirks.md Rule 7: use scrollTo, not inline style)
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', init);
