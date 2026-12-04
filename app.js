// Exact Station Content & Option Order from PRD (Do Not Modify Copy)
const STATIONS = [
  {
    id: 'too-cool-for-fuel',
    title: 'Too Cool for Fuel',
    pin: '1235',
    question:
      'The Flower Dome is cooled using alternative cooling technologies. Complete the sentence: By only cooling ________________, less energy is used.',
    options: [
      'the walls of the Flower Dome',
      'the glass panels of the Flower Dome',
      'the area of the Flower Dome where plants and people are present',
      'the planter boxes in the Flower Dome',
    ],
    correctIndex: 2,
    hint: 'Who/What benefits from the cool air?',
  },
  {
    id: 'the-amazon-river',
    title: 'The Amazon River',
    pin: '5468',
    question:
      'Singapore may be far away from the Amazon, but we can also do our part to protect its biodiversity. What should we avoid doing to protect biodiversity in the Amazon?',
    options: [
      'Choose paper products from sustainable sources',
      'Learn about the Amazon and share what we have learnt with our family and friends',
      'Use more paper',
      'Reduce our consumption of beef, palm oil, and soybeans.',
    ],
    correctIndex: 2,
    hint: 'pssstt...the question is asking for what we should AVOID',
  },
  {
    id: 'grow-it-yourself',
    title: 'Grow it Yourself!',
    pin: '2168',
    question:
      'Gardening enthusiasts in the neighbourhood often work together to start and look after community gardens, providing both social and environmental benefits. Which of the following is a social benefit of having community gardens in neighbourhoods?',
    options: [
      'They attract pollinators like birds and insects.',
      'They provide a space for people to meet and build friendships.',
      'They beautify the neighbourhood.',
      'They provide fresh ingredients for local residents.',
    ],
    correctIndex: 1,
    hint: '“Social” refers to human connection and community building. How do community gardens improve community ties?',
  },
  {
    id: 'superpowered-supertrees',
    title: 'Superpowered Supertrees',
    pin: '8756', 
    question: 'The Supertrees are part of Gardens by the Bay’s sustainability efforts. How do the Supertrees help to power the Gardens sustainably?',
    options: [
      'Turbines on the top of the Supertrees are turned when it is windy, converting kinetic energy into electricity.',
      'Turbines on the top of the Supertrees are turned when there is heavy rain, converting kinetic energy into electricity.',
      'Solar panels on the top of the Supertrees absorb solar energy which is converted into electricity.',
      'The Supertrees absorb heat which is used to generate steam. The steam turns turbines in a room under the Supertrees.',
    ],
    correctIndex: 2,
    hint: 'The Supertrees light up beautifully every night. Where do you think that energy was collected during the day?',
  },
];

const STORAGE_KEY = 'eco_explorer_hunt_state_v1';
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const HOLD_DURATION_MS = 2000;

let state = loadState();
let activeStation = null;
let enteredPin = '';

// DOM References
const topBar = document.getElementById('top-bar');
const progressCount = document.getElementById('progress-count');
const progressFill = document.getElementById('progress-fill');
const progressTrack = document.querySelector('.progress-track');

const screenHub = document.getElementById('screen-hub');
const screenPin = document.getElementById('screen-pin');
const screenQuestion = document.getElementById('screen-question');
const screenCongrats = document.getElementById('screen-congrats');

const stationListEl = document.getElementById('station-list');
const pinStationTitle = document.getElementById('pin-station-title');
const pinBoxes = document.querySelectorAll('.pin-box');
const pinError = document.getElementById('pin-error');
const keypad = document.getElementById('keypad');

const qStationTitle = document.getElementById('q-station-title');
const qText = document.getElementById('q-text');
const optionsList = document.getElementById('options-list');

const hintModal = document.getElementById('hint-modal');
const hintText = document.getElementById('hint-text');
const btnCloseHint = document.getElementById('btn-close-hint');

const btnRedeem = document.getElementById('btn-redeem');
const redeemFill = document.getElementById('redeem-fill');
const redeemText = document.getElementById('redeem-text');

// --- State & 2-Hour Persistence ---
function createFreshState() {
  return {
    completedIds: [],
    redeemed: false,
    timestamp: Date.now(),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createFreshState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const isExpired = !parsed.timestamp || Date.now() - parsed.timestamp >= TWO_HOURS_MS;
    if (isExpired) {
      const fresh = createFreshState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      redeemed: Boolean(parsed.redeemed),
      timestamp: parsed.timestamp,
    };
  } catch (e) {
    return createFreshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota issues in private browsing
  }
}

function checkSessionExpiry() {
  if (Date.now() - state.timestamp >= TWO_HOURS_MS) {
    state = createFreshState();
    saveState();
    activeStation = null;
    enteredPin = '';
    renderApp();
  }
}

// --- Navigation & Rendering ---
function showScreen(targetScreen) {
  [screenHub, screenPin, screenQuestion, screenCongrats].forEach((scr) => {
    const isTarget = scr === targetScreen;
    scr.classList.toggle('active', isTarget);
    scr.setAttribute('aria-hidden', String(!isTarget));
  });

  // Hide top progress bar on congratulations screen for clean scrapbook focus
  topBar.style.display = targetScreen === screenCongrats ? 'none' : 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressUI() {
  const count = state.completedIds.length;
  const total = STATIONS.length;
  const pct = (count / total) * 100;

  progressCount.textContent = `${count} / ${total}`;
  progressFill.style.width = `${pct}%`;
  progressTrack.setAttribute('aria-valuenow', String(count));
}

function renderHub() {
  stationListEl.innerHTML = '';

  STATIONS.forEach((station, idx) => {
    const isDone = state.completedIds.includes(station.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `station-card${isDone ? ' completed' : ''}`;
    card.disabled = isDone;

    card.innerHTML = `
      <div class="station-info">
        <span class="station-num">Board ${idx + 1}</span>
        <span class="station-name">${station.title}</span>
      </div>
      <span class="station-status">${isDone ? 'Solved ✓' : 'Unlock 🔒'}</span>
    `;

    if (!isDone) {
      card.addEventListener('click', () => openPinScreen(station));
    }

    stationListEl.appendChild(card);
  });
}

function renderApp() {
  updateProgressUI();

  if (state.completedIds.length >= STATIONS.length) {
    renderCongratsScreen();
    showScreen(screenCongrats);
  } else {
    renderHub();
    showScreen(screenHub);
  }
}

// --- Step 2: PIN Unlock Logic ---
function openPinScreen(station) {
  checkSessionExpiry();
  activeStation = station;
  enteredPin = '';
  pinStationTitle.textContent = station.title;
  hidePinError();
  updatePinDots();
  showScreen(screenPin);
}

function updatePinDots() {
  pinBoxes.forEach((box, i) => {
    const digit = enteredPin[i] || '';
    box.textContent = digit;
    box.classList.toggle('filled', Boolean(digit));
  });
}

function showPinError() {
  pinError.textContent = `Check that the header is ${activeStation.title}`;
  pinError.hidden = false;
}

function hidePinError() {
  pinError.hidden = true;
  pinError.textContent = '';
}

keypad.addEventListener('click', (e) => {
  const btn = e.target.closest('.key-btn');
  if (!btn || !activeStation) return;

  const key = btn.dataset.key;

  if (key === 'clear') {
    enteredPin = '';
    hidePinError();
    updatePinDots();
    return;
  }

  if (key === 'del') {
    enteredPin = enteredPin.slice(0, -1);
    hidePinError();
    updatePinDots();
    return;
  }

  if (enteredPin.length < 4) {
    enteredPin += key;
    hidePinError();
    updatePinDots();

    if (enteredPin.length === 4) {
      setTimeout(validatePin, 140);
    }
  }
});

function validatePin() {
  if (!activeStation) return;

  if (enteredPin === activeStation.pin) {
    openQuestionScreen(activeStation);
  } else {
    showPinError();
    enteredPin = '';
    updatePinDots();
  }
}

// --- Step 3: Question & Guessing Logic ---
function openQuestionScreen(station) {
  qStationTitle.textContent = station.title;
  qText.textContent = station.question;
  optionsList.innerHTML = '';

  const letters = ['A', 'B', 'C', 'D'];

  // Render options in exact PRD order
  station.options.forEach((optionText, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.innerHTML = `
      <span class="option-letter">${letters[index]}</span>
      <span>${optionText}</span>
    `;
    btn.addEventListener('click', () => handleAnswerSelect(index));
    optionsList.appendChild(btn);
  });

  showScreen(screenQuestion);
}

function handleAnswerSelect(selectedIndex) {
  if (!activeStation) return;

  if (selectedIndex === activeStation.correctIndex) {
    if (!state.completedIds.includes(activeStation.id)) {
      state.completedIds.push(activeStation.id);
      // Refresh timestamp upon completion so the 2-hour window covers post-completion
      if (state.completedIds.length === STATIONS.length) {
        state.timestamp = Date.now();
      }
      saveState();
    }
    activeStation = null;
    renderApp();
  } else {
    hintText.textContent = activeStation.hint;
    hintModal.hidden = false;
  }
}

btnCloseHint.addEventListener('click', () => {
  hintModal.hidden = true;
});

// Back Buttons
document.getElementById('btn-back-from-pin').addEventListener('click', () => {
  activeStation = null;
  enteredPin = '';
  renderApp();
});

document.getElementById('btn-back-from-question').addEventListener('click', () => {
  activeStation = null;
  renderApp();
});

// --- Step 4: Congratulations & Press-and-Hold 2s Redemption ---
let holdRafId = null;
let holdStartTime = null;

function renderCongratsScreen() {
  if (state.redeemed) {
    setRedeemedUI();
  } else {
    btnRedeem.classList.remove('redeemed');
    btnRedeem.disabled = false;
    redeemFill.style.width = '0%';
    redeemText.textContent = 'Redeem';
  }
}

function setRedeemedUI() {
  btnRedeem.classList.add('redeemed');
  btnRedeem.disabled = true;
  redeemFill.style.width = '100%';
  redeemText.textContent = 'Redeemed';
}

function startHold(e) {
  if (state.redeemed) return;
  if (e.type === 'mousedown' && e.button !== 0) return;

  holdStartTime = performance.now();

  function tick(now) {
    const elapsed = now - holdStartTime;
    const progress = Math.min(elapsed / HOLD_DURATION_MS, 1);
    redeemFill.style.width = `${progress * 100}%`;

    if (progress >= 1) {
      completeRedemption();
    } else {
      holdRafId = requestAnimationFrame(tick);
    }
  }

  cancelAnimationFrame(holdRafId);
  holdRafId = requestAnimationFrame(tick);
}

function cancelHold() {
  if (state.redeemed || holdStartTime === null) return;
  cancelAnimationFrame(holdRafId);
  holdRafId = null;
  holdStartTime = null;
  redeemFill.style.width = '0%';
}

function completeRedemption() {
  cancelAnimationFrame(holdRafId);
  holdRafId = null;
  holdStartTime = null;
  state.redeemed = true;
  state.timestamp = Date.now();
  saveState();
  setRedeemedUI();
}

// Pointer/Touch/Mouse events for reliable press-and-hold on iOS Safari & Android Chrome
btnRedeem.addEventListener('touchstart', (e) => {
  e.preventDefault();
  startHold(e);
}, { passive: false });

btnRedeem.addEventListener('touchend', cancelHold);
btnRedeem.addEventListener('touchcancel', cancelHold);

btnRedeem.addEventListener('mousedown', startHold);
btnRedeem.addEventListener('mouseup', cancelHold);
btnRedeem.addEventListener('mouseleave', cancelHold);

// Block long-press context menu
btnRedeem.addEventListener('contextmenu', (e) => e.preventDefault());

// Re-check 2-hour expiry when returning to tab or unlocking phone
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    checkSessionExpiry();
  }
});

// Initialize
renderApp();
