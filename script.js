const $ = s => document.querySelector(s);

// Remplace ces deux constantes par tes identifiants Supabase (ou via l'onglet Compte & Pass)
const DEFAULT_SB_URL = localStorage.getItem('gar_sb_url') || '';
const DEFAULT_SB_KEY = localStorage.getItem('gar_sb_key') || '';

let sb = null;
let currentUser = null;
let currentProfile = null;

function initSupabase(url, key) {
  if (!url || !key || !window.supabase) return null;
  sb = window.supabase.createClient(url, key);
  return sb;
}

const DEFAULT_VIDEOS = [
  { id: 'd1', category: 'Cinéma', title: 'GAR Night Concert', artist: 'Olsen TCHIBINDA', cover_url: 'IMG_1894.jpeg', public_url: null, is_premium: false },
  { id: 'd2', category: 'Anime', title: 'SPIRIT-VERSE : Épisode 1', artist: 'GAR Animation', cover_url: 'IMG_1891.jpeg', public_url: null, is_premium: false },
  { id: 'd3', category: 'Live', title: 'Soirée Rythme & Danse', artist: 'GAR Live', cover_url: 'IMG_1899.jpeg', public_url: null, is_premium: true },
  { id: 'd4', category: 'Cinéma', title: 'Garden Session', artist: 'GAR Collective', cover_url: 'IMG_1896.jpeg', public_url: null, is_premium: false }
];

const DEFAULT_TRACKS = [
  { title: 'Symphonie des Continents', artist: 'Olsen TCHIBINDA', freq: 261.6, public_url: null, is_premium: false },
  { title: 'Ombre de lumière', artist: 'Olsen TCHIBINDA', freq: 293.7, public_url: null, is_premium: false },
  { title: 'Nuit Électrique', artist: 'GAR Collective', freq: 329.6, public_url: null, is_premium: true }
];

const GALLERY = [
  { title: 'Scène Néon', img: 'IMG_1894.jpeg' },
  { title: 'Soirée Danse', img: 'IMG_1899.jpeg' },
  { title: 'Projecteurs', img: 'IMG_1893.jpeg' },
  { title: 'Club Live', img: 'IMG_1898.jpeg' },
  { title: 'Confettis', img: 'IMG_1895.jpeg' },
  { title: 'Reflets', img: 'IMG_1897.jpeg' },
  { title: 'Faisceaux Bleus', img: 'IMG_1890.jpeg' },
  { title: 'Public Live', img: 'IMG_1891.jpeg' },
  { title: 'Amis & Soirée', img: 'IMG_1896.jpeg' },
  { title: 'Tropical Night', img: 'IMG_1900.jpeg' }
];

let videosList = [...DEFAULT_VIDEOS];
let tracksList = [...DEFAULT_TRACKS];
let trackIdx = 0, playing = false, ctx = null, loopId = null, clipTimer = null;
const audio = new Audio();

function showTab(name) {
  document.querySelectorAll('.tab-view').forEach(el => el.hidden = el.id !== `tab-${name}`);
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
}

function userHasPlus() {
  return currentProfile && (currentProfile.plan === 'plus' || currentProfile.plan === 'creator');
}

// 1. AUTHENTIFICATION & PROFIL SUPABASE
async function refreshSession() {
  if (!sb) return;
  const { data: { session } } = await sb.auth.getSession();
  currentUser = session?.user || null;

  if (currentUser) {
    const { data: prof } = await sb.from('profiles').select('*').eq('id', currentUser.id).single();
    currentProfile = prof || { plan: 'free' };
    $('#loggedOutBox').hidden = true;
    $('#loggedInBox').hidden = false;
    $('#userEmailLabel').textContent = currentUser.email;
    $('#userPlanLabel').textContent = currentProfile.plan;
    $('#headerPlan').textContent = currentProfile.plan === 'free' ? 'Pass Gratuit' : `Pass ${currentProfile.plan.toUpperCase()}`;
  } else {
    currentProfile = null;
    $('#loggedOutBox').hidden = false;
    $('#loggedInBox').hidden = true;
    $('#headerPlan').textContent = 'Non connecté';
  }
  await loadCloudCatalog();
}

$('#btnSignUp').onclick = async () => {
  if (!sb) return ($('#authMsg').textContent = 'Configurez d’abord URL et Clé Supabase ci-dessous.');
  const email = $('#authEmail').value.trim();
  const password = $('#authPass').value;
  const display_name = $('#authName').value.trim();
  const { error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { display_name } }
  });
  $('#authMsg').textContent = error ? `Erreur : ${error.message}` : 'Compte créé ! Vérifiez votre boîte e-mail ou connectez-vous.';
  await refreshSession();
};

$('#btnSignIn').onclick = async () => {
  if (!sb) return ($('#authMsg').textContent = 'Configurez d’abord URL et Clé Supabase ci-dessous.');
  const email = $('#authEmail').value.trim();
  const password = $('#authPass').value;
  const { error } = await sb.auth.signInWithPassword({ email, password });
  $('#authMsg').textContent = error ? `Erreur : ${error.message}` : 'Connexion réussie.';
  await refreshSession();
};

$('#btnSignOut').onclick = async () => {
  if (!sb) return;
  await sb.auth.signOut();
  await refreshSession();
};

// 2. PAIEMENT RÉEL STRIPE VIA EDGE FUNCTION
document.addEventListener('click', async e => {
  const checkoutBtn = e.target.closest('[data-checkout]');
  if (!checkoutBtn) return;
  if (!sb || !currentUser) {
    $('#payMsg').textContent = 'Connectez-vous à votre compte avant de souscrire un Pass.';
    return;
  }
  $('#payMsg').textContent = 'Redirection vers le paiement sécurisé Stripe…';
  const { data, error } = await sb.functions.invoke('create-checkout', {
    body: {
      plan: checkoutBtn.dataset.checkout,
      successUrl: window.location.href,
      cancelUrl: window.location.href
    }
  });
  if (error || !data?.url) {
    $('#payMsg').textContent = `Erreur paiement : ${error?.message || 'URL manquante'}`;
  } else {
    window.location.href = data.url;
  }
});

// 3. UPLOAD RÉEL VERS SUPABASE STORAGE + POSTGRES + SHA-256
$('#cloudUploadForm').onsubmit = async e => {
  e.preventDefault();
  if (!sb || !currentUser) {
    $('#upResult').textContent = 'Vous devez être connecté pour publier sur le cloud.';
    return;
  }
  const file = $('#upFile').files[0];
  if (!file) return;

  $('#upSubmitBtn').disabled = true;
  $('#upResult').textContent = 'Calcul SHA-256 et envoi vers Supabase Storage…';

  try {
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');

    const ext = file.name.split('.').pop();
    const storagePath = `${currentUser.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await sb.storage.from('media').upload(storagePath, file);
    if (upErr) throw upErr;

    const { data: pub } = sb.storage.from('media').getPublicUrl(storagePath);
    const mediaType = file.type.startsWith('video/') ? 'video' : 'audio';
    const title = $('#upTitle').value.trim();
    const artist = $('#upArtist').value.trim();
    const category = $('#upCategory').value;
    const is_premium = $('#upPremium').checked;

    const { error: dbErr } = await sb.from('media_items').insert({
      owner_id: currentUser.id,
      title,
      artist,
      media_type: mediaType,
      category,
      storage_path: storagePath,
      public_url: pub.publicUrl,
      sha256,
      is_premium
    });
    if (dbErr) throw dbErr;

    $('#upResult').innerHTML = `<strong>Publié en ligne !</strong><br>Titre : ${title}<br>SHA-256 : ${sha256}`;
    $('#cloudUploadForm').reset();
    await loadCloudCatalog();
  } catch (err) {
    $('#upResult').textContent = `Erreur : ${err.message}`;
  } finally {
    $('#upSubmitBtn').disabled = false;
  }
};

// 4. CHARGEMENT DU CATALOGUE PERSISTANT DEPUIS POSTGRES
async function loadCloudCatalog() {
  if (!sb) { renderAll(); return; }
  const { data, error } = await sb
    .from('media_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (!error && data) {
    const cloudVids = data.filter(x => x.media_type === 'video');
    const cloudAud = data.filter(x => x.media_type === 'audio');
    videosList = [...cloudVids, ...DEFAULT_VIDEOS];
    tracksList = [...cloudAud, ...DEFAULT_TRACKS];
  }
  renderAll();
}

// LECTEUR AUDIO & VIDÉO
function stopSynth() { if (loopId) { clearInterval(loopId); loopId = null; } }
function runSynth(freq) {
  stopSynth();
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = [1, 1.25, 1.5, 1.875];
    let i = 0;
    const step = () => {
      if (!playing) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq * notes[i % notes.length];
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.42);
      i++;
    };
    step();
    loopId = setInterval(step, 460);
  } catch (e) {}
}

function startTrack(i) {
  trackIdx = (i + tracksList.length) % tracksList.length;
  const t = tracksList[trackIdx];
  if (t.is_premium && !userHasPlus()) {
    alert('Ce titre est réservé aux abonnés Pass Wangakotan+.');
    showTab('account');
    return;
  }
  $('#nowTitle').textContent = t.title;
  $('#nowArtist').textContent = t.artist;
  audio.pause(); stopSynth();
  if (t.public_url) { audio.src = t.public_url; audio.play(); }
  else runSynth(t.freq || 261.6);
  playing = true;
  $('#playBtn').textContent = '⏸';
}

$('#playBtn').onclick = () => {
  if (playing) { audio.pause(); stopSynth(); playing = false; $('#playBtn').textContent = '▶'; }
  else startTrack(trackIdx);
};
$('#prevBtn').onclick = () => startTrack(trackIdx - 1);
$('#nextBtn').onclick = () => startTrack(trackIdx + 1);

function openVideoItem(v) {
  if (v.is_premium && !userHasPlus()) {
    alert('Cette vidéo est réservée aux abonnés Pass Wangakotan+.');
    showTab('account');
    return;
  }
  showTab('cinema');
  const vp = $('#videoPlayer'), cv = $('#clipCanvas');
  if (clipTimer) clearInterval(clipTimer);

  if (v.public_url) {
    cv.hidden = true;
    vp.hidden = false;
    vp.src = v.public_url;
    vp.play();
    return;
  }

  vp.hidden = true;
  cv.hidden = false;
  if (!playing) startTrack(trackIdx);
  const c = cv.getContext('2d');
  const im = new Image();
  im.src = v.cover_url || 'IMG_1894.jpeg';
  let f = 0;
  const draw = () => {
    const z = 1 + (f % 8) * 0.015;
    c.fillStyle = '#0b0b10';
    c.fillRect(0, 0, cv.width, cv.height);
    if (im.complete && im.naturalWidth) {
      const w = cv.width * z, h = cv.height * z;
      c.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    }
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillRect(0, cv.height - 68, cv.width, 68);
    c.fillStyle = '#e2be78';
    c.font = 'bold 22px sans-serif';
    c.fillText(v.title, 24, cv.height - 36);
    f++;
  };
  draw();
  clipTimer = setInterval(draw, 500);
}

// BEATMAKER
const PADS = [
  { name: 'Kick', hz: 90, steps: [1,0,0,1,0,0,1,0] },
  { name: 'Snare', hz: 220, steps: [0,0,1,0,0,0,1,0] },
  { name: 'Hi-Hat', hz: 850, steps: [1,1,1,1,1,1,1,1] }
];
let beatOn = false, beatTimer = null, col = 0;

function renderBeat() {
  $('#beatGrid').innerHTML = PADS.map((p, r) => `
    <div class="beat-line">
      <strong>${p.name}</strong>
      ${p.steps.map((v, c) => `<button type="button" class="pad ${v ? 'on' : ''}" data-pad="${r}-${c}"></button>`).join('')}
    </div>
  `).join('');
}

$('#beatGrid').onclick = e => {
  const pad = e.target.closest('[data-pad]');
  if (!pad) return;
  const [r, c] = pad.dataset.pad.split('-').map(Number);
  PADS[r].steps[c] = PADS[r].steps[c] ? 0 : 1;
  pad.classList.toggle('on');
};

$('#beatToggle').onclick = () => {
  if (beatOn) { clearInterval(beatTimer); beatOn = false; $('#beatToggle').textContent = '▶ Lecture'; return; }
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  beatOn = true;
  $('#beatToggle').textContent = '⏸ Stop';
  beatTimer = setInterval(() => {
    document.querySelectorAll('.pad').forEach(el => el.classList.toggle('now', Number(el.dataset.pad.split('-')[1]) === col));
    PADS.forEach(p => {
      if (p.steps[col]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = p.hz;
        g.gain.setValueAtTime(0.12, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.15);
      }
    });
    col = (col + 1) % 8;
  }, 265);
};

function renderAll() {
  const q = ($('#searchBox').value || '').toLowerCase().trim();
  const vids = videosList.filter(x => !q || x.title.toLowerCase().includes(q));
  const cardHTML = (x, idx) => `
    <div class="media-card">
      <div class="media-thumb" style="background-image:url('${x.cover_url || 'IMG_1894.jpeg'}')">
        <span class="badge">${x.category || 'Vidéo'}</span>
        ${x.is_premium ? '<span class="badge vip">PASS+</span>' : ''}
      </div>
      <div class="media-body">
        <strong>${x.title}</strong>
        <div class="muted" style="margin-bottom:8px">${x.artist || ''}</div>
        <button class="btn primary" data-vidx="${idx}">▶ Regarder</button>
      </div>
    </div>
  `;
  $('#homeCards').innerHTML = vids.map(cardHTML).join('');
  $('#cinemaCards').innerHTML = vids.map(cardHTML).join('');

  $('#galleryGrid').innerHTML = GALLERY.map(g => `
    <div class="gal-box" style="--img:url('${g.img}')"><span>${g.title}</span></div>
  `).join('');

  $('#musicList').innerHTML = tracksList.map((t, i) => `
    <div class="track-row">
      <div>
        <strong>${t.title}</strong> ${t.is_premium ? '<span class="badge vip">PASS+</span>' : ''}
        <div class="muted">${t.artist}</div>
      </div>
      <button class="btn primary" data-track="${i}">▶ Écouter</button>
    </div>
  `).join('');
}

document.addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab]');
  const vBtn = e.target.closest('[data-vidx]');
  const tBtn = e.target.closest('[data-track]');
  if (tabBtn) showTab(tabBtn.dataset.tab);
  if (vBtn) openVideoItem(videosList[Number(vBtn.dataset.vidx)]);
  if (tBtn) startTrack(Number(tBtn.dataset.track));
});

$('#heroLaunch').onclick = () => openVideoItem(videosList[0]);
let customImg = 'IMG_1899.jpeg';
$('#imgUpload').onchange = e => { if (e.target.files[0]) customImg = URL.createObjectURL(e.target.files[0]); };
$('#makeClipBtn').onclick = () => openVideoItem({ title: $('#clipTitle').value || 'Clip GAR', cover_url: customImg, is_premium: false });
$('#videoUpload').onchange = e => {
  const f = e.target.files[0];
  if (!f) return;
  openVideoItem({ title: f.name, public_url: URL.createObjectURL(f), is_premium: false });
};

$('#saveSbCfg').onclick = async () => {
  const u = $('#sbUrlInput').value.trim();
  const k = $('#sbKeyInput').value.trim();
  localStorage.setItem('gar_sb_url', u);
  localStorage.setItem('gar_sb_key', k);
  initSupabase(u, k);
  await refreshSession();
  alert('Connexion Supabase enregistrée.');
};

$('#searchBox').oninput = renderAll;
$('#sbUrlInput').value = DEFAULT_SB_URL;
$('#sbKeyInput').value = DEFAULT_SB_KEY;

renderBeat();
if (initSupabase(DEFAULT_SB_URL, DEFAULT_SB_KEY)) refreshSession();
else renderAll();