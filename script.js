const $ = s => document.querySelector(s);
const esc = s => String(s || '').replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
const normKey = s => s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^\d+/, '');

// 1. CATALOGUE COMPLET PRÉ-CHARGÉ (13 TITRES NGOMO + CRÉATIONS OLSEN TCHIBINDA)
const CATALOG = [
  { id: 't1', title: 'Salt On The Threshold', artist: 'Kofi & Nadia · Olsen TCHIBINDA', genre: 'Acoustique', lyrics: "Two quiet worlds standing at the door...\nWe stand right on the threshold of the light\nHolding what is gentle through the night." },
  { id: 't2', title: 'Hunger And Grace', artist: 'Zuri & Malik · Olsen TCHIBINDA', genre: 'Acoustique', lyrics: "Low talking and drum pulsing warm...\nI don't want to consume you to feel alive\nI want a love where we both survive." },
  { id: 't3', title: 'Two Sides Of The Rain', artist: 'Tendo & Amina · Olsen TCHIBINDA', genre: 'Acoustique', lyrics: "Same rain that feeds the seed...\nThere's a light in the storm and a weight in the sun\nEven the sorrow can teach us to share." },
  { id: 't4', title: 'How You Read The Wind', artist: 'Soraia & Benoît · Olsen TCHIBINDA', genre: 'Acoustique', lyrics: "You read the wind by the bend of the grass...\nThe quietest river still makes the green grow." },
  { id: 't5', title: 'The Unwritten Verse', artist: 'Mireille & Dalton · Olsen TCHIBINDA', genre: 'Acoustique', lyrics: "Every silence holds a melody waiting to be sung..." },
  { id: 't6', title: 'Smooth Criminal (Naija Groove)', artist: 'Olsen TCHIBINDA · Afro', genre: 'Afrobeats', lyrics: "As he came into the window...\nAnnie, are you okay?\nLagos nights can't wash away the groove!" },
  { id: 't7', title: 'Thriller Nights (Afrobeats Version)', artist: 'Olsen TCHIBINDA · Afro', genre: 'Afrobeats', lyrics: "It's close to midnight, something evil's lurking in the dark...\n'Cause this is thriller, thriller night!" },
  { id: 't8', title: 'The Way You Make Me Feel (Afro Soul)', artist: 'Olsen TCHIBINDA · Afro', genre: 'Afro-Soul', lyrics: "Hey pretty baby with the high heels on...\n'Cause girl you really turn me on!" },
  { id: 't9', title: 'Human Nature (Lagos Nights)', artist: 'Olsen TCHIBINDA · Afro', genre: 'Afro-Soul', lyrics: "Raindrops falling on the Lagos glass...\nIf they say why, why — tell them that it's human nature." },
  { id: 't10', title: 'Dirty Diana (Smooth Heat)', artist: 'Olsen TCHIBINDA · Afro', genre: 'Afro-Soul', lyrics: "She's walking through the fire again...\nSmooth heat under the midnight sky." },
  { id: 't11', title: "Wanna Be Startin' Somethin' (Rise Up)", artist: 'Olsen TCHIBINDA · Afro', genre: 'Afrobeats', lyrics: "Lift your head up to the sky...\nMa-ma-se, ma-ma-sa, ma-ma-ko-ssa!" },
  { id: 't12', title: 'Ombre de lumière', artist: 'Olsen TCHIBINDA', genre: 'Afro-Soul', lyrics: "Entre l'ombre et l'éclat du soleil d'Afrique centrale,\nChaque note porte la mémoire de nos pas." },
  { id: 't13', title: 'Malembe Love', artist: 'Olsen TCHIBINDA · Album PUNU', genre: 'Punu', lyrics: "Malembe, malembe, doucement le cœur s'apaise\nSous le soleil du Mougoundou, la harpe Ngombi résonne." },
  { id: 't14', title: "On s'est trouvé", artist: 'Olsen TCHIBINDA', genre: 'Afro-Soul', lyrics: "Une guitare douce, une promesse vraie\nOn s'est trouvé, et tout s'éclaire désormais." },
  { id: 't15', title: "C'est fini", artist: 'Olsen TCHIBINDA', genre: 'Afro-Soul', lyrics: "C'est fini les larmes dans l'ombre\nJe reprends ma lumière, je quitte la pénombre." }
].map(item => ({
  ...item,
  key: normKey(item.title.replace(/\(.*?\)/g, '')),
  audioUrl: null,
  cert: null,
  likes: 0
}));

let currentIdx = -1;
let pendingLinkIdx = -1;
const audio = new Audio();
const DB_NAME = 'gar_ngomo_v4_db';
const STORE = 'works';

// 2. STOCKAGE PERSISTANT SUR L'APPAREIL (INDEXEDDB)
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveToDB(record) {
  const db = await openDB();
  const tx = db.transaction(STORE, 'readwrite');
  tx.objectStore(STORE).put(record);
  return new Promise(res => { tx.oncomplete = res; });
}

async function restoreFromDB() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, 'readonly');
    const records = await new Promise(res => {
      const r = tx.objectStore(STORE).getAll();
      r.onsuccess = () => res(r.result || []);
    });

    for (const rec of records) {
      const url = rec.blob ? URL.createObjectURL(rec.blob) : null;
      const existing = CATALOG.find(t => t.id === rec.id);
      if (existing) {
        existing.audioUrl = url;
        existing.cert = rec.cert;
        if (rec.artist) existing.artist = rec.artist;
      } else {
        CATALOG.unshift({
          id: rec.id,
          title: rec.title,
          artist: rec.artist,
          genre: rec.genre || 'Musique',
          key: normKey(rec.title),
          audioUrl: url,
          cert: rec.cert,
          likes: rec.likes || 0,
          lyrics: rec.lyrics || 'Œuvre importée et enregistrée dans GAR Studio.'
        });
      }
    }
    renderAll();
  } catch (err) {
    console.warn('Stockage local :', err);
  }
}

$('#clearLibBtn').onclick = async () => {
  const db = await openDB();
  const tx = db.transaction(STORE, 'readwrite');
  tx.objectStore(STORE).clear();
  await new Promise(res => { tx.oncomplete = res; });
  location.reload();
};

// 3. EMPREINTE SHA-256 & UTILITAIRES
async function sha256(file) {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

// 4. RENDU DE L'INTERFACE
function renderAll() {
  const q = $('#search').value.toLowerCase().trim();
  const g = $('#genreFilter').value;

  const filtered = CATALOG.map((t, idx) => ({ t, idx })).filter(({ t }) => {
    const matchG = g === 'ALL' || t.genre === g;
    const matchQ = !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
    return matchG && matchQ;
  });

  const readyCount = CATALOG.filter(t => t.audioUrl).length;
  $('#audioReadyCount').textContent = `${readyCount} fichier(s) audio lié(s) sur cet appareil`;

  $('#catalogList').innerHTML = filtered.map(({ t, idx }) => {
    const isPlaying = currentIdx === idx && !audio.paused;
    return `
      <div class="track-row ${isPlaying ? 'active' : ''}">
        <button class="play-circle" data-play="${idx}" aria-label="Écouter ${esc(t.title)}">${isPlaying ? '⏸' : '▶'}</button>
        <div class="track-meta">
          <strong>${esc(t.title)}</strong>
          <small>${esc(t.artist)} · ${esc(t.genre)}</small>
        </div>
        <div class="track-btns">
          ${t.cert ? `<span class="badge-cert">${t.cert.id}</span>` : `<span class="badge-wait">Fichier à lier</span>`}
          ${t.audioUrl ? `<a class="mini-btn" href="${t.audioUrl}" download="${esc(t.title)}.mp3" title="Télécharger">⬇</a>` : `<button class="mini-btn" data-link="${idx}">Lier MP3</button>`}
        </div>
      </div>
    `;
  }).join('');

  // Clips verticaux
  $('#clipsViewport').innerHTML = CATALOG.slice(0, 8).map((t, idx) => `
    <div class="clip-slide">
      <div class="clip-overlay">
        <div>
          <div class="eq"><i></i><i></i><i></i><i></i><i></i></div>
          <strong style="font-size:18px;display:block">${esc(t.title)}</strong>
          <small class="muted">${esc(t.artist)} · ${esc(t.genre)}</small>
        </div>
        <div class="track-btns">
          <button class="mini-btn" data-like="${idx}">♥ ${t.likes}</button>
          <button class="btn" style="padding:8px 16px" data-play="${idx}">▶ Écouter</button>
        </div>
      </div>
    </div>
  `).join('');

  // Bibliothèque certifiée
  const certified = CATALOG.filter(t => t.cert || t.audioUrl);
  $('#libCount').textContent = certified.length;
  if (certified.length === 0) {
    $('#library').innerHTML = 'Aucune œuvre ajoutée pour le moment.';
  } else {
    $('#library').innerHTML = certified.map(t => {
      const idx = CATALOG.indexOf(t);
      return `
        <div class="lib-item">
          <div class="lib-item-top">
            <div>
              <b>${esc(t.title)}</b><br />
              <small class="muted">${esc(t.artist)} · ${esc(t.genre)}</small>
            </div>
            <div class="track-btns">
              ${t.audioUrl ? `<button class="mini-btn" data-play="${idx}">▶ Lire</button>` : ''}
              ${t.audioUrl ? `<a class="mini-btn" href="${t.audioUrl}" download="${esc(t.title)}.mp3">⬇</a>` : ''}
            </div>
          </div>
          ${t.cert ? `<div class="lib-cert">Certificat : <strong>${t.cert.id}</strong> · ${t.cert.date} · Parts : ${t.cert.splits}<br />SHA-256 : ${t.cert.hash}</div>` : ''}
        </div>
      `;
    }).join('');
  }
}

// 5. LECTEUR AUDIO
function playTrack(idx) {
  const t = CATALOG[idx];
  if (!t) return;
  if (!t.audioUrl) {
    pendingLinkIdx = idx;
    toast(`Sélectionne le fichier MP3 pour « ${t.title} »`);
    $('#quickLinkInput').click();
    return;
  }

  if (currentIdx === idx && !audio.paused) {
    audio.pause();
    renderAll();
    return;
  }

  currentIdx = idx;
  audio.src = t.audioUrl;
  audio.play();
  $('#playerTitle').textContent = t.title;
  $('#playerArtist').textContent = `${t.artist} · ${t.genre}`;
  $('#playerArt').textContent = t.title.slice(0, 2).toUpperCase();
  $('#lyricsContent').innerHTML = `<strong>${esc(t.title)}</strong>\n<small class="muted">${esc(t.artist)}</small>\n\n${esc(t.lyrics)}`;
  $('#playPauseBtn').textContent = '⏸';
  renderAll();
}

function formatTime(s) {
  if (!isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
}

$('#playPauseBtn').onclick = () => {
  if (!audio.src) {
    const firstReady = CATALOG.findIndex(t => t.audioUrl);
    if (firstReady >= 0) playTrack(firstReady);
    else toast('Importe ou lie d’abord un fichier audio.');
    return;
  }
  audio.paused ? audio.play() : audio.pause();
  $('#playPauseBtn').textContent = audio.paused ? '▶' : '⏸';
  renderAll();
};

$('#prevBtn').onclick = () => {
  const ready = CATALOG.map((t, i) => t.audioUrl ? i : -1).filter(i => i >= 0);
  if (!ready.length) return;
  const pos = ready.indexOf(currentIdx);
  playTrack(ready[(pos - 1 + ready.length) % ready.length]);
};

$('#nextBtn').onclick = () => {
  const ready = CATALOG.map((t, i) => t.audioUrl ? i : -1).filter(i => i >= 0);
  if (!ready.length) return;
  const pos = ready.indexOf(currentIdx);
  playTrack(ready[(pos + 1) % ready.length]);
};

audio.ontimeupdate = () => {
  $('#curTime').textContent = formatTime(audio.currentTime);
  $('#durTime').textContent = formatTime(audio.duration);
  if (audio.duration) $('#seekBar').value = (audio.currentTime / audio.duration) * 100;
};
audio.onended = () => $('#nextBtn').click();
$('#seekBar').oninput = e => { if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration; };

// 6. IMPORT MULTIPLE & CERTIFICATION SHA-256
async function processFiles(fileList, forcedIdx = -1) {
  const files = [...fileList];
  if (!files.length) return;

  const pA = Number($('#splitAuthor').value) || 0;
  const pC = Number($('#splitComposer').value) || 0;
  const pP = Number($('#splitProducer').value) || 0;
  if (pA + pC + pP !== 100) {
    toast(`Les parts doivent totaliser 100 % (actuellement ${pA + pC + pP} %).`);
    return;
  }
  if (forcedIdx < 0 && !$('#rightsDeclaration').checked) {
    toast('Cochez la déclaration de titularité des droits pour certifier.');
    return;
  }

  const artistName = $('#artist').value.trim() || 'Olsen TCHIBINDA';
  const customTitle = $('#title').value.trim();
  const kind = $('#kind').value;

  for (const f of files) {
    const hash = await sha256(f);
    const cert = {
      id: 'NGM-' + hash.slice(0, 8).toUpperCase(),
      hash,
      date: new Date().toLocaleString('fr-FR'),
      splits: `${pA}% / ${pC}% / ${pP}%`
    };
    $('#hash').textContent = `${f.name} → ${cert.id} · SHA-256 : ${hash}`;

    let target = forcedIdx >= 0 ? CATALOG[forcedIdx] : CATALOG.find(t => !t.audioUrl && normKey(f.name).includes(t.key));
    const url = f.type.startsWith('audio/') ? URL.createObjectURL(f) : null;

    if (target) {
      target.audioUrl = url;
      target.cert = cert;
      if (customTitle && files.length === 1) target.title = customTitle;
      await saveToDB({ id: target.id, title: target.title, artist: target.artist, genre: target.genre, cert, blob: f });
    } else {
      const cleanTitle = (customTitle && files.length === 1) ? customTitle : f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const newItem = {
        id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        title: cleanTitle,
        artist: artistName,
        genre: kind,
        key: normKey(cleanTitle),
        audioUrl: url,
        cert,
        likes: 0,
        lyrics: 'Œuvre importée et certifiée dans GAR Studio.'
      };
      CATALOG.unshift(newItem);
      await saveToDB({ ...newItem, blob: f });
    }
  }

  $('#file').value = '';
  $('#title').value = '';
  renderAll();
  toast(`${files.length} fichier(s) certifié(s) et sauvegardé(s) sur cet appareil !`);
  if (forcedIdx >= 0) playTrack(forcedIdx);
}

$('#addWorkBtn').onclick = () => {
  const files = $('#file').files;
  if (!files.length) return toast('Sélectionnez d’abord un ou plusieurs fichiers.');
  processFiles(files, -1);
};

$('#calcHashBtn').onclick = async () => {
  const f = $('#file').files[0];
  if (!f) return toast('Choisissez d’abord un fichier dans le champ ci-dessus.');
  $('#hash').textContent = 'Calcul en cours…';
  const h = await sha256(f);
  $('#hash').textContent = `${f.name} → SHA-256 : ${h}`;
};

$('#quickLinkInput').onchange = e => {
  if (e.target.files[0] && pendingLinkIdx >= 0) {
    processFiles([e.target.files[0]], pendingLinkIdx);
    pendingLinkIdx = -1;
  }
  e.target.value = '';
};

// 7. SIMULATEUR DE REDEVANCES & PAIEMENT
function updateRoyalties() {
  const plays = Number($('#simPlays').value) || 0;
  const rate = Number($('#simRate').value) || 0;
  const gross = plays * rate;
  const fee = gross * 0.10;
  const net = gross - fee;

  const pA = Number($('#splitAuthor').value) || 0;
  const pC = Number($('#splitComposer').value) || 0;
  const pP = Number($('#splitProducer').value) || 0;

  $('#splitBar').innerHTML = `
    <span style="width:${pA}%;background:#e23d6b;color:#fff">Auteur ${pA}%</span>
    <span style="width:${pC}%;background:#d7b66a;color:#141412">Comp. ${pC}%</span>
    <span style="width:${pP}%;background:#1fa37a;color:#fff">Prod. ${pP}%</span>
  `;

  const fmt = v => Math.round(v).toLocaleString('fr-FR') + ' FCFA';
  $('#simBreakdown').innerHTML = `
    <div>Revenu brut estimé : <strong>${fmt(gross)}</strong> (Frais techniques 10 % : ${fmt(fee)})</div>
    <div>• Auteur (${pA} %) : <strong>${fmt(net * pA / 100)}</strong></div>
    <div>• Compositeur (${pC} %) : <strong>${fmt(net * pC / 100)}</strong></div>
    <div>• Producteur / Interprète (${pP} %) : <strong>${fmt(net * pP / 100)}</strong></div>
  `;
}
['simPlays', 'simRate', 'splitAuthor', 'splitComposer', 'splitProducer'].forEach(id => $('#' + id).oninput = updateRoyalties);

$('#preparePayoutBtn').onclick = () => {
  const phone = $('#payoutPhone').value.trim();
  const method = $('#payoutMethod').value;
  if (!phone) return toast('Renseignez votre numéro Mobile Money ou IBAN.');
  $('#payoutFeedback').textContent = `Dossier préparé : ${method} (${phone}). Prêt pour connexion API prestataire agréé.`;
  toast('Paramètres de versement enregistrés localement.');
};

// 8. INTERACTIONS GLOBALES & ASSISTANTE GAR
document.addEventListener('click', e => {
  const playBtn = e.target.closest('[data-play]');
  const linkBtn = e.target.closest('[data-link]');
  const likeBtn = e.target.closest('[data-like]');
  const jumpBtn = e.target.closest('[data-jump]');

  if (playBtn) playTrack(Number(playBtn.dataset.play));
  else if (linkBtn) {
    pendingLinkIdx = Number(linkBtn.dataset.link);
    $('#quickLinkInput').click();
  } else if (likeBtn) {
    const i = Number(likeBtn.dataset.like);
    CATALOG[i].likes++;
    likeBtn.textContent = `♥ ${CATALOG[i].likes}`;
  } else if (jumpBtn) {
    document.querySelector(jumpBtn.dataset.jump)?.scrollIntoView({ behavior: 'smooth' });
  }
});

$('#search').oninput = renderAll;
$('#genreFilter').onchange = renderAll;
$('#mobileToggle').onclick = () => $('#mainNav').classList.toggle('open');
$('#lyricsToggleBtn').onclick = () => { $('#lyricsDrawer').hidden = !$('#lyricsDrawer').hidden; };
$('#closeLyricsBtn').onclick = () => { $('#lyricsDrawer').hidden = true; };

// Assistante GAR · Ngomo
const KB = [
  [/musique|mp3|écouter|ecouter|importer/, "Allez dans « GAR Studio », cochez la déclaration de droits et sélectionnez tous vos fichiers MP3 d'un coup : le système reconnaît automatiquement les titres du catalogue et les enregistre sur votre appareil."],
  [/certif|sha|preuve|ngm/, "Chaque fichier importé reçoit une empreinte cryptographique SHA-256 unique et un numéro NGM-XXXXXXXX daté. Cela prouve techniquement l'intégrité du fichier à cette date (complémentaire au dépôt légal BUGADA / OAPI)."],
  [/reprise|michael|licence|cover/, "Les reprises (Smooth Criminal, Thriller, etc.) nécessitent l'autorisation des ayants droit originaux avant toute exploitation commerciale."],
  [/part|répartition|100/, "Le total des parts Auteur + Compositeur + Producteur doit obligatoirement faire 100 % (par exemple 40 % / 30 % / 30 %)."],
  [/héberg|ligne|supabase|serveur/, "Le site est prêt à être hébergé gratuitement sur Vercel, Netlify ou GitHub Pages, et connecté à Supabase grâce au fichier database.sql fourni."]
];

function addChat(who, text) {
  const div = document.createElement('div');
  div.className = `msg-bubble ${who === 'user' ? 'msg-user' : 'msg-bot'}`;
  div.textContent = text;
  $('#assistMessages').appendChild(div);
  $('#assistMessages').scrollTop = 99999;
}

function askAssist(q) {
  q = q.trim();
  if (!q) return;
  addChat('user', q);
  const found = KB.find(([rx]) => rx.test(q.toLowerCase()));
  addChat('bot', found ? found[1] : "Je peux vous guider sur : l'import de vos MP3, l'empreinte SHA-256, les parts à 100 %, les licences de reprise ou l'hébergement Supabase.");
}

const SUGGESTIONS = ['Comment charger mes MP3 ?', 'Valeur du certificat SHA-256 ?', 'Comment régler les parts ?', 'Comment héberger le site ?'];
$('#assistChips').innerHTML = SUGGESTIONS.map(s => `<button type="button">${s}</button>`).join('');
$('#assistChips').onclick = e => { if (e.target.tagName === 'BUTTON') askAssist(e.target.textContent); };

$('#assistFab').onclick = () => {
  const opening = $('#assistDrawer').hidden;
  $('#assistDrawer').hidden = !opening;
  if (opening && !$('#assistMessages').children.length) {
    addChat('bot', "Bienvenue sur GAR · Ngomo ! Comment puis-je vous aider aujourd'hui ?");
  }
};
$('#closeAssistBtn').onclick = () => { $('#assistDrawer').hidden = true; };
$('#assistSendBtn').onclick = () => { askAssist($('#assistInput').value); $('#assistInput').value = ''; };
$('#assistInput').onkeydown = e => { if (e.key === 'Enter') $('#assistSendBtn').click(); };

// Initialisation
restoreFromDB();
updateRoyalties();
renderAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}