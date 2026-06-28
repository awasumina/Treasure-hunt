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
    if (!start || !normalize(start)) return false;
    return normalize(word) === normalize(start);
  }
  const prev = getPreviousRiddle(riddleId);
  if (!prev || !prev.word || !normalize(prev.word)) return false;
  return normalize(word) === normalize(prev.word);
}

function validateRiddleAnswer(riddleId, word) {
  const riddle = getRiddle(riddleId);
  if (!riddle || !riddle.word || !normalize(riddle.word)) return false;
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
  try {
    if (state === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    return true;
  } catch (e) {
    return false;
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

function renderStorageError() {
  document.getElementById('app').innerHTML = `
    <div class="container center">
      <h1>⚠️ Storage Unavailable</h1>
      <p style="color:#fff; margin: 20px 0; line-height:1.6;">
        Your browser is blocking local storage. Please disable <strong>Private Browsing</strong> /
        <strong>Incognito Mode</strong>, then reload to play.
      </p>
      <button onclick="window.location.reload()">🔄 Reload</button>
    </div>
  `;
}

function renderLoadError() {
  document.getElementById('app').innerHTML = `
    <div class="container center">
      <h1>⚠️ Could Not Load</h1>
      <p style="color:#fff; margin: 20px 0; line-height:1.6;">
        Riddle data failed to load. Please check your connection and try again.
      </p>
      <button onclick="window.location.reload()">🔄 Reload</button>
    </div>
  `;
}

function renderInvalidQR() {
  document.getElementById('app').innerHTML = `
    <div class="container center">
      <h1>❓ Unknown QR Code</h1>
      <p style="color:#fff; margin: 20px 0; line-height:1.6;">
        This QR code isn't part of the hunt. Double-check you scanned a valid Charter Night QR.
      </p>
      <a href="/" data-clear-state class="restart-link">← Back to Home</a>
    </div>
    <style>.restart-link{display:inline-block;margin-top:16px;color:#ffd700;text-decoration:none;font-weight:500}.restart-link:hover{text-decoration:underline}</style>
  `;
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
        <li data-step="1">Scan the starter QR and type the unlock word from your host</li>
        <li data-step="2">Read the riddle, then type the answer you think it points to</li>
        <li data-step="3">A correct answer reveals where to look — find the next QR there</li>
        <li data-step="4">At the next QR, enter the previous answer to unlock the new riddle</li>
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

function renderUnlockScreen(stepNumber, errorMessage, previousValue) {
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
        <input type="text" name="word" placeholder="${placeholder}" value="${escapeHtml(previousValue || '')}" required autocomplete="off" autofocus>
        <button type="submit">🔓 Unlock Riddle</button>
      </form>
    </div>
  `;
}

function renderRiddleQuestion(stepNumber, riddleText, isFinal, errorMessage, previousValue) {
  const stepLabel = isFinal ? 'Step 8 of 8 — Final Riddle' : `Step ${stepNumber} of 8`;
  const promptText = isFinal
    ? 'Solve this final riddle and enter your answer to win!'
    : 'Read the riddle, then type your answer below.';
  const buttonText = isFinal ? '🏆 Submit Final Answer' : '✓ Submit Answer';
  document.getElementById('app').innerHTML = `
    <div class="container">
      <h1>🎉 ${SHORT_TITLE} ${GAME_NAME}</h1>
      <div class="step-indicator">${stepLabel}</div>
      <div class="riddle-box">
        <p class="riddle-text">"${escapeHtml(riddleText)}"</p>
      </div>
      <p class="final-prompt">${promptText}</p>
      ${errorMessage ? `<div class="error">${escapeHtml(errorMessage)}</div>` : ''}
      <form id="game-form" data-mode="answer">
        <input type="text" name="word" placeholder="Type your answer here..." value="${escapeHtml(previousValue || '')}" required autocomplete="off" autofocus>
        <button type="submit">${buttonText}</button>
      </form>
      <p class="hint-note">Tip: spacing and case don't matter — no hints, figure it out!</p>
    </div>
    <style>.hint-note{text-align:center;color:rgba(255,255,255,0.4);font-size:0.8rem;margin-top:14px}</style>
  `;
}

function renderRiddleSolved(stepNumber, riddleText, answerWord) {
  document.getElementById('app').innerHTML = `
    <div class="container">
      <h1>🎉 ${SHORT_TITLE} ${GAME_NAME}</h1>
      <div class="step-indicator">Step ${stepNumber} of 8</div>
      <div class="riddle-box">
        <p class="riddle-text">"${escapeHtml(riddleText)}"</p>
      </div>
      <div class="answer-section">
        <p class="answer-label">✅ Correct!</p>
        <div class="answer-word">${escapeHtml(answerWord)}</div>
      </div>
      <div class="remember-box">
        <p class="remember-label">⚠️ Remember This Word!</p>
        <p class="remember-text">Find the next QR code and enter <strong>${escapeHtml(answerWord)}</strong> to unlock the next riddle.</p>
      </div>
      <p class="progress">Step ${stepNumber} of 8 complete</p>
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
      <div class="restart"><a href="/" data-clear-state>← Back to Home</a></div>
    </div>
  `;
}

function render() {
  const state = getState();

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
  const isFinal = currentRiddle.nextStep === null;

  if (!state.unlocked) {
    renderUnlockScreen(stepNumber);
    return;
  }

  if (!state.solved) {
    renderRiddleQuestion(stepNumber, currentRiddle.riddle, isFinal);
    return;
  }

  if (isFinal) {
    renderWinner();
  } else {
    renderRiddleSolved(stepNumber, currentRiddle.riddle, currentRiddle.word);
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

  const currentRiddle = getRiddle(state.currentStep);
  if (!currentRiddle) {
    setState(null);
    renderLanding();
    return;
  }
  const isFinal = currentRiddle.nextStep === null;
  const stepNumber = getStepNumber(state.currentStep);

  if (mode === 'answer') {
    if (validateRiddleAnswer(state.currentStep, word)) {
      const ok = setState({ ...state, solved: true });
      if (!ok) { renderStorageError(); return; }
      render();
    } else {
      renderRiddleQuestion(
        stepNumber,
        currentRiddle.riddle,
        isFinal,
        'Incorrect answer. Try again!',
        word
      );
    }
    return;
  }

  if (validateUnlockWord(state.currentStep, word)) {
    const ok = setState({ ...state, unlocked: true });
    if (!ok) { renderStorageError(); return; }
    render();
  } else {
    renderUnlockScreen(stepNumber, 'Incorrect word. Try again!', word);
  }
}

function handleClick(e) {
  const link = e.target.closest('[data-clear-state]');
  if (link) {
    setState(null);
  }
}

async function init() {
  if (document.body.dataset.gameInit === 'true') return;
  document.body.dataset.gameInit = 'true';

  try {
    const res = await fetch('/data/riddles.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data || !Array.isArray(data.riddles) || !data.startWords) {
      throw new Error('Malformed riddles.json');
    }
    riddles = data.riddles;
    startWords = data.startWords;
  } catch (e) {
    renderLoadError();
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const riddleId = params.get('id');

  if (riddleId) {
    const riddle = getRiddle(riddleId);
    if (riddle) {
      const ok = setState({
        currentStep: riddleId,
        path: getPathFromId(riddleId),
        unlocked: false,
        solved: false
      });
      if (!ok) { renderStorageError(); return; }
    } else {
      renderInvalidQR();
      return;
    }
  }

  document.body.addEventListener('submit', handleSubmit);
  document.body.addEventListener('click', handleClick);
  render();
}

init();
