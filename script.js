// ===== Floating Background Hearts =====
const heartsContainer = document.getElementById('floatingHearts');
const heartSymbols = ['❤️', '💕', '💖', '💗', '✨'];

for (let i = 0; i < 18; i++) {
  const span = document.createElement('span');
  span.className = 'bg-heart';
  span.textContent = heartSymbols[i % heartSymbols.length];
  span.style.left = Math.random() * 100 + 'vw';
  span.style.fontSize = (14 + Math.random() * 14) + 'px';
  span.style.animationDuration = (9 + Math.random() * 8) + 's';
  span.style.animationDelay = (Math.random() * 8) + 's';
  heartsContainer.appendChild(span);
}

// ===== Built-in Soft Music Box Melody (Web Audio API) =====
let audioCtx = null;
let isMusicPlaying = false;
let melodyTimer = null;

const musicToggle = document.getElementById('musicToggle');
const musicIcon = document.getElementById('musicIcon');
const musicLabel = document.getElementById('musicLabel');

// Gentle romantic waltz/music-box notes (frequencies in Hz)
const melody = [
  523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
  440.00, 523.25, 659.25, 523.25, // A4 C5 E5 C5
  349.23, 440.00, 523.25, 440.00, // F4 A4 C5 A4
  392.00, 493.88, 587.33, 659.25  // G4 B4 D5 E5
];
let noteIndex = 0;

function playNote(freq) {
  if (!audioCtx || !isMusicPlaying) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 1.2);
}

function startMusic() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  if (isMusicPlaying) return;
  isMusicPlaying = true;
  musicIcon.textContent = '🎶';
  musicLabel.textContent = 'Music: On';

  playNote(melody[noteIndex]);
  noteIndex = (noteIndex + 1) % melody.length;
  melodyTimer = setInterval(() => {
    playNote(melody[noteIndex]);
    noteIndex = (noteIndex + 1) % melody.length;
  }, 550);
}

function stopMusic() {
  isMusicPlaying = false;
  clearInterval(melodyTimer);
  musicIcon.textContent = '🔇';
  musicLabel.textContent = 'Music: Off';
}

musicToggle.addEventListener('click', () => {
  if (isMusicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

// ===== Scene Management =====
const scenes = {
  intro: document.getElementById('scene-intro'),
  writing: document.getElementById('scene-writing'),
  envelope: document.getElementById('scene-envelope'),
  handoff: document.getElementById('scene-handoff'),
  openLetter: document.getElementById('scene-open-letter'),
  final: document.getElementById('scene-final')
};

function showScene(name) {
  Object.values(scenes).forEach(s => s.classList.remove('active'));
  scenes[name].classList.add('active');
}

// Typewriter helper
function typeText(el, text, speed = 55) {
  el.textContent = '';
  let i = 0;
  return new Promise(resolve => {
    const interval = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        resolve();
      }
    }, speed);
  });
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== Story Flow =====
const startBtn = document.getElementById('startBtn');
const writingPreview = document.getElementById('writingPreview');
const packEnvelope = document.getElementById('packEnvelope');

startBtn.addEventListener('click', async () => {
  startMusic();

  // Reset envelope classes
  packEnvelope.classList.remove('step-in', 'step-close', 'step-seal');
  resetRejectButton();

  // Scene 1: Boy writing
  showScene('writing');
  await typeText(writingPreview, '"I am really sorry for hurting you..."', 65);
  await wait(1400);

  // Scene 2: Folding letter into envelope
  showScene('envelope');
  await wait(900);
  packEnvelope.classList.add('step-in');
  await wait(1100);
  packEnvelope.classList.add('step-close');
  await wait(900);
  packEnvelope.classList.add('step-seal');
  await wait(1600);

  // Scene 3: Giving letter to girl + Accept / Reject
  showScene('handoff');
});

// ===== Runaway Reject Button =====
const rejectBtn = document.getElementById('rejectBtn');
const acceptBtn = document.getElementById('acceptBtn');
const teaseText = document.getElementById('teaseText');

const teaseMessages = [
  'Oops! Too slow! Try again 😉',
  'Nope, that button is shy! 🙈',
  'Come on, you know you want to forgive him! 🥺',
  'Nice try, miss! ❤️',
  'The Reject button has left the chat 😂'
];
let teaseIndex = 0;

function moveRejectButton() {
  const padding = 20;
  const btnRect = rejectBtn.getBoundingClientRect();
  const maxX = window.innerWidth - btnRect.width - padding;
  const maxY = window.innerHeight - btnRect.height - padding;

  const randomX = Math.max(padding, Math.floor(Math.random() * maxX));
  const randomY = Math.max(padding, Math.floor(Math.random() * maxY));

  rejectBtn.style.position = 'fixed';
  rejectBtn.style.left = randomX + 'px';
  rejectBtn.style.top = randomY + 'px';
  rejectBtn.style.transition = 'left 0.22s ease, top 0.22s ease';

  teaseText.textContent = teaseMessages[teaseIndex % teaseMessages.length];
  teaseIndex++;
}

function resetRejectButton() {
  rejectBtn.style.position = 'relative';
  rejectBtn.style.left = '';
  rejectBtn.style.top = '';
  teaseText.textContent = '';
  teaseIndex = 0;
}

rejectBtn.addEventListener('mouseenter', moveRejectButton);
rejectBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  moveRejectButton();
});
rejectBtn.addEventListener('click', (e) => {
  e.preventDefault();
  moveRejectButton();
});

// ===== Accept Button -> Girl Opens Letter =====
const povEnvelopeBtn = document.getElementById('povEnvelopeBtn');
const povEnvelope = document.getElementById('povEnvelope');

acceptBtn.addEventListener('click', () => {
  resetRejectButton();
  povEnvelope.classList.remove('opened');
  showScene('openLetter');
});

povEnvelopeBtn.addEventListener('click', async () => {
  if (povEnvelope.classList.contains('opened')) return;
  povEnvelope.classList.add('opened');
  await wait(1200);
  showScene('final');
  launchConfetti();
});

// Replay
document.getElementById('replayBtn').addEventListener('click', () => {
  stopConfetti();
  showScene('intro');
});

// ===== Simple Confetti Celebration =====
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let confettiPieces = [];
let confettiAnimId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti() {
  confettiPieces = [];
  const colors = ['#f06595', '#ff99c8', '#fcf6bd', '#d0f4de', '#a9def9', '#e4c1f9'];
  for (let i = 0; i < 110; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      w: 7 + Math.random() * 6,
      h: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2.2 + Math.random() * 3.5,
      speedX: (Math.random() - 0.5) * 2.2,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8
    });
  }
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiPieces.forEach(p => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotSpeed;
    if (p.y > canvas.height + 20) {
      p.y = -20;
      p.x = Math.random() * canvas.width;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  confettiAnimId = requestAnimationFrame(animateConfetti);
}

function stopConfetti() {
  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}