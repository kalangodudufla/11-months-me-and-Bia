/* ============================================================
   script.js — Lógica do site romântico
   ============================================================ */

// ─── CORAÇÕES DE FUNDO ──────────────────────────────────────

(function spawnHearts() {
  const container = document.getElementById('heartsBg');
  const symbols = ['♥', '♡', '❤', '💕'];
  const total = 18; // quantidade de corações simultâneos

  for (let i = 0; i < total; i++) {
    const el = document.createElement('span');
    el.classList.add('heart');
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    // posição horizontal aleatória
    el.style.left = Math.random() * 100 + 'vw';

    // tamanho variado
    const size = 0.6 + Math.random() * 1.2;
    el.style.fontSize = size + 'rem';

    // duração e atraso aleatórios para não parecer sincronizado
    const duration = 12 + Math.random() * 14;
    const delay    = Math.random() * duration;
    el.style.animationDuration = duration + 's';
    el.style.animationDelay   = '-' + delay + 's'; // começa já em andamento

    container.appendChild(el);
  }
})();


// ─── CONTADOR (MÊSVERSÁRIO TODO DIA 28) ─────────────────────

function calcOrigin() {
  const now  = new Date();
  const day  = now.getDate();
  let origin;

  if (day === 28) {
    // Mêsversário hoje — contador zerado (referência = agora)
    origin = new Date(now.getFullYear(), now.getMonth(), 28, 0, 0, 0);
  } else if (day > 28) {
    // Passamos do dia 28 deste mês — conta desde o 28 deste mês
    origin = new Date(now.getFullYear(), now.getMonth(), 28, 0, 0, 0);
  } else {
    // Ainda não chegamos ao dia 28 — conta desde o 28 do mês passado
    let month = now.getMonth() - 1;
    let year  = now.getFullYear();
    if (month < 0) { month = 11; year -= 1; }
    origin = new Date(year, month, 28, 0, 0, 0);
  }

  return origin;
}

function updateCounter() {
  const now     = new Date();
  const origin  = calcOrigin();
  const diffMs  = now - origin;

  if (diffMs < 0) {
    document.getElementById('counter').textContent = '00:00:00';
    document.getElementById('counterDays').textContent = '';
    return;
  }

  const totalSec = Math.floor(diffMs / 1000);
  const days  = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins  = Math.floor((totalSec % 3600) / 60);
  const secs  = totalSec % 60;

  const pad = n => String(n).padStart(2, '0');
  document.getElementById('counter').textContent =
    `${pad(hours)}:${pad(mins)}:${pad(secs)}`;

  // Linha auxiliar com os dias
  const dayLabel = days === 1 ? 'dia' : 'dias';
  document.getElementById('counterDays').textContent =
    days > 0 ? `${days} ${dayLabel}, ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s` : '';
}

// Inicia imediatamente e atualiza a cada segundo
updateCounter();
setInterval(updateCounter, 1000);


// ─── PLAYER DE MÚSICA ────────────────────────────────────────

const audio        = document.getElementById('audio');
const playBtn      = document.getElementById('playBtn');
const playIcon     = document.getElementById('playIcon');
const progressFill = document.getElementById('progressFill');
const progressThumb= document.getElementById('progressThumb');
const currentTimeEl= document.getElementById('currentTime');
const durationEl   = document.getElementById('duration');

let isPlaying = false;

/** Formata segundos em m:ss */
function formatTime(sec) {
  if (isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Alterna play / pause */
function togglePlay() {
  // Se não há src de áudio configurado, apenas alterna o ícone visualmente
  if (!audio.src || audio.src === window.location.href) {
    isPlaying = !isPlaying;
    playIcon.innerHTML = isPlaying ? '&#9646;&#9646;' : '&#9654;';
    return;
  }

  if (isPlaying) {
    audio.pause();
  } else {
    audio.play().catch(() => {
      // autoplay bloqueado pelo navegador — nada a fazer
    });
  }
}

/** Clique anterior (simbólico — reinicia a música) */
function prevTrack() {
  audio.currentTime = 0;
}

/** Clique próxima (simbólico — reinicia a música) */
function nextTrack() {
  audio.currentTime = 0;
}

/** Clique na barra de progresso para buscar posição */
function seekAudio(event) {
  const bar   = document.getElementById('progressBar');
  const rect  = bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  if (audio.duration) {
    audio.currentTime = ratio * audio.duration;
  }
}

// ── Eventos do elemento <audio> ──

audio.addEventListener('play', () => {
  isPlaying = true;
  playIcon.innerHTML = '&#9646;&#9646;';
});

audio.addEventListener('pause', () => {
  isPlaying = false;
  playIcon.innerHTML = '&#9654;';
});

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width       = pct + '%';
  progressThumb.style.left       = pct + '%';
  currentTimeEl.textContent      = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  isPlaying = false;
  playIcon.innerHTML = '&#9654;';
  progressFill.style.width  = '0%';
  progressThumb.style.left  = '0%';
  currentTimeEl.textContent = '0:00';
});
