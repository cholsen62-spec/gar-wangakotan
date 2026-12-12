// État global sauvegardé dans localStorage
let state = JSON.parse(localStorage.getItem('gar_pro_state')) || {
  user: null,
  streams: 18450,
  balance: 24500,
  ratePerStream: 2, // FCFA
  releases: [
    { id: 1, title: 'Danse du Rapide', artist: 'Olsen TCHIBINDA', year: 2026, acp: { a: 40, c: 35, p: 25 }, isrc: 'GA-GAR-26-10482' },
    { id: 2, title: 'Nuit de Libreville', artist: 'Olsen TCHIBINDA', year: 2026, acp: { a: 50, c: 30, p: 20 }, isrc: 'GA-GAR-26-20914' },
    { id: 3, title: 'Afro-Mystique Ogooué', artist: 'Olsen TCHIBINDA', year: 2025, acp: { a: 34, c: 33, p: 33 }, isrc: 'GA-GAR-25-88310' }
  ],
  certificates: [],
  withdrawals: [
    { date: '08/12/2026', amount: 15000, method: 'Wave Mobile Money', status: 'Payé' }
  ]
};

function saveState() {
  localStorage.setItem('gar_pro_state', JSON.stringify(state));
}

// --- 1. CONNEXION / AUTHENTIFICATION ---
const authScreen = document.getElementById('authScreen');
function applyUserUI() {
  if (state.user) {
    authScreen.classList.add('hidden');
    document.getElementById('userNameDisplay').textContent = state.user.name;
    document.getElementById('userCountryDisplay').textContent = `Compte Pro · ${state.user.country}`;
    document.getElementById('userAvatar').textContent = state.user.name.charAt(0).toUpperCase();
  } else {
    authScreen.classList.remove('hidden');
  }
}

document.getElementById('authForm').addEventListener('submit', (e) => {
  e.preventDefault();
  state.user = {
    name: document.getElementById('authName').value.trim(),
    email: document.getElementById('authEmail').value.trim(),
    country: document.getElementById('authCountry').value
  };
  saveState();
  applyUserUI();
});

document.getElementById('demoLoginBtn').addEventListener('click', () => {
  state.user = { name: 'Olsen TCHIBINDA', email: 'cholsen62@gmail.com', country: 'GA' };
  saveState();
  applyUserUI();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  state.user = null;
  saveState();
  applyUserUI();
});

// --- 2. NAVIGATION ---
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.section).classList.add('active');
    if (btn.dataset.section === 'acp') refreshAcpSection();
  });
});

// --- 3. DASHBOARD & GRAPHIQUES ---
function updateAllUI() {
  document.getElementById('totalStreams').textContent = state.streams.toLocaleString('fr-FR');
  document.getElementById('monthlyRevenue').textContent = (state.streams * state.ratePerStream).toLocaleString('fr-FR') + ' FCFA';
  document.getElementById('balance').textContent = state.balance.toLocaleString('fr-FR') + ' FCFA';
  document.getElementById('balanceRoyalties').textContent = state.balance.toLocaleString('fr-FR') + ' FCFA';
  document.getElementById('certCount').textContent = state.releases.length + state.certificates.length;
  renderReleases();
  renderHistory();
  renderAnalytics();
  refreshAcpSection();
}

function renderAnalytics() {
  // Graphique 7 jours
  const days = [
    { d: 'Lun', v: 45 }, { d: 'Mar', v: 62 }, { d: 'Mer', v: 58 },
    { d: 'Jeu', v: 75 }, { d: 'Ven', v: 88 }, { d: 'Sam', v: 95 }, { d: 'Dim', v: 100 }
  ];
  document.getElementById('weeklyChart').innerHTML = days.map(x => `
    <div class="bar-col">
      <div class="bar-fill" style="height:${x.v}%"></div>
      <span>${x.d}</span>
    </div>
  `).join('');

  // Plateformes
  const platforms = [
    { name: 'Boomplay (Afrique)', pct: 38, cls: '' },
    { name: 'Spotify', pct: 26, cls: '' },
    { name: 'Audiomack', pct: 18, cls: 'gold' },
    { name: 'YouTube Content ID', pct: 11, cls: 'wave' },
    { name: 'Apple Music & TikTok', pct: 7, cls: '' }
  ];
  document.getElementById('platformBars').innerHTML = platforms.map(p => `
    <div class="prog-row">
      <span><b>${p.name}</b><b>${p.pct}%</b></span>
      <div class="prog-track"><div class="prog-fill ${p.cls}" style="width:${p.pct}%"></div></div>
    </div>
  `).join('');

  // Pays
  const countries = [
    { name: '🇬🇦 Gabon', pct: 34 },
    { name: '🇨🇲 Cameroun', pct: 24 },
    { name: '🇨🇩 RDC', pct: 19 },
    { name: '🇸🇳 Sénégal & 🇨🇮 Côte d\'Ivoire', pct: 14 },
    { name: '🇫🇷 France & Diaspora', pct: 9 }
  ];
  document.getElementById('countryBars').innerHTML = countries.map(c => `
    <div class="prog-row">
      <span><b>${c.name}</b><b>${c.pct}%</b></span>
      <div class="prog-track"><div class="prog-fill gold" style="width:${c.pct}%"></div></div>
    </div>
  `).join('');
}

// --- 4. CATALOGUE & SORTIES ---
function renderReleases() {
  const grid = document.getElementById('releasesGrid');
  grid.innerHTML = state.releases.map((r, idx) => `
    <div class="release-card" onclick="playTrack(${idx})">
      <div class="release-cover">🎵</div>
      <div class="release-info">
        <h4>${r.title}</h4>
        <small>${r.artist} • ${r.year}</small>
        <small style="color:#1db954;margin-top:4px">ISRC: ${r.isrc}</small>
        <small style="color:#d4af37">ACP: A ${r.acp.a}% · C ${r.acp.c}% · P ${r.acp.p}%</small>
      </div>
    </div>
  `).join('');
}

document.getElementById('openReleaseModalBtn').addEventListener('click', () => {
  const title = prompt('Titre de la nouvelle sortie :');
  if (!title) return;
  const isrc = 'GA-GAR-26-' + Math.floor(10000 + Math.random() * 89999);
  state.releases.unshift({
    id: Date.now(),
    title: title.trim(),
    artist: state.user ? state.user.name : 'Artiste GAR',
    year: 2026,
    acp: { a: 40, c: 35, p: 25 },
    isrc
  });
  saveState();
  updateAllUI();
});

// --- 5. GESTION DES DROITS ACP (AUTEUR · COMPOSITEUR · PRODUCTEUR) ---
function refreshAcpSection() {
  const sel = document.getElementById('acpWorkSelect');
  if (!sel) return;
  sel.innerHTML = state.releases.map((r, i) => `<option value="${i}">${r.title} (${r.isrc})</option>`).join('');
  document.getElementById('acpPoolLabel').textContent = state.balance.toLocaleString('fr-FR') + ' FCFA';
  previewAcp();
}

function previewAcp() {
  const a = Number(document.getElementById('acpA').value) || 0;
  const c = Number(document.getElementById('acpC').value) || 0;
  const p = Number(document.getElementById('acpP').value) || 0;
  const sum = a + c + p;
  const valEl = document.getElementById('acpValidation');

  if (sum !== 100) {
    valEl.className = 'note err';
    valEl.textContent = `⚠️ Total actuel : ${sum} % (doit être égal à 100 %)`;
  } else {
    valEl.className = 'note ok';
    valEl.textContent = `✅ Total : 100 % (Répartition ACP conforme)`;
  }

  const pool = state.balance;
  const breakdownHTML = `
    <div class="acp-pill"><span>✍️ Auteur — Paroles (${a}%)</span><strong>${Math.round(pool * a / 100).toLocaleString('fr-FR')} FCFA</strong></div>
    <div class="acp-pill"><span>🎼 Compositeur — Musique (${c}%)</span><strong>${Math.round(pool * c / 100).toLocaleString('fr-FR')} FCFA</strong></div>
    <div class="acp-pill"><span>🎛️ Producteur — Master (${p}%)</span><strong>${Math.round(pool * p / 100).toLocaleString('fr-FR')} FCFA</strong></div>
  `;
  document.getElementById('acpBreakdown').innerHTML = breakdownHTML;
  document.getElementById('dashAcpSummary').innerHTML = breakdownHTML;
}

function saveAcpSplit() {
  const idx = Number(document.getElementById('acpWorkSelect').value);
  const a = Number(document.getElementById('acpA').value) || 0;
  const c = Number(document.getElementById('acpC').value) || 0;
  const p = Number(document.getElementById('acpP').value) || 0;
  if (a + c + p !== 100) return alert('La somme A + C + P doit faire exactement 100 %.');
  state.releases[idx].acp = { a, c, p };
  saveState();
  updateAllUI();
  alert(`Contrat ACP enregistré pour "${state.releases[idx].title}" : Auteur ${a}% / Compositeur ${c}% / Producteur ${p}%.`);
}

// --- 6. CERTIFICATION SHA-256 ---
document.getElementById('certForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('workTitle').value.trim();
  const artist = document.getElementById('workArtist').value.trim();
  const file = document.getElementById('workFile').files[0];

  const buffer = file ? await file.arrayBuffer() : new TextEncoder().encode(title + artist + Date.now());
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  const isrc = 'GA-GAR-26-' + Math.floor(10000 + Math.random() * 89999);
  const date = new Date().toLocaleString('fr-FR');

  state.certificates.unshift({ title, artist, isrc, hash, date });
  saveState();
  updateAllUI();

  document.getElementById('certContent').innerHTML = `
    <div class="certificat">
      <h2>🛡️ CERTIFICAT D'ANTÉRIORITÉ GAR · ACP</h2>
      <p><b>Œuvre :</b> ${title}</p>
      <p><b>Ayants droit (ACP) :</b> ${artist}</p>
      <p><b>Code ISRC attribué :</b> ${isrc}</p>
      <p><b>Empreinte SHA-256 :</b><br>${hash}</p>
      <p><b>Horodatage :</b> ${date}</p>
      <p class="muted" style="margin-top:10px">Preuve cryptographique complémentaire aux dépôts OAPI / BUGADA / SACEM.</p>
    </div>
  `;
  document.getElementById('certModal').classList.remove('hidden');
});

document.getElementById('closeModal').addEventListener('click', () => {
  document.getElementById('certModal').classList.add('hidden');
});

// --- 7. RETRAITS & API WAVE ---
function toggleWaveBox() {
  const m = document.getElementById('paymentMethod').value;
  document.getElementById('waveEndpointBox').style.display = m === 'wave' ? 'block' : 'none';
}

function renderHistory() {
  document.getElementById('withdrawHistory').innerHTML = state.withdrawals.map(w => `
    <li><strong>${w.amount.toLocaleString('fr-FR')} FCFA</strong> via ${w.method}<br><small class="muted">${w.date} · <span class="positive">${w.status}</span></small></li>
  `).join('');
}

document.getElementById('withdrawBtn').addEventListener('click', async () => {
  const method = document.getElementById('paymentMethod').value;
  const amount = parseInt(document.getElementById('withdrawAmount').value, 10);
  const phone = document.getElementById('withdrawPhone').value.trim();
  const waveUrl = document.getElementById('waveApiUrl').value.trim();

  if (!amount || amount < 1000) return alert('Montant minimum : 1 000 FCFA');
  if (amount > state.balance) return alert('Solde insuffisant.');

  const labels = {
    wave: 'Wave Mobile Money', airtel: 'Airtel Money', mtn: 'MTN Mobile Money',
    orange: 'Orange Money', moov: 'Moov Money', bank: 'Virement Bancaire'
  };

  // Si l'utilisateur a branché un vrai serveur Wave API
  if (method === 'wave' && waveUrl) {
    try {
      const res = await fetch(waveUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, mobile: phone, name: state.user ? state.user.name : 'Artiste GAR' })
      });
      const data = await res.json();
      if (!res.ok) return alert('Erreur Wave API : ' + (data.error || 'Échec du transfert'));
    } catch (err) {
      return alert('Impossible de joindre le serveur Wave API. Vérifiez l’URL ou laissez vide pour tester en simulation.');
    }
  }

  state.balance -= amount;
  state.withdrawals.unshift({
    date: new Date().toLocaleDateString('fr-FR'),
    amount,
    method: `${labels[method]} (${phone})`,
    status: (method === 'wave' && waveUrl) ? 'Envoyé via Wave API' : 'Validé (Simulation)'
  });
  saveState();
  updateAllUI();
  document.getElementById('withdrawAmount').value = '';
  alert(`Paiement de ${amount.toLocaleString('fr-FR')} FCFA traité via ${labels[method]} !`);
});

// --- 8. LECTEUR AUDIO CONTINU STYLE SPOTIFY ---
let currentTrackIndex = 0, isPlaying = false, elapsedSec = 0, playTimer = null, audioCtx = null;

function playTrack(idx) {
  currentTrackIndex = idx;
  const t = state.releases[currentTrackIndex];
  if (!t) return;
  document.getElementById('plTitle').textContent = t.title;
  document.getElementById('plArtist').textContent = `${t.artist} · ACP: ${t.acp.a}/${t.acp.c}/${t.acp.p}`;
  elapsedSec = 0;
  isPlaying = true;
  document.getElementById('plPlayBtn').textContent = '⏸';
  startSynthLoop(t.id);
}

function togglePlay() {
  if (!isPlaying) {
    isPlaying = true;
    document.getElementById('plPlayBtn').textContent = '⏸';
    startSynthLoop(currentTrackIndex + 1);
  } else {
    isPlaying = false;
    document.getElementById('plPlayBtn').textContent = '▶';
    clearInterval(playTimer);
    document.getElementById('plBadge').textContent = '⏸ EN PAUSE';
  }
}

function nextTrack() { playTrack((currentTrackIndex + 1) % state.releases.length); }
function prevTrack() { playTrack((currentTrackIndex - 1 + state.releases.length) % state.releases.length); }
function seekAudio(v) { elapsedSec = Math.floor(v * 1.95); }

function startSynthLoop(seed) {
  clearInterval(playTimer);
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) {}

  const scale = [261.63, 329.63, 392.00, 440.00, 523.25];
  playTimer = setInterval(() => {
    if (!isPlaying) return;
    elapsedSec++;
    state.streams += 1;
    state.balance += state.ratePerStream;
    saveState();

    document.getElementById('totalStreams').textContent = state.streams.toLocaleString('fr-FR');
    document.getElementById('monthlyRevenue').textContent = (state.streams * state.ratePerStream).toLocaleString('fr-FR') + ' FCFA';
    document.getElementById('balance').textContent = state.balance.toLocaleString('fr-FR') + ' FCFA';
    document.getElementById('balanceRoyalties').textContent = state.balance.toLocaleString('fr-FR') + ' FCFA';
    document.getElementById('plBadge').textContent = `● EN LECTURE (+${elapsedSec * state.ratePerStream} FCFA)`;
    document.getElementById('plSeek').value = Math.min(100, Math.floor((elapsedSec / 195) * 100));
    document.getElementById('plTimeCur').textContent = `${Math.floor(elapsedSec / 60)}:${('0' + (elapsedSec % 60)).slice(-2)}`;

    if (audioCtx) {
      const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = scale[(elapsedSec + seed) % scale.length];
      g.gain.setValueAtTime(0.03, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.36);
    }
  }, 1000);
}

// Initialisation
applyUserUI();
updateAllUI();
