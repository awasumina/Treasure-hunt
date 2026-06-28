const EVENT_TITLE = '26th Charter Night Celebration';
const EVENT_DATE = '1st July 2026';
const SHORT_TITLE = '26th Charter Night';
const GAME_NAME = 'Treasure Hunt';
const STORAGE_KEY = 'charter_night_game';

let riddles = [];
let startWords = {};

function normalize(word) {
  return (word || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

function getPathFromId(id) {
  const m = (id || '').match(/^(path[^_]+)/);
  return m ? m[1] : '';
}

function getStepNumber(id) {
  const m = (id || '').match(/step(\d+)$/);
  return m ? parseInt(m[1]) : 1;
}

function getRiddle(id) {
  return riddles.find(r => r.id === id);
}

function getPreviousRiddle(id) {
  const stepNum = getStepNumber(id);
  if (stepNum <= 1) return undefined;
  const path = getPathFromId(id);
  return getRiddle(path + '_step' + (stepNum - 1));
}

function validateUnlockWord(riddleId, word) {
  const stepNum = getStepNumber(riddleId);
  const path = getPathFromId(riddleId);
  if (stepNum === 1) {
    const start = startWords[path];
    if (!start) return false;
    return normalize(word) === normalize(start);
  }
  const prev = getPreviousRiddle(riddleId);
  if (!prev) return false;
  return normalize(word) === normalize(prev.word);
}

function validateFinalAnswer(riddleId, word) {
  const riddle = getRiddle(riddleId);
  if (!riddle) return false;
  return normalize(word) === normalize(riddle.word);
}

function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setState(state) {
  if (state === null) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderLanding() {
  document.getElementById('app').innerHTML = `
    <div class="container landing">
      <div class="header">
        <div class="header-icon">🎉</div>
        <h1>${EVENT_TITLE}</h1>
        <p class="date">${EVENT_DATE}</p>
      </div>
      <div class="divider"></div>
      <h2>How to Play</h2>
      <ol class="rules">
        <li data-step="1">Find and scan the starter QR for your path</li>
        <li data-step="2">Type the unlock word given by your host to begin</li>
        <li data-step="3">Each riddle's answer hints at where the next QR is hidden</li>
        <li data-step="4">Enter the previous riddle's answer to unlock the next one</li>
        <li data-step="5">Solve all 8 riddles to win!</li>
      </ol>
      <div class="cta-box">
        <div class="qr-icon">📱</div>
        <p>Use your phone's camera to scan the QR code.</p>
      </div>
      <p class="footer">Made with love ❤️ by Maitri Clubs</p>
    </div>
  `;
}

function renderUnlockScreen(stepNumber, errorMessage) {
  const promptText = stepNumber === 1
    ? 'To begin your treasure hunt, enter the <strong>starting word</strong> given by your host.'
    : 'To unlock this riddle, enter the <strong>answer word</strong> from the previous riddle.';
  const placeholder = stepNumber === 1 ? 'Enter starting word...' : 'Enter word from previous riddle...';
  document.getElementById('app').innerHTML = `
    <div class="container">
      <h1>🎉 ${SHORT_TITLE} ${GAME_NAME}</h1>
      <div class="step-indicator">Step ${stepNumber} of 8</div>
      <div class="lock-icon">🔒</div>
      ${errorMessage ? `<div class="error">${escapeHtml(errorMessage)}</div>` : ''}
      <div class="unlock-prompt"><p>${promptText}</p></div>
      <form id="game-form" data-mode="unlock">
        <input type="text" name="word" placeholder="${placeholder}" required autocomplete="off">
        <button type="submit">🔓 Unlock Riddle</button>
      </form>
    </div>
  `;
}

function renderRiddle(stepNumber, riddleText, answerWord) {
  document.getElementById('app').innerHTML = `
    <div class="container">
      <h1>🎉 ${SHORT_TITLE} ${GAME_NAME}</h1>
      <div class="step-indicator">Step ${stepNumber} of 8</div>
      <div class="riddle-box">
        <p class="riddle-text">"${escapeHtml(riddleText)}"</p>
      </div>
      <div class="answer-section">
        <p class="answer-label">Answer</p>
        <div class="answer-word">${escapeHtml(answerWord)}</div>
      </div>
      <div class="remember-box">
        <p class="remember-label">⚠️ Remember This Word!</p>
        <p class="remember-text">You'll need to enter <strong>${escapeHtml(answerWord)}</strong> to unlock the next riddle. Find and scan the next QR code!</p>
      </div>
      <p class="progress">Step ${stepNumber} of 8 complete</p>
    </div>
  `;
}

function renderFinalRiddle(riddleText, errorMessage) {
  document.getElementById('app').innerHTML = `
    <div class="container">
      <h1>🎉 ${SHORT_TITLE} ${GAME_NAME}</h1>
      <div class="step-indicator">Step 8 of 8 - Final Riddle</div>
      <div class="riddle-box">
        <p class="riddle-text">"${escapeHtml(riddleText)}"</p>
      </div>
      <p class="final-prompt">Solve this final riddle and enter your answer to win!</p>
      ${errorMessage ? `<div class="error">${escapeHtml(errorMessage)}</div>` : ''}
      <form id="game-form" data-mode="final">
        <input type="text" name="word" placeholder="Enter your final answer..." required autocomplete="off">
        <button type="submit">🏆 Submit Final Answer</button>
      </form>
    </div>
  `;
}

function renderWinner() {
  document.getElementById('app').innerHTML = `
    <div class="container center">
      <h1>🎉 Congratulations!</h1>
      <div class="trophy">🏆</div>
      <p class="subtitle">You are the winner!</p>
      <p class="instruction">You've completed all 8 riddles of the ${EVENT_TITLE}!</p>
      <div class="restart"><a href="/">← Back to Home</a></div>
    </div>
  `;
}

function render() {
  const params = new URLSearchParams(window.location.search);
  const riddleId = params.get('id');
  const state = getState();

  if (!riddleId && !state) {
    renderLanding();
    return;
  }

  if (!state) {
    renderLanding();
    return;
  }

  const currentRiddle = getRiddle(state.currentStep);
  if (!currentRiddle) {
    setState(null);
    renderLanding();
    return;
  }
  const stepNumber = getStepNumber(state.currentStep);

  if (!state.unlocked) {
    renderUnlockScreen(stepNumber);
    return;
  }

  const isFinal = currentRiddle.nextStep === null;

  if (isFinal) {
    if (state.finalAnswered) {
      renderWinner();
      setState(null);
    } else {
      renderFinalRiddle(currentRiddle.riddle);
    }
    return;
  }

  renderRiddle(stepNumber, currentRiddle.riddle, currentRiddle.word);
  if (currentRiddle.nextStep) {
    setState({
      ...state,
      currentStep: currentRiddle.nextStep,
      unlocked: false
    });
  }
}

function handleSubmit(e) {
  if (!e.target.matches('#game-form')) return;
  e.preventDefault();

  const word = e.target.querySelector('input[name="word"]').value;
  const mode = e.target.dataset.mode;
  const state = getState();
  if (!state) {
    renderLanding();
    return;
  }

  if (mode === 'final') {
    if (validateFinalAnswer(state.currentStep, word)) {
      setState({ ...state, finalAnswered: true });
      render();
    } else {
      const currentRiddle = getRiddle(state.currentStep);
      renderFinalRiddle(currentRiddle ? currentRiddle.riddle : '', 'Incorrect answer. Try again!');
    }
    return;
  }

  if (validateUnlockWord(state.currentStep, word)) {
    setState({ ...state, unlocked: true });
    render();
  } else {
    renderUnlockScreen(getStepNumber(state.currentStep), 'Incorrect word. Try again!');
  }
}

async function init() {
  try {
    const res = await fetch('/data/riddles.json');
    const data = await res.json();
    riddles = data.riddles;
    startWords = data.startWords;
  } catch (e) {
    document.getElementById('app').innerHTML = '<div class="container center"><h1>⚠️ Failed to load</h1><p style="color:#fff;margin-top:20px;">Could not load riddle data. Please refresh.</p></div>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const riddleId = params.get('id');

  if (riddleId) {
    const riddle = getRiddle(riddleId);
    if (riddle) {
      setState({
        currentStep: riddleId,
        path: getPathFromId(riddleId),
        unlocked: false,
        finalAnswered: false
      });
    }
  }

  document.body.addEventListener('submit', handleSubmit);
  render();
}

init();
