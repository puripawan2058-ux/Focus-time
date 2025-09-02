let focusDuration = 0;
let napDuration = 0;
let isFocusMode = true;
let timerId = null;
let timeLeft = 0;
let totalTime = 0;

// DOM elements
const ui = document.getElementById('ui');
const timerContainer = document.getElementById('timerContainer');
const timerDisplay = document.getElementById('timer');
const modeLabel = document.getElementById('modeLabel');
const startBtn = document.getElementById('start');
const startNapBtn = document.getElementById('startNap');
const napStartContainer = document.getElementById('napStartContainer');
const napInput = document.getElementById('napTime');
const customFocusInput = document.getElementById('customFocus');
const presetButtons = document.querySelectorAll('.preset');
const alarmSound = document.getElementById('alarmSound');
const muteToggle = document.getElementById('muteToggle');

// Preset button logic
presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    focusDuration = parseInt(btn.getAttribute('data-time')) * 60;
    presetButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    customFocusInput.value = '';
  });
});

// Format time MM:SS
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// Update timer
function updateDisplay() {
  timerDisplay.textContent = formatTime(timeLeft);

  const minFontSize = 6;
  const maxFontSize = 12;
  const size = Math.max(minFontSize, (timeLeft / totalTime) * maxFontSize);
  timerDisplay.style.fontSize = `${size}rem`;
}

// Play alarm sound (if not muted)
function playAlarm() {
  if (!muteToggle.checked) {
    alarmSound.currentTime = 0;
    alarmSound.play().catch(err => {
      console.warn('Alarm autoplay blocked:', err);
    });
  }
}

// Countdown logic
function startCountdown() {
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    updateDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerId);
      handleTimerEnd();
    }
  }, 1000);
}

// Handle end of timer (focus or nap)
function handleTimerEnd() {
  timerDisplay.style.opacity = '0';

  setTimeout(() => {
    timerDisplay.style.display = 'none';
    modeLabel.style.opacity = '0';
  }, 1000);

  playAlarm();

  // After short pause, show next step
  setTimeout(() => {
    timerDisplay.style.display = 'block';
    timerDisplay.style.opacity = '1';

    if (isFocusMode) {
      // Focus just ended → show nap start
      timerContainer.style.display = 'none';
      napStartContainer.style.display = 'flex';
    } else {
      // Nap ended → show main UI
      endAll();
    }
  }, 1000); // 1 second pause
}

// Start Focus Timer
function startFocus() {
  const customValue = parseInt(customFocusInput.value);
  if (!isNaN(customValue) && customValue > 0) {
    focusDuration = customValue * 60;
    presetButtons.forEach(b => b.classList.remove('selected'));
  }

  if (!focusDuration) {
    alert('Please select or enter a focus time.');
    return;
  }

  napDuration = parseInt(napInput.value) * 60 || 0;
  isFocusMode = true;
  timeLeft = focusDuration;
  totalTime = focusDuration;
  modeLabel.textContent = '';
  timerDisplay.style.opacity = '1';

  ui.style.display = 'none';
  timerContainer.style.display = 'flex';
  napStartContainer.style.display = 'none';
  updateDisplay();
  requestFullscreen();
  startCountdown();
}

// Start Nap Timer
function startNap() {
  isFocusMode = false;
  timeLeft = napDuration;
  totalTime = napDuration;
  modeLabel.textContent = '💤 Nap Time';
  modeLabel.style.opacity = '1';

  napStartContainer.style.display = 'none';
  timerContainer.style.display = 'flex';
  updateDisplay();
  startCountdown();
}

// End everything
function endAll() {
  timerContainer.style.display = 'none';
  ui.style.display = 'flex';
  napStartContainer.style.display = 'none';
  modeLabel.textContent = '';
  customFocusInput.value = '';
  presetButtons.forEach(b => b.classList.remove('selected'));
  focusDuration = 0;
  timeLeft = 0;
  totalTime = 0;
}

// Fullscreen
function requestFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen();
}

// Event Listeners
startBtn.addEventListener('click', startFocus);
startNapBtn.addEventListener('click', startNap);
