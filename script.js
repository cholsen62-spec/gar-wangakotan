const $ = s => document.querySelector(s);
const esc = s => String(s || '').replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const MUSIC_DB = [
  { id: 'm1', title: 'Symphonie des Continents', artist: 'Olsen TCHIBINDA & Ngomo', region: 'Afrique', cover: 'IMG_1899.jpeg', freq: 261.6 },
  { id: 'm2', title: 'Ombre de lumière', artist: 'Olsen TCHIBINDA', region: 'Afrique', cover: 'IMG_1897.jpeg', freq: 293.7 },
  { id: 'm3', title: 'Nuit Électrique & Scène', artist: 'GAR Live Collective', region: 'Europe', cover: 'IMG_1894.jpeg', freq: 329.6 },
  { id: 'm4', title: 'Kyoto Midnight Koto', artist: 'Kenji Sato (Tokyo)', region: 'Asie', cover: 'IMG_1893.jpeg', freq: 349.2 },
  { id: 'm5', title: 'Festival des Lumières', artist: 'Sofia Reyes', region: 'Europe', cover: 'IMG_1890.jpeg', freq: 392.0 },
  { id: 'm6', title: 'Carnaval & Rythmes du Sud', artist: 'Mateus Silva', region: 'Amériques', cover: 'IMG_1895.jpeg', freq: 440.0 },
  { id: 'm7', title: 'Terrasse d’Amis & Soul', artist: 'Olsen TCHIBINDA', region: 'Amériques', cover: 'IMG_1896.jpeg', freq: 493.9 },
  { id: 'm8', title: 'Club Neon Groove', artist: 'DJ & Collective', region: 'Europe', cover: 'IMG_1898.jpeg', freq: 277.2 }
].map(x => ({ ...x, audioUrl: null, cert: null }));

const VIDEO_DB = [
  { id: 'v1', type: 'cinema', title: 'GAR Night Concert — Scène Néon', tag: 'CONCERT · HD', region: 'Europe', cover: 'IMG_1894.jpeg', clipImgs: ['IMG_1894.jpeg', 'IMG_1893.jpeg', 'IMG_1890.jpeg'], synopsis: 'Ambiance concert live, projecteurs et foule en mouvement. Produit par GAR Universe (T.C.O).' },
  { id: 'v2', type: 'cinema', title: 'Soirée Rythme & Danse', tag: 'LIVE CLIP · HD', region: 'Afrique', cover: 'IMG_1899.jpeg', clipImgs: ['IMG_1899.jpeg', 'IMG_1897.jpeg', 'IMG_1895.jpeg'], synopsis: 'Énergie de la danse et lumières chaudes en soirée.' },
  { id: 'v3', type: 'anime', title: 'SPIRIT-VERSE : Épisode 1', tag: 'ANIME · VOSTFR', region: 'Asie', cover: 'IMG_1891.jpeg', clipImgs: ['IMG_1891.jpeg', 'IMG_1890.jpeg', 'IMG_1893.jpeg'], synopsis: 'Aventure visuelle et musicale au cœur de l’univers SPIRIT-VERSE.' },
  { id: 'v4', type: 'cinema', title: 'Garden Session & Amis', tag: 'GRATUIT · HD', region: 'Amériques', cover: 'IMG_1896.jpeg', clipImgs: ['IMG_1896.jpeg', 'IMG_1899.jpeg', 'IMG_1898.jpeg'], synopsis: 'Moment convivial en plein air et partage musical.' },
  { id: 'v5', type: 'anime', title: 'Neon Pulse Club Chronicle', tag: 'ANIME · 10+', region: 'Asie', cover: 'IMG_1898.jpeg', clipImgs: ['IMG_1898.jpeg', 'IMG_1894.jpeg', 'IMG_1897.jpeg'], synopsis: 'Chronique visuelle nocturne sur la piste de danse.' },
  { id: 'v6', type: 'cinema', title: 'Confetti & Grande Scène', tag: 'FESTIVAL · HD', region: 'Europe', cover: 'IMG_1895.jpeg', clipImgs: ['IMG_1895.jpeg', 'IMG_1891.jpeg', 'IMG_1890.jpeg'], synopsis: 'Final de festival avec confettis et scène lumineuse.' }
];

const MANGA_DB = [
  {
    title: 'SPIRIT-VERSE — Chapitre 1 : L’Énergie de la Scène',
    pages: [
      { img: 'IMG_1894.jpeg', text: 'Planche 1 — Les projecteurs s’allument sur la grande scène et l’énergie monte.' },
      { img: 'IMG_1899.jpeg', text: 'Planche 2 — Le rythme entraîne le public dans un mouvement collectif.' }
    ]
  },
  {
    title: 'GAR Night — Chapitre 2 : Lumière & Rythme',
    pages: [
      { img: 'IMG_1897.jpeg', text: 'Planche 1 — Reflets violets et or sous la musique.' },
      { img: 'IMG_1896.jpeg', text: 'Planche 2 — Retrouvailles et partage autour de la création.' }
    ]
  }
];

const CULTURES = [
  { title: 'Scène Lumière & Foule', origin: 'Concert & Live', img: 'IMG_1894.jpeg' },
  { title: 'Soirée Dorée & Danse', origin: 'Musique & Mouvement', img: 'IMG_1899.jpeg' },
  { title: 'Fumée & Projecteurs', origin: 'Festival Nocturne', img: 'IMG_1893.jpeg' },
  { title: 'Ambiance Club & Boules à Facettes', origin: 'Soirée & Mix', img: 'IMG_1898.jpeg' },
  { title: 'Confettis & Célébration', origin: 'Scène Internationale', img: 'IMG_1895.jpeg' },
  { title: 'Reflets Néon & Rythme', origin: 'Création Visuelle', img: 'IMG_1897.jpeg' },
  { title: 'Faisceaux Bleus & Scène', origin: 'Spectacle Live', img: 'IMG_1890.jpeg' },
  { title: 'Mains Levées & Émotion', origin: 'Public Mondial', img: 'IMG_1891.jpeg' },
  { title: 'Soirée Conviviale', origin: 'Rencontres & Arts', img: 'IMG_1896.jpeg' },
  { title: 'Palmiers & Fête Nocturne', origin: 'Tropical Night', img: 'IMG_1900.jpeg' }
];

let watchlist = JSON.parse(localStorage.getItem('gar_watchlist') || '["v1","v3"]');
let activeFilter = 'ALL';
let curTrack = 0;
let playing = false;
const audioEl = new Audio();
let audioCtx = null;
let synthLoop = null;
let clipTimer = null;

function stopSynth() { if (synthLoop) { clearInterval(synthLoop); synthLoop = null; } }
function startSynth(freq) {
  stopSynth();
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = [1, 1.25, 1.5, 1.875, 1.5, 1.25];
    let i = 0;
    const tick = () => {
      if (!playing) return;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq * notes[i % notes.length];
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.44);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.45);
      i++;
    };
    tick();
    synthLoop = setInterval(tick, 470);
  } catch (e) {}
}

function playMusic(idx) {
  const t = MUSIC_DB[idx];
  if (!t) return;
  curTrack = idx;
  $('#pdTitle').textContent = t.title;
  $('#pdArtist').textContent = `${t.artist} · ${t.region}`;
  $('#pdImg').src = t.cover;
  audioEl.pause(); stopSynth();
  if (t.audioUrl) {
    audioEl.src = t.audioUrl;
    audioEl.play();
    playing = true;
  } else {
    playing = true;
    startSynth(t.freq);
    toast(`Lecture : ${t.title}`);
  }
  $('#pdPlay').textContent = '⏸';
  renderAll();
}

function runAnimatedVideo(imgs, title) {
  switchView('cinema');
  const canvas = $('#generatedVideoCanvas');
  const video = $('#theaterVideo');
  const overlay = $('#theaterOverlay');
  video.style.display = 'none';
  overlay.style.display = 'none';
  canvas.style.display = 'block';
  if (clipTimer) clearInterval(clipTimer);
  if (!playing) playMusic(curTrack);

  const ctx = canvas.getContext('2d');
  const loaded = imgs.map(src => { const im = new Image(); im.src = src; return im; });
  let step = 0;

  const drawFrame = () => {
    const im = loaded[step % loaded.length];
    const scale = 1 + (step % 10) * 0.015;
    ctx.fillStyle = '#0c0b10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (im.complete && im.naturalWidth) {
      const w = canvas.width * scale, h = canvas.height * scale;
      ctx.globalAlpha = 0.72;
      ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(12,11,16,0.55)';
    ctx.fillRect(0, canvas.height - 90, canvas.width, 90);
    ctx.fillStyle = '#f4dca9';
    ctx.font = 'bold 26px Manrope, sans-serif';
    ctx.fillText(title, 28, canvas.height - 46);
    ctx.fillStyle = '#dcd6e8';
    ctx.font = '15px DM Sans, sans-serif';
    ctx.fillText('GAR UNIVERSE STUDIO · T.C.O', 28, canvas.height - 20);
    step++;
  };

  drawFrame();
  clipTimer = setInterval(drawFrame, 650);
  toast(`Vidéo lancée : ${title}`);
}

$('#createVideoBtn').onclick = () => {
  const title = $('#vidGenTitle').value.trim() || 'GAR Video Clip';
  const theme = $('#vidGenTheme').value;
  const sets = {
    concert: ['IMG_1894.jpeg', 'IMG_1893.jpeg', 'IMG_1890.jpeg', 'IMG_1891.jpeg'],
    party: ['IMG_1899.jpeg', 'IMG_1897.jpeg', 'IMG_1895.jpeg', 'IMG_1898.jpeg', 'IMG_1900.jpeg'],
    world: ['IMG_1896.jpeg', 'IMG_1894.jpeg', 'IMG_1899.jpeg']
  };
  runAnimatedVideo(sets[theme] || sets.concert, title);
};

$('#thGenClipBtn').onclick = () => {
  const item = VIDEO_DB.find(v => v.title === $('#thTitle').textContent) || VIDEO_DB[0];
  runAnimatedVideo(item.clipImgs || ['IMG_1894.jpeg', 'IMG_1899.jpeg'], item.title);
};

$('#pdPlay').onclick = () => {
  if (playing) { audioEl.pause(); stopSynth(); playing = false; $('#pdPlay').textContent = '▶'; renderAll(); }
  else playMusic(curTrack);
};
$('#pdPrev').onclick = () => playMusic((curTrack - 1 + MUSIC_DB.length) % MUSIC_DB.length);
$('#pdNext').onclick = () => playMusic((curTrack + 1) % MUSIC_DB.length);
$('#pdDownload').onclick = () => {
  const t = MUSIC_DB[curTrack];
  if (t.audioUrl) { const a = document.createElement('a'); a.href = t.audioUrl; a.download = `${t.title}.mp3`; a.click(); }
  else toast('Importez un fichier MP3/MP4 dans Studio pour le télécharger.');
};
audioEl.ontimeupdate = () => {
  if (!audioEl.duration) return;
  $('#pdSeek').value = (audioEl.currentTime / audioEl.duration) * 100;
  const f = s => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  $('#pdCur').textContent = f(audioEl.currentTime);
  $('#pdDur').textContent = f(audioEl.duration);
};
$('#pdSeek').oninput = e => { if (audioEl.duration) audioEl.currentTime = (e.target.value / 100) * audioEl.duration; };

const DRUMS = [
  { name: 'Kick Afro', f: 90, steps: [1,0,0,1,0,0,1,0] },
  { name: 'Snare', f: 220, steps: [0,0,1,0,0,0,1,0] },
  { name: 'Hi-Hat', f: 880, steps: [1,1,1,1,1,1,1,1] },
  { name: 'Synth Lead', f: 392, steps: [1,0,1,0,0,1,0,1] }
];
let seqPlaying = false, seqTimer = null, seqCol = 0;

function renderSequencer() {
  $('#sequencerBoard').innerHTML = DRUMS.map((row, r) => `
    <div class="seq-row">
      <span class="seq-label">${row.name}</span>
      ${row.steps.map((on, c) => `<button type="button" class="seq-pad ${on ? 'on' : ''}" data-r="${r}" data-c="${c}"></button>`).join('')}
    </div>
  `).join('');
}

$('#sequencerBoard').onclick = e => {
  const pad = e.target.closest('.seq-pad');
  if (!pad) return;
  const r = Number(pad.dataset.r), c = Number(pad.dataset.c);
  DRUMS[r].steps[c] = DRUMS[r].steps[c] ? 0 : 1;
  pad.classList.toggle('on');
};

$('#seqPlayBtn').onclick = () => {
  if (seqPlaying) { clearInterval(seqTimer); seqPlaying = false; $('#seqPlayBtn').textContent = '▶ Lancer le Beat (112 BPM)'; return; }
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  seqPlaying = true;
  $('#seqPlayBtn').textContent = '⏸ Arrêter le Beat';
  seqTimer = setInterval(() => {
    document.querySelectorAll('.seq-pad').forEach(p => p.classList.toggle('now', Number(p.dataset.c) === seqCol));
    DRUMS.forEach(d => {
      if (d.steps[seqCol]) {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = d.f;
        g.gain.setValueAtTime(0.14, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(); o.stop(audioCtx.currentTime + 0.17);
      }
    });
    seqCol = (seqCol + 1) % 8;
  }, 260);
};
$('#seqClearBtn').onclick = () => { DRUMS.forEach(d => d.steps.fill(0)); renderSequencer(); };

const DB_NAME = 'gar_universe_v7';
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = e => e.target.result.createObjectStore('works', { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function restoreWorks() {
  try {
    const db = await openDB();
    const items = await new Promise(res => {
      const r = db.transaction('works', 'readonly').objectStore('works').getAll();
      r.onsuccess = () => res(r.result || []);
    });
    items.forEach(it => {
      const url = it.blob ? URL.createObjectURL(it.blob) : null;
      if (it.blob && it.blob.type.startsWith('video/')) {
        VIDEO_DB.unshift({ id: it.id, type: 'cinema', title: it.title, tag: 'VIDÉO · IMPORTÉE', region: it.region, cover: 'IMG_1894.jpeg', videoUrl: url, synopsis: `Fichier certifié ${it.cert} par ${it.artist}.` });
      } else {
        const found = MUSIC_DB.find(m => m.id === it.id || norm(m.title) === norm(it.title));
        if (found) { found.audioUrl = url; found.cert = it.cert; }
        else MUSIC_DB.unshift({ id: it.id, title: it.title, artist: it.artist, region: it.region, cover: 'IMG_1899.jpeg', freq: 330, audioUrl: url, cert: it.cert });
      }
    });
    $('#myLocalWorks').innerHTML = items.map(it => `<div style="padding:8px 0;border-top:1px solid var(--line);font-size:12px"><strong>${esc(it.title)}</strong> · ${esc(it.cert)}<br><small class="muted">SHA-256 : ${it.hash}</small></div>`).join('');
    renderAll();
  } catch (e) {}
}

$('#uploadForm').onsubmit = async e => {
  e.preventDefault();
  const files = [...$('#upFiles').files];
  if (!files.length) return;
  const sA = Number($('#sAuthor').value) || 0, sC = Number($('#sComp').value) || 0, sP = Number($('#sProd').value) || 0;
  if (sA + sC + sP !== 100) return toast('Les parts doivent totaliser 100 %.');

  const db = await openDB();
  for (const f of files) {
    const buf = await f.arrayBuffer();
    const dig = await crypto.subtle.digest('SHA-256', buf);
    const hash = [...new Uint8Array(dig)].map(b => b.toString(16).padStart(2, '0')).join('');
    const cert = `GAR-${hash.slice(0, 8).toUpperCase()}`;
    const title = ($('#upTitle').value.trim() && files.length === 1) ? $('#upTitle').value.trim() : f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    const artist = $('#upArtist').value.trim() || 'Olsen TCHIBINDA';
    const region = $('#upRegion').value;
    const id = 'w-' + Date.now() + Math.random().toString(36).slice(2, 5);

    db.transaction('works', 'readwrite').objectStore('works').put({ id, title, artist, region, cert, hash, blob: f });
    $('#certDisplay').innerHTML = `<strong>Certificat généré : ${cert}</strong><br>Œuvre : ${esc(title)}<br>SHA-256 : ${hash}`;
  }
  $('#upFiles').value = '';
  toast(`${files.length} fichier(s) enregistré(s) et certifié(s) !`);
  restoreWorks();
};

$('#wipeLocalBtn').onclick = async () => {
  const db = await openDB();
  db.transaction('works', 'readwrite').objectStore('works').clear();
  location.reload();
};

function renderAll() {
  const q = $('#searchInput').value.toLowerCase().trim();
  const match = item => {
    const okF = activeFilter === 'ALL' || item.region === activeFilter || (activeFilter === 'Gratuit' && (item.tag || '').includes('GRATUIT'));
    const okQ = !q || item.title.toLowerCase().includes(q) || (item.artist || '').toLowerCase().includes(q) || (item.region || '').toLowerCase().includes(q);
    return okF && okQ;
  };

  const tracksHTML = MUSIC_DB.map((t, idx) => ({ t, idx })).filter(({ t }) => match(t)).map(({ t, idx }) => {
    const isAct = curTrack === idx && playing;
    return `
      <div class="track-card ${isAct ? 'active' : ''}">
        <div class="tc-cover" data-play="${idx}">
          <img src="${t.cover}" alt="" />
          <span>${isAct ? '⏸' : '▶'}</span>
        </div>
        <div class="tc-meta">
          <strong>${esc(t.title)}</strong>
          <small>${esc(t.artist)} · ${esc(t.region)} ${t.cert ? '· ' + t.cert : ''}</small>
        </div>
        ${t.audioUrl ? `<a class="btn-secondary btn-sm" href="${t.audioUrl}" download="${esc(t.title)}.mp3">⬇</a>` : `<button class="btn-secondary btn-sm" data-play="${idx}">▶</button>`}
      </div>
    `;
  }).join('');

  $('#homeTracksGrid').innerHTML = tracksHTML;
  $('#artistTabTracks').innerHTML = `<div class="tracks-grid">${tracksHTML}</div>`;

  const posterHTML = item => `
    <article class="poster-card">
      <div class="poster-img-wrap">
        <img src="${item.cover}" alt="${esc(item.title)}" />
        <div class="poster-badges"><span class="badge-gold">${esc(item.tag)}</span></div>
      </div>
      <div class="poster-body">
        <div>
          <strong>${esc(item.title)}</strong>
          <small>${esc(item.region)}</small>
        </div>
        <div class="hero-actions">
          <button class="btn-primary btn-sm" data-watch-id="${item.id}">▶ Regarder</button>
          <button class="btn-secondary btn-sm" data-fav-id="${item.id}">${watchlist.includes(item.id) ? '★' : '+'}</button>
        </div>
      </div>
    </article>
  `;

  $('#homePostersRow').innerHTML = VIDEO_DB.filter(match).map(posterHTML).join('');
  $('#cinemaCatalogRow').innerHTML = VIDEO_DB.filter(v => v.type === 'cinema').map(posterHTML).join('');
  $('#animeCatalogRow').innerHTML = VIDEO_DB.filter(v => v.type === 'anime').map(posterHTML).join('');
  $('#artistTabVideos').innerHTML = VIDEO_DB.map(posterHTML).join('');
  $('#watchlistContainer').innerHTML = VIDEO_DB.filter(v => watchlist.includes(v.id)).map(posterHTML).join('') || '<p class="muted">Votre Watchlist est vide.</p>';

  const cultHTML = CULTURES.map(c => `
    <div class="culture-card">
      <img src="${c.img}" alt="${esc(c.title)}" />
      <div class="culture-cap">
        <span class="kicker">${esc(c.origin)}</span>
        <strong>${esc(c.title)}</strong>
      </div>
    </div>
  `).join('');
  $('#homeCultureStrip').innerHTML = cultHTML;
  $('#fullCultureGrid').innerHTML = cultHTML;
}

$('#azBar').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button type="button" data-az="${l}">${l}</button>`).join('');

let mIdx = 0;
function loadManga(i) {
  mIdx = (i + MANGA_DB.length) % MANGA_DB.length;
  const m = MANGA_DB[mIdx];
  $('#mangaReaderTitle').textContent = m.title;
  $('#webtoonStream').innerHTML = m.pages.map(p => `<div class="wt-page"><img src="${p.img}" alt="" /><p>${esc(p.text)}</p></div>`).join('');
}
$('#prevMangaBtn').onclick = () => loadManga(mIdx - 1);
$('#nextMangaBtn').onclick = () => loadManga(mIdx + 1);

function switchView(v) {
  document.querySelectorAll('.view-page').forEach(p => p.hidden = p.id !== `view-${v}`);
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  $('#sidebar').classList.remove('open');
  window.scrollTo(0, 0);
}

document.addEventListener('click', e => {
  const vBtn = e.target.closest('[data-view]');
  const pBtn = e.target.closest('[data-play]');
  const wBtn = e.target.closest('[data-watch-id]');
  const fBtn = e.target.closest('[data-fav-id]');
  const qPill = e.target.closest('.q-pill');
  const aTab = e.target.closest('.a-tab');
  const rPill = e.target.closest('.role-pill');
  const cPlan = e.target.closest('.choose-plan');
  const az = e.target.closest('[data-az]');

  if (vBtn) { e.preventDefault(); switchView(vBtn.dataset.view); }
  else if (pBtn) playMusic(Number(pBtn.dataset.play));
  else if (wBtn) {
    const item = VIDEO_DB.find(v => v.id === wBtn.dataset.watchId);
    if (item) {
      if (item.videoUrl) {
        switchView('cinema');
        const vid = $('#theaterVideo');
        $('#generatedVideoCanvas').style.display = 'none';
        $('#theaterOverlay').style.display = 'none';
        vid.style.display = 'block';
        vid.src = item.videoUrl;
        vid.play();
      } else {
        runAnimatedVideo(item.clipImgs || [item.cover], item.title);
      }
    }
  } else if (fBtn) {
    const id = fBtn.dataset.favId;
    watchlist = watchlist.includes(id) ? watchlist.filter(x => x !== id) : [...watchlist, id];
    localStorage.setItem('gar_watchlist', JSON.stringify(watchlist));
    toast('Watchlist mise à jour !');
    renderAll();
  } else if (qPill) {
    document.querySelectorAll('.q-pill').forEach(p => p.classList.remove('active'));
    qPill.classList.add('active');
    activeFilter = qPill.dataset.filter;
    renderAll();
  } else if (aTab) {
    document.querySelectorAll('.a-tab').forEach(t => t.classList.remove('active'));
    aTab.classList.add('active');
    const target = aTab.dataset.atab;
    $('#artistTabTracks').hidden = target !== 'tracks';
    $('#artistTabVideos').hidden = target !== 'videos';
    $('#artistTabEpk').hidden = target !== 'epk';
  } else if (rPill) {
    document.querySelectorAll('.role-pill').forEach(p => p.classList.remove('active'));
    rPill.classList.add('active');
    const r = rPill.dataset.role;
    switchView(r === 'ceo' ? 'ceo' : r === 'artist' ? 'studio' : 'home');
  } else if (cPlan) {
    $('#userPlanTag').textContent = cPlan.dataset.plan;
    toast(`Formule activée : ${cPlan.dataset.plan}`);
  } else if (az) {
    $('#searchInput').value = az.dataset.az;
    renderAll();
  }
});

$('#plexVideoInput').onchange = e => {
  const f = e.target.files[0];
  if (!f) return;
  if (clipTimer) clearInterval(clipTimer);
  $('#generatedVideoCanvas').style.display = 'none';
  $('#theaterOverlay').style.display = 'none';
  const v = $('#theaterVideo');
  v.style.display = 'block';
  v.src = URL.createObjectURL(f);
  v.play();
};

$('#accountForm').onsubmit = e => {
  e.preventDefault();
  const name = $('#regName').value.trim(), role = $('#regRole').value;
  $('#accountBtn').textContent = name;
  toast(`Compte activé pour ${name} !`);
  switchView(role === 'ceo' ? 'ceo' : role === 'artist' ? 'studio' : 'home');
};

$('#heroPlayBtn').onclick = () => runAnimatedVideo(['IMG_1894.jpeg', 'IMG_1899.jpeg', 'IMG_1893.jpeg'], 'GAR Universe — Ouverture Live');
$('#thPlaySoundBtn').onclick = () => playMusic(0);
$('#heroWatchlistBtn').onclick = () => { toast('Ajouté à votre Watchlist !'); switchView('watchlist'); };
$('#openSidebar').onclick = () => $('#sidebar').classList.add('open');
$('#closeSidebar').onclick = () => $('#sidebar').classList.remove('open');
$('#searchInput').oninput = renderAll;
$('#saveSbBtn').onclick = () => { localStorage.setItem('gar_sb_url', $('#sbUrl').value); localStorage.setItem('gar_sb_key', $('#sbKey').value); toast('Configuration Supabase enregistrée !'); };

function toast(m) {
  const t = $('#toast'); t.textContent = m; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

renderSequencer();
loadManga(0);
renderAll();
restoreWorks();