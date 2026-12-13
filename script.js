const $ = s => document.querySelector(s);
const esc = s => String(s || '').replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));

// Masque proprement une image si un fichier n'est pas encore présent sur GitHub
document.addEventListener('error', e => {
  if (e.target && e.target.tagName === 'IMG') {
    e.target.style.opacity = '0';
  }
}, true);

const CATALOG_VIDEOS = [
  { id: 'v1', cat: 'Cinéma', title: 'GAR Night Concert — Scène Néon', tag: '4K · LIVE', free: false, cover: 'IMG_1894.jpeg', frames: ['IMG_1894.jpeg', 'IMG_1893.jpeg', 'IMG_1890.jpeg'], desc: 'Projection live, faisceaux lumineux et ambiance scène.' },
  { id: 'v2', cat: 'Anime', title: 'SPIRIT-VERSE : Épisode 1', tag: 'ANIME · VOSTFR', free: true, cover: 'IMG_1891.jpeg', frames: ['IMG_1891.jpeg', 'IMG_1890.jpeg', 'IMG_1893.jpeg'], desc: 'Premier chapitre visuel de l’univers SPIRIT-VERSE.' },
  { id: 'v3', cat: 'Live', title: 'Soirée Rythme & Danse', tag: 'SOIRÉE · HD', free: false, cover: 'IMG_1899.jpeg', frames: ['IMG_1899.jpeg', 'IMG_1897.jpeg', 'IMG_1895.jpeg'], desc: 'Capture d’ambiance nocturne et danse.' },
  { id: 'v4', cat: 'Cinéma', title: 'Garden Session & Rencontres', tag: 'GRATUIT · HD', free: true, cover: 'IMG_1896.jpeg', frames: ['IMG_1896.jpeg', 'IMG_1899.jpeg', 'IMG_1898.jpeg'], desc: 'Session musicale conviviale en plein air.' },
  { id: 'v5', cat: 'Anime', title: 'Neon Pulse Club Chronicle', tag: 'ANIME · 10+', free: false, cover: 'IMG_1898.jpeg', frames: ['IMG_1898.jpeg', 'IMG_1894.jpeg', 'IMG_1897.jpeg'], desc: 'Épisode nocturne sous les boules à facettes.' },
  { id: 'v6', cat: 'Live', title: 'Confetti & Grande Scène', tag: 'FESTIVAL · HD', free: true, cover: 'IMG_1895.jpeg', frames: ['IMG_1895.jpeg', 'IMG_1891.jpeg', 'IMG_1890.jpeg'], desc: 'Final festif et lumière scénique.' }
];

const CATALOG_MUSIC = [
  { id: 'm1', cat: 'Musique', title: 'Symphonie des Continents', artist: 'Olsen TCHIBINDA', cover: 'IMG_1899.jpeg', freq: 261.6, free: true },
  { id: 'm2', cat: 'Musique', title: 'Ombre de lumière', artist: 'Olsen TCHIBINDA', cover: 'IMG_1897.jpeg', freq: 293.7, free: true },
  { id: 'm3', cat: 'Musique', title: 'Nuit Électrique & Scène', artist: 'GAR Collective', cover: 'IMG_1894.jpeg', freq: 329.6, free: false },
  { id: 'm4', cat: 'Musique', title: 'Kyoto Midnight Koto', artist: 'Kenji Sato', cover: 'IMG_1893.jpeg', freq: 349.2, free: false },
  { id: 'm5', cat: 'Musique', title: 'Festival des Lumières', artist: 'Sofia Reyes', cover: 'IMG_1890.jpeg', freq: 392.0, free: true },
  { id: 'm6', cat: 'Musique', title: 'Carnaval & Rythmes du Sud', artist: 'Mateus Silva', cover: 'IMG_1895.jpeg', freq: 440.0, free: false }
].map(x => ({ ...x, audioUrl: null }));

const LIVE_GALLERY = [
  { title: 'Scène Lumière & Foule', sub: 'Concert & Live', img: 'IMG_1894.jpeg' },
  { title: 'Soirée Dorée & Danse', sub: 'Rythme & Mouvement', img: 'IMG_1899.jpeg' },
  { title: 'Fumée & Projecteurs', sub: 'Festival Nocturne', img: 'IMG_1893.jpeg' },
  { title: 'Ambiance Club', sub: 'Soirée & Mix', img: 'IMG_1898.jpeg' },
  { title: 'Confettis & Célébration', sub: 'Scène Live', img: 'IMG_1895.jpeg' },
  { title: 'Reflets Néon', sub: 'Visuel & Son', img: 'IMG_1897.jpeg' },
  { title: 'Faisceaux Bleus', sub: 'Spectacle', img: 'IMG_1890.jpeg' },
  { title: 'Mains Levées', sub: 'Public & Scène', img: 'IMG_1891.jpeg' },
  { title: 'Session entre Amis', sub: 'Convivialité', img: 'IMG_1896.jpeg' },
  { title: 'Tropical Night', sub: 'Ambiance Soirée', img: 'IMG_1900.jpeg' }
];

let activeFilter = 'ALL';
let watchlist = JSON.parse(localStorage.getItem('gw_watchlist') || '["v1","v2"]');
let currentIdx = 0, isPlaying = false, audioCtx = null, synthTimer = null, clipInterval = null;
const playerAudio = new Audio();

let sb = null, currentUser = null, currentProfile = null;
const sbUrlSaved = localStorage.getItem('gw_sb_url') || '';
const sbKeySaved = localStorage.getItem('gw_sb_key') || '';
if (sbUrlSaved && sbKeySaved && window.supabase) {
  sb = window.supabase.createClient(sbUrlSaved, sbKeySaved);
  $('#cfgUrl').value = sbUrlSaved;
  $('#cfgKey').value = sbKeySaved;
}

function notify(msg) {
  const el = $('#snackbar');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

function goSection(name) {
  document.querySelectorAll('.page-view').forEach(v => v.hidden = v.id !== `sec-${name}`);
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.section === name));
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopTone() { if (synthTimer) { clearInterval(synthTimer); synthTimer = null; } }
function startTone(freq) {
  stopTone();
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const ratios = [1, 1.25, 1.5, 1.875, 1.5, 1.25];
    let step = 0;
    const pulse = () => {
      if (!isPlaying) return;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq * ratios[step % ratios.length];
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.44);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.45);
      step++;
    };
    pulse();
    synthTimer = setInterval(pulse, 470);
  } catch (e) {}
}

function playTrack(index) {
  const item = CATALOG_MUSIC[index];
  if (!item) return;
  currentIdx = index;
  $('#dockTitle').textContent = item.title;
  $('#dockArtist').textContent = item.artist;
  $('#dockArt').style.opacity = '1';
  $('#dockArt').src = item.cover;
  playerAudio.pause();
  stopTone();
  if (item.audioUrl) { playerAudio.src = item.audioUrl; playerAudio.play(); }
  else startTone(item.freq);
  isPlaying = true;
  $('#dockPlay').textContent = '⏸';
  $('#eqBars').classList.add('active');
  renderViews();
}

$('#dockPlay').onclick = () => {
  if (isPlaying) {
    playerAudio.pause(); stopTone(); isPlaying = false;
    $('#dockPlay').textContent = '▶'; $('#eqBars').classList.remove('active');
    renderViews();
  } else playTrack(currentIdx);
};
$('#dockPrev').onclick = () => playTrack((currentIdx - 1 + CATALOG_MUSIC.length) % CATALOG_MUSIC.length);
$('#dockNext').onclick = () => playTrack((currentIdx + 1) % CATALOG_MUSIC.length);

function launchClip(frames, title) {
  goSection('cinema');
  const canvas = $('#clipCanvas'), vid = $('#mainVideoPlayer'), overlay = $('#cinemaOverlay');
  vid.hidden = true; overlay.hidden = true; canvas.hidden = false;
  if (clipInterval) clearInterval(clipInterval);
  if (!isPlaying) playTrack(currentIdx);

  const ctx = canvas.getContext('2d');
  const imgs = frames.map(src => { const i = new Image(); i.src = src; return i; });
  let tick = 0;

  const paint = () => {
    const im = imgs[tick % imgs.length];
    const zoom = 1 + (tick % 8) * 0.015;
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#3a1b5c');
    grad.addColorStop(1, '#09090d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (im.complete && im.naturalWidth) {
      const w = canvas.width * zoom, h = canvas.height * zoom;
      ctx.globalAlpha = 0.78;
      ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(9,9,13,0.65)';
    ctx.fillRect(0, canvas.height - 84, canvas.width, 84);
    ctx.fillStyle = '#e0be7c';
    ctx.font = 'bold 24px Syne, sans-serif';
    ctx.fillText(title, 26, canvas.height - 44);
    ctx.fillStyle = '#e6e1f2';
    ctx.font = '14px Instrument Sans, sans-serif';
    ctx.fillText('GAR WANGAKOTAN · STUDIO CLIP', 26, canvas.height - 18);
    tick++;
  };

  paint();
  clipInterval = setInterval(paint, 650);
}

const DAW_ROWS = [
  { label: 'Kick', freq: 92, cells: [1,0,0,1,0,0,1,0] },
  { label: 'Snare', freq: 230, cells: [0,0,1,0,0,0,1,0] },
  { label: 'Hi-Hat', freq: 860, cells: [1,1,1,1,1,1,1,1] },
  { label: 'Lead Synth', freq: 392, cells: [1,0,1,0,0,1,0,1] }
];
let dawRunning = false, dawLoop = null, dawStep = 0;

function renderDaw() {
  $('#dawTracks').innerHTML = DAW_ROWS.map((r, ri) => `
    <div class="daw-row">
      <span class="daw-label">${r.label}</span>
      ${r.cells.map((on, ci) => `<button type="button" class="daw-step ${on ? 'on' : ''}" data-ri="${ri}" data-ci="${ci}"></button>`).join('')}
    </div>
  `).join('');
}

$('#dawTracks').onclick = e => {
  const stepBtn = e.target.closest('.daw-step');
  if (!stepBtn) return;
  const ri = Number(stepBtn.dataset.ri), ci = Number(stepBtn.dataset.ci);
  DAW_ROWS[ri].cells[ci] = DAW_ROWS[ri].cells[ci] ? 0 : 1;
  stepBtn.classList.toggle('on');
};

$('#transportBtn').onclick = () => {
  if (dawRunning) { clearInterval(dawLoop); dawRunning = false; $('#transportBtn').textContent = '▶ Lecture Studio (115 BPM)'; return; }
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  dawRunning = true;
  $('#transportBtn').textContent = '⏸ Stop Studio';
  dawLoop = setInterval(() => {
    document.querySelectorAll('.daw-step').forEach(el => el.classList.toggle('hit', Number(el.dataset.ci) === dawStep));
    DAW_ROWS.forEach(r => {
      if (r.cells[dawStep]) {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = r.freq;
        g.gain.setValueAtTime(0.14, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(); o.stop(audioCtx.currentTime + 0.17);
      }
    });
    dawStep = (dawStep + 1) % 8;
  }, 260);
};
$('#resetGridBtn').onclick = () => { DAW_ROWS.forEach(r => r.cells.fill(0)); renderDaw(); };

function renderViews() {
  const q = $('#globalSearch').value.toLowerCase().trim();
  const match = item => {
    const okF = activeFilter === 'ALL' || item.cat === activeFilter || (activeFilter === 'Gratuit' && item.free);
    const okQ = !q || item.title.toLowerCase().includes(q) || (item.artist || '').toLowerCase().includes(q);
    return okF && okQ;
  };

  const posterCard = v => `
    <article class="card-item">
      <div class="card-thumb">
        <img src="${v.cover}" alt="${esc(v.title)}" />
        <span class="b-accent">${esc(v.tag)}</span>
      </div>
      <div class="card-body">
        <div>
          <strong>${esc(v.title)}</strong>
          <small>${esc(v.cat)}</small>
        </div>
        <div class="hero-cta-row">
          <button class="cta-pill" style="padding:6px 12px;font-size:11px" data-open-video="${v.id}">▶ Lire</button>
          <button class="ghost-pill" style="padding:6px 10px;font-size:11px" data-toggle-fav="${v.id}">${watchlist.includes(v.id) ? '★' : '+'}</button>
        </div>
      </div>
    </article>
  `;

  const vids = CATALOG_VIDEOS.filter(match);
  $('#cinemaRail').innerHTML = vids.map(posterCard).join('');
  $('#fullVideoGrid').innerHTML = CATALOG_VIDEOS.map(posterCard).join('');
  $('#mtab-clips').innerHTML = CATALOG_VIDEOS.map(posterCard).join('');
  $('#watchlistGrid').innerHTML = CATALOG_VIDEOS.filter(v => watchlist.includes(v.id)).map(posterCard).join('') || '<p style="color:var(--muted)">Aucun élément dans la Watchlist.</p>';

  const musicHTML = CATALOG_MUSIC.filter(match).map((m, i) => {
    const active = currentIdx === i && isPlaying;
    return `
      <div class="m-card ${active ? 'playing' : ''}">
        <div class="m-thumb" data-play-idx="${i}">
          <img src="${m.cover}" alt="" />
          <span>${active ? '⏸' : '▶'}</span>
        </div>
        <div class="m-meta">
          <strong>${esc(m.title)}</strong>
          <small>${esc(m.artist)}</small>
        </div>
        <button class="ghost-pill" style="padding:6px 11px;font-size:11px" data-play-idx="${i}">${active ? 'En cours' : 'Écouter'}</button>
      </div>
    `;
  }).join('');

  $('#homeMusicGrid').innerHTML = musicHTML;
  $('#mtab-list').innerHTML = musicHTML;

  const liveHTML = LIVE_GALLERY.map(g => `
    <div class="g-tile">
      <img src="${g.img}" alt="${esc(g.title)}" />
      <div class="g-cap">
        <span class="eyebrow">${esc(g.sub)}</span>
        <strong>${esc(g.title)}</strong>
      </div>
    </div>
  `).join('');

  $('#liveRail').innerHTML = liveHTML;
  $('#fullLiveGrid').innerHTML = liveHTML;
}

$('#alphaGrid').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch => `<button type="button" data-az="${ch}">${ch}</button>`).join('');

document.addEventListener('click', async e => {
  const secBtn = e.target.closest('[data-section]');
  const stepBtn = e.target.closest('[data-scroll]');
  const filterBtn = e.target.closest('.f-chip');
  const playBtn = e.target.closest('[data-play-idx]');
  const vidBtn = e.target.closest('[data-open-video]');
  const favBtn = e.target.closest('[data-toggle-fav]');
  const azBtn = e.target.closest('[data-az]');
  const subtabBtn = e.target.closest('.subtab');
  const planBtn = e.target.closest('.pick-plan');
  const modeBtn = e.target.closest('.mode-btn');

  if (secBtn) { e.preventDefault(); goSection(secBtn.dataset.section); }
  else if (stepBtn) {
    const rail = document.getElementById(stepBtn.dataset.scroll);
    if (rail) rail.scrollLeft += Number(stepBtn.dataset.dir) * 320;
  } else if (filterBtn) {
    document.querySelectorAll('.f-chip').forEach(c => c.classList.remove('active'));
    filterBtn.classList.add('active');
    activeFilter = filterBtn.dataset.filter;
    renderViews();
  } else if (playBtn) playTrack(Number(playBtn.dataset.playIdx));
  else if (vidBtn) {
    const v = CATALOG_VIDEOS.find(x => x.id === vidBtn.dataset.openVideo);
    if (v) launchClip(v.frames, v.title);
  } else if (favBtn) {
    const id = favBtn.dataset.toggleFav;
    watchlist = watchlist.includes(id) ? watchlist.filter(x => x !== id) : [...watchlist, id];
    localStorage.setItem('gw_watchlist', JSON.stringify(watchlist));
    notify('Watchlist mise à jour');
    renderViews();
  } else if (azBtn) {
    $('#globalSearch').value = azBtn.dataset.az;
    renderViews();
  } else if (subtabBtn) {
    document.querySelectorAll('.subtab').forEach(t => t.classList.remove('active'));
    subtabBtn.classList.add('active');
    const target = subtabBtn.dataset.mtab;
    $('#mtab-list').hidden = target !== 'list';
    $('#mtab-clips').hidden = target !== 'clips';
    $('#mtab-bio').hidden = target !== 'bio';
  } else if (planBtn) {
    const p = planBtn.dataset.plan;
    $('#planChip').textContent = p === 'free' ? 'Pass Gratuit' : p === 'plus' ? 'Pass Wangakotan+' : 'Pass Créateur';
    notify(`Formule sélectionnée : ${$('#planChip').textContent}`);
    if (sb && currentUser) {
      const { data } = await sb.functions.invoke('create-checkout', {
        body: { plan: p, successUrl: location.href, cancelUrl: location.href }
      });
      if (data?.url) location.href = data.url;
    }
  } else if (modeBtn) {
    document.querySelectorAll('.mode-btn').forEach(m => m.classList.remove('active'));
    modeBtn.classList.add('active');
    const m = modeBtn.dataset.mode;
    goSection(m === 'creator' ? 'studio' : m === 'vip' ? 'account' : 'home');
  }
});

$('#buildClipBtn').onclick = () => {
  const presets = {
    stage: ['IMG_1894.jpeg', 'IMG_1893.jpeg', 'IMG_1890.jpeg', 'IMG_1891.jpeg'],
    night: ['IMG_1899.jpeg', 'IMG_1897.jpeg', 'IMG_1895.jpeg', 'IMG_1898.jpeg', 'IMG_1900.jpeg'],
    mix: LIVE_GALLERY.map(x => x.img)
  };
  launchClip(presets[$('#clipPresetSelect').value] || presets.stage, $('#clipTitleInput').value.trim() || 'Clip GAR');
};

$('#localVideoFile').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  if (clipInterval) clearInterval(clipInterval);
  $('#clipCanvas').hidden = true; $('#cinemaOverlay').hidden = true;
  const vp = $('#mainVideoPlayer'); vp.hidden = false; vp.src = URL.createObjectURL(file); vp.play();
};

$('#vaultForm').onsubmit = async e => {
  e.preventDefault();
  const files = [...$('#vaultFiles').files];
  if (!files.length) return;
  for (const f of files) {
    const buf = await f.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    const title = $('#vaultTitle').value.trim() || f.name.replace(/\.[^.]+$/, '');
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('video/')) {
      CATALOG_VIDEOS.unshift({ id: 'u-' + Date.now() + Math.random(), cat: 'Cinéma', title, tag: 'IMPORT', free: true, cover: 'IMG_1894.jpeg', frames: ['IMG_1894.jpeg'], desc: title });
    } else {
      CATALOG_MUSIC.unshift({ id: 'u-' + Date.now() + Math.random(), cat: 'Musique', title, artist: 'Import Local', cover: 'IMG_1899.jpeg', freq: 330, free: true, audioUrl: url });
    }
    $('#proofOutput').innerHTML = `<strong>Titre :</strong> ${esc(title)}<br><strong>SHA-256 :</strong> ${hex}`;
    $('#vaultList').innerHTML += `<div style="padding:6px 0;border-top:1px solid var(--line);font-size:12px">${esc(title)} · <code>${hex.slice(0, 12)}…</code></div>`;
  }
  $('#vaultFiles').value = '';
  notify('Fichier ajouté et certifié');
  renderViews();
};

$('#btnSignUp').onclick = async () => {
  if (!sb) return ($('#authMsg').textContent = 'Ajoutez vos identifiants Supabase ci-dessous pour activer le compte cloud.');
  const { error } = await sb.auth.signUp({
    email: $('#authEmail').value.trim(),
    password: $('#authPass').value,
    options: { data: { display_name: $('#authName').value.trim() } }
  });
  $('#authMsg').textContent = error ? error.message : 'Compte créé.';
};
$('#btnSignIn').onclick = async () => {
  if (!sb) return ($('#authMsg').textContent = 'Ajoutez vos identifiants Supabase ci-dessous.');
  const { data, error } = await sb.auth.signInWithPassword({ email: $('#authEmail').value.trim(), password: $('#authPass').value });
  if (error) $('#authMsg').textContent = error.message;
  else { currentUser = data.user; $('#loggedOutBox').hidden = true; $('#loggedInBox').hidden = false; $('#userEmailLabel').textContent = currentUser.email; }
};
$('#btnSignOut').onclick = async () => { if (sb) await sb.auth.signOut(); currentUser = null; $('#loggedOutBox').hidden = false; $('#loggedInBox').hidden = true; };
$('#saveCfgBtn').onclick = () => {
  localStorage.setItem('gw_sb_url', $('#cfgUrl').value.trim());
  localStorage.setItem('gw_sb_key', $('#cfgKey').value.trim());
  notify('Configuration enregistrée');
};

$('#heroWatchBtn').onclick = () => launchClip(['IMG_1894.jpeg', 'IMG_1899.jpeg', 'IMG_1893.jpeg'], 'GAR Wangakotan — À la une');
$('#heroInfoBtn').onclick = () => goSection('music');
$('#cpLaunchBtn').onclick = () => launchClip(['IMG_1894.jpeg', 'IMG_1899.jpeg', 'IMG_1893.jpeg'], $('#cpTitle').textContent);
$('#cpSaveBtn').onclick = () => notify('Ajouté à la Watchlist');
$('#openDrawer').onclick = () => $('#sidebar').classList.add('open');
$('#closeDrawer').onclick = () => $('#sidebar').classList.remove('open');
$('#globalSearch').oninput = renderViews;

renderDaw();
renderViews();