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
    id: 'guardians-of-the-grove',
    title: 'Guardians of the Grove',
    pin: '5462',
    question:
      'Olive trees have been grown by human beings for thousands of years. Global warming has resulted in fewer olive trees and fewer olive fruits. \nWhy are olive trees important to humans?',
    options: [
      'Olive fruits can be eaten or made into olive oil.',
      'Olive leaves are good for our health.',
      'Olive wood can be used to make useful things.',
      'All of the above.',
    ],
    correctIndex: 3,
    hint: 'Plants are important to us in many ways.',
  },
  {
    id: 'green-is-cool',
    title: 'Green is Cool',
    pin: '3548',
    question: 'Why are the Supertrees covered with many plants?',
    options: [
      'The plants help to keep their surroundings cool.',
      'The roots of the plants keep the Supertrees upright.',
      'The plants prevent mosquito breeding by absorbing water from the Supertrees.',
      'The plants absorb nutrients from the Supertree.',
    ],
    correctIndex: 0,
    hint: 'Look at the panel again - Other than beautifying the Supertrees, what is another benefit of growing plants on the Supertrees?',
  },
  {
    id: 'the-lake-cycle',
    title: 'The Lake Cycle',
    pin: '8798',
    question:
      'Water from Dragonfly Lake flows into Marina Reservoir. \nWhich of the Four National Taps does Dragonfly Lake contribute to?',
    options: [
      'Water from local catchment',
      'NEWater',
      'Imported water',
      'Desalinated water',
    ],
    correctIndex: 0,
    hint: 'Where does water from Dragonfly Lake flow into?',
  },
  {
    id: 'superpowered-supertrees',
    title: 'Superpowered Supertrees',
    pin: '8756',
    question:
      'The Supertrees are part of Gardens by the Bay’s sustainability efforts. \nWhich of the following renewable energy sources are used by the Supertrees?',
    options: [
      'Wind',
      'Hydropower',
      'Solar',
      'Geothermal',
    ],
    correctIndex: 2,
    hint: 'The Supertrees light up beautifully every night. Where do you think that energy was collected during the day?',
  },
  {
    id: 'food-for-thought',
    title: 'Food for Thought',
    pin: '1568',
    question:
      'Many countries do not grow all the food that they need. In fact, some countries like Singapore buy most of their food from other countries. Should climate change worsen, food supplies around the world will be affected. \nHow does climate change affect food supplies?',
    options: [
      'Crops do not grow well due to bad weather conditions. Farmers are unable to grow enough food.',
      'More storms occur due to unpredictable weather patterns. Ships and airplanes face difficulties transporting food around the world.',
      'Farmers are spending more time indoors due to increasing temperatures. Fewer crops are grown.',
      'Roads cannot be used due to heavy flooding. Trucks cannot deliver equipment to the farmers who need them.',
    ],
    correctIndex: 0,
    hint: '“Food supplies” refers to the amount of food available. How does climate change affect the amount of food produced?',
  },
  {
    id: 'climate-change-a-global-problem',
    title: 'Climate Change - A Global Problem',
    pin: '9849',
    question: 'What kind of human activities speed up global warming and climate change?',
    options: [
      'Humans activities that are powered by the burning of fossil fuels.',
      'Human activities that use fire which generates heat.',
      'Human activities that release smoke which damages the atmosphere, causing more heat from the sun to reach Earth.',
      'Human activities that release flammable gas that causes more intense forest fires.',
    ],
    correctIndex: 0,
    hint: 'Look at the panel again – What is global warming caused by?',
  },
  {
    id: 'every-move-matters',
    title: 'Every Move Matters',
    pin: '4879',
    question:
      'Some Mercedes-Benz cars give waste a second life. Which of the following is a material used to make selected vehicle parts?',
    options: [
      'Newspapers',
      'Old fishing nets',
      'Aluminum cans',
      'Glass bottles',
    ],
    correctIndex: 1,
    hint: 'Look at the “Materials” section closely!',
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