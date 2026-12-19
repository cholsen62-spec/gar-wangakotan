// ===== CONFIGURATION SUPABASE (optionnelle pour la production) =====
// Remplacez par vos clés publiques (anon key) uniquement :
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const sb = (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

if (sb) {
  document.getElementById("supabase-status").textContent = "Connecté";
}

// ===== CATALOGUE DES 13 TITRES (remplacez audioUrl par vos liens MP3 / CDN) =====
const TRACKS = [
  { id: 1, title: "Ombre de lumière", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "Afro-Mystique", audioUrl: "" },
  { id: 2, title: "Centre d'étoiles", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "R&B", audioUrl: "" },
  { id: 3, title: "C'est fini", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "Afrobeats", audioUrl: "" },
  { id: 4, title: "On s'est trouvé", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "Zouk", audioUrl: "" },
  { id: 5, title: "Malembe Love", artist: "Olsen TCHIBINDA", country: "Congo", genre: "Afrobeats", audioUrl: "" },
  { id: 6, title: "Mwene Mbine IV", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "Afro-Mystique", audioUrl: "" },
  { id: 7, title: "Quelques lumières d'après l'ombre", artist: "Olsen TCHIBINDA", country: "Gabon", genre: "Soul", audioUrl: "" },
  { id: 8, title: "Orbite du cœur", artist: "Olsen TCHIBINDA", country: "Cameroun", genre: "Amapiano", audioUrl: "" },
  { id: 9, title: "Libreville Nocturne", artist: "Collectif GAR", country: "Gabon", genre: "Rap", audioUrl: "" },
  { id: 10, title: "Fleuve Congo", artist: "Collectif GAR", country: "Congo", genre: "Rumba", audioUrl: "" },
  { id: 11, title: "Nuit de Douala", artist: "Collectif GAR", country: "Cameroun", genre: "Makossa", audioUrl: "" },
  { id: 12, title: "Bangui Éternel", artist: "Collectif GAR", country: "RCA", genre: "Afro-Soul", audioUrl: "" },
  { id: 13, title: "Mille Collines", artist: "Collectif GAR", country: "Rwanda", genre: "Afrobeats", audioUrl: "" }
];

const VIDEOS = [
  { title: "Ombre de lumière (Clip officiel)", creator: "Olsen TCHIBINDA", type: "Clip" },
  { title: "Scène d'Afrique centrale — Documentaire", creator: "GAR Cinema", type: "Documentaire" },
  { title: "ALTICA : Veines Primordiales — Teaser", creator: "T.C.O.", type: "Série" }
];

let currentCountry = "all";
let showFavsOnly = false;
let currentTrackIndex = -1;
let favorites = JSON.parse(localStorage.getItem("ngomo_favs") || "[]");
let deposits = JSON.parse(localStorage.getItem("ngomo_deposits") || "[]");

// ===== NAVIGATION =====
function switchView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(`view-${viewId}`);
  const btn = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (target) target.classList.add("active");
  if (btn) btn.classList.add("active");
}
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// ===== RENDU CATALOGUE & VIDÉOS =====
function renderTracks() {
  const query = document.getElementById("search-input").value.toLowerCase();
  const grid = document.getElementById("tracks-grid");
  const filtered = TRACKS.filter(t => {
    const matchCountry = currentCountry === "all" || t.country === currentCountry;
    const matchQuery = `${t.title} ${t.artist} ${t.country} ${t.genre}`.toLowerCase().includes(query);
    const matchFav = !showFavsOnly || favorites.includes(t.id);
    return matchCountry && matchQuery && matchFav;
  });

  grid.innerHTML = filtered.map(t => {
    const isFav = favorites.includes(t.id);
    return `
      <div class="card">
        <div class="card-cover">♪</div>
        <div class="card-title">${t.title}</div>
        <div class="card-meta">${t.artist} · ${t.country} · ${t.genre}</div>
        <div class="card-actions">
          <button class="btn-primary" onclick="playTrack(${t.id})">Écouter</button>
          <button class="btn-secondary" onclick="toggleFav(${t.id})">${isFav ? "♥" : "♡"}</button>
        </div>
      </div>`;
  }).join("") || `<p class="muted">Aucun titre ne correspond à votre filtre.</p>`;
}

function renderVideos() {
  document.getElementById("video-grid").innerHTML = VIDEOS.map(v => `
    <div class="card">
      <div class="card-cover">▶</div>
      <div class="card-title">${v.title}</div>
      <div class="card-meta">${v.creator} · ${v.type}</div>
    </div>`).join("");
}

function toggleFav(id) {
  favorites = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
  localStorage.setItem("ngomo_favs", JSON.stringify(favorites));
  renderTracks();
}

document.getElementById("search-input").addEventListener("input", renderTracks);
document.getElementById("btn-filter-fav").addEventListener("click", (e) => {
  showFavsOnly = !showFavsOnly;
  e.target.classList.toggle("active", showFavsOnly);
  renderTracks();
});
document.querySelectorAll("#country-filters .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#country-filters .chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    currentCountry = chip.dataset.country;
    renderTracks();
  });
});

// ===== LECTEUR AUDIO & ÉGALISEUR 5 BANDES =====
const audioEl = document.getElementById("audio-el");
const btnPlay = document.getElementById("btn-play");
const seekBar = document.getElementById("seek-bar");
let audioCtx, filters = [];

function initEqualizer() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioCtx.createMediaElementSource(audioEl);
  const freqs = [60, 230, 910, 3600, 14000];
  filters = freqs.map((f, i) => {
    const filter = audioCtx.createBiquadFilter();
    filter.type = i === 0 ? "lowshelf" : i === freqs.length - 1 ? "highshelf" : "peaking";
    filter.frequency.value = f;
    filter.gain.value = 0;
    return filter;
  });
  source.connect(filters[0]);
  for (let i = 0; i < filters.length - 1; i++) filters[i].connect(filters[i + 1]);
  filters[filters.length - 1].connect(audioCtx.destination);
}

document.querySelectorAll("[data-eq]").forEach(slider => {
  slider.addEventListener("input", () => {
    initEqualizer();
    const idx = Number(slider.dataset.eq);
    if (filters[idx]) filters[idx].gain.value = Number(slider.value);
  });
});

document.getElementById("btn-eq-reset").addEventListener("click", () => {
  document.querySelectorAll("[data-eq]").forEach((s, i) => {
    s.value = 0;
    if (filters[i]) filters[i].gain.value = 0;
  });
});

function playTrack(id) {
  const idx = TRACKS.findIndex(t => t.id === id);
  if (idx === -1) return;
  currentTrackIndex = idx;
  const t = TRACKS[idx];
  document.getElementById("player-title").textContent = t.title;
  document.getElementById("player-artist").textContent = `${t.artist} · ${t.country}`;
  if (t.audioUrl) {
    initEqualizer();
    audioEl.src = t.audioUrl;
    audioEl.play();
    btnPlay.textContent = "⏸";
  } else {
    alert(`Ajoutez l'URL MP3 du titre "${t.title}" dans app.js (champ audioUrl) pour lancer la lecture audio.`);
  }
}

btnPlay.addEventListener("click", () => {
  if (!audioEl.src) return;
  if (audioEl.paused) { audioEl.play(); btnPlay.textContent = "⏸"; }
  else { audioEl.pause(); btnPlay.textContent = "▶"; }
});
document.getElementById("btn-prev").addEventListener("click", () => {
  if (currentTrackIndex > 0) playTrack(TRACKS[currentTrackIndex - 1].id);
});
document.getElementById("btn-next").addEventListener("click", () => {
  if (currentTrackIndex < TRACKS.length - 1) playTrack(TRACKS[currentTrackIndex + 1].id);
});
audioEl.addEventListener("timeupdate", () => {
  if (!audioEl.duration) return;
  seekBar.value = (audioEl.currentTime / audioEl.duration) * 100;
  document.getElementById("time-display").textContent =
    `${Math.floor(audioEl.currentTime / 60)}:${String(Math.floor(audioEl.currentTime % 60)).padStart(2, "0")} / ${Math.floor(audioEl.duration / 60)}:${String(Math.floor(audioEl.duration % 60)).padStart(2, "0")}`;
});
seekBar.addEventListener("input", () => {
  if (audioEl.duration) audioEl.currentTime = (seekBar.value / 100) * audioEl.duration;
});

// ===== EMPREINTE SHA-256 =====
async function computeSHA256(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function renderDeposits() {
  document.getElementById("stat-certs").textContent = deposits.length;
  document.getElementById("deposits-list").innerHTML = deposits.map(d => `
    <div class="panel">
      <strong>${d.title}</strong> — ${d.artist} (${d.country})
      <div class="tiny-note">Date : ${d.createdAt}</div>
      <div class="sha-box">SHA-256 : ${d.hash}</div>
    </div>`).join("") || `<p class="muted">Aucun dépôt pour le moment.</p>`;
}

document.getElementById("sha-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const file = document.getElementById("work-file").files[0];
  if (!file) return;
  const hash = await computeSHA256(file);
  const record = {
    title: document.getElementById("work-title").value.trim(),
    artist: document.getElementById("work-artist").value.trim(),
    country: document.getElementById("work-country").value,
    hash,
    createdAt: new Date().toLocaleString("fr-FR")
  };
  deposits.unshift(record);
  localStorage.setItem("ngomo_deposits", JSON.stringify(deposits));
  const box = document.getElementById("sha-result");
  box.textContent = `Certificat généré ! SHA-256 : ${hash}`;
  box.classList.remove("hidden");
  renderDeposits();

  if (sb) {
    await sb.from("works_deposits").insert([{
      title: record.title, artist_name: record.artist, country: record.country, sha256_hash: hash
    }]);
  }
});

// ===== MODAL AUTHENTIFICATION =====
const authModal = document.getElementById("auth-modal");
document.getElementById("btn-auth-open").addEventListener("click", () => authModal.classList.remove("hidden"));
document.getElementById("btn-auth-close").addEventListener("click", () => authModal.classList.add("hidden"));
document.getElementById("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("auth-msg");
  if (!sb) {
    msg.textContent = "Ajoutez SUPABASE_URL et SUPABASE_ANON_KEY dans app.js pour activer la vraie connexion.";
    return;
  }
  const { error } = await sb.auth.signInWithPassword({
    email: document.getElementById("auth-email").value,
    password: document.getElementById("auth-password").value
  });
  msg.textContent = error ? error.message : "Connecté avec succès !";
});

document.getElementById("btn-subscribe").addEventListener("click", () => {
  alert("Simulation Mobile Money enregistrée. En production, connectez ce bouton à votre Edge Function Flutterwave.");
});

// ===== INITIALISATION =====
renderTracks();
renderVideos();
renderDeposits();
