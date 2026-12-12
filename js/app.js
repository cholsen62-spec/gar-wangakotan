var sb = (CFG.url && window.supabase) ? window.supabase.createClient(CFG.url, CFG.key) : null;
var $ = function(s) { return document.querySelector(s); };
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function fmt(n, cur) {
  var c = cur || "FCFA";
  if (c === "USD") return "$" + (n / 605).toFixed(2);
  if (c === "EUR") return (n / 655.957).toFixed(2) + " €";
  return Math.round(n).toLocaleString("fr-FR") + " FCFA";
}
function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

var FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 260'%3E%3Crect width='400' height='260' fill='%230f1a2a'/%3E%3Ccircle cx='200' cy='130' r='70' fill='none' stroke='%23d4af37' stroke-width='4'/%3E%3Ctext x='200' y='138' text-anchor='middle' fill='%2310b981' font-family='sans-serif' font-weight='bold' font-size='22'%3EGAR CULTURE%3C/text%3E%3C/svg%3E";

var SEED = [
  {
    id: "d0", title: "Danse du rapide & Percussions", artist: "Mira N.",
    discipline: "Musique & audio", region: "Gabon · Afrique centrale",
    community: "Création inspirée Ndjembe", culturalStatus: "inspiree_tradition",
    license: "commerciale", s: { a: 40, b: 30, p: 20, c: 10 }, dur: 212,
    cert: "GAR-2026-001", sha: "sha256-demo-track1",
    cover: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80",
    audio: "media/audio/track1.mp3", video: "media/video/clip1.mp4", demo: 1
  },
  {
    id: "d1", title: "Chant initiatique Bwiti & Harpe Ngombi", artist: "Communauté Tsogho / Mitsogo",
    discipline: "Patrimoine & Tradition", region: "Ngounié · Gabon · Afrique",
    community: "Communauté dépositaire Tsogho", culturalStatus: "tradition_communautaire",
    license: "autorisation_requise", s: { a: 0, b: 0, p: 0, c: 100 }, dur: 198,
    cert: "GAR-CULT-002", sha: "sha256-demo-track2",
    cover: "https://images.unsplash.com/photo-1523821741446-edb2b68bb7a0?auto=format&fit=crop&w=600&q=80",
    audio: "media/audio/track2.mp3", video: "media/video/clip2.mp4", demo: 1
  },
  {
    id: "d2", title: "Libreville la nuit (Live Session)", artist: "Ayla M.",
    discipline: "Scène & spectacle", region: "Estuaire · Gabon · Afrique",
    community: "Création contemporaine", culturalStatus: "individuelle",
    license: "commerciale", s: { a: 40, b: 30, p: 30, c: 0 }, dur: 240,
    cert: "GAR-2026-003", sha: "sha256-demo-track3",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
    audio: "media/audio/track3.mp3", video: "media/video/clip3.mp4", demo: 1
  },
  {
    id: "d3", title: "Tissage Raphia, Masques & Motifs Royaux", artist: "Atelier Collectif Kasaï",
    discipline: "Arts visuels", region: "Afrique centrale",
    community: "Artisans Kuba & Fang", culturalStatus: "collective",
    license: "commerciale", s: { a: 30, b: 20, p: 20, c: 30 }, dur: 265,
    cert: "GAR-CULT-004", sha: "sha256-demo-track4",
    cover: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=600&q=80",
    audio: "media/audio/track4.mp3", video: "media/video/clip4.mp4", demo: 1
  },
  {
    id: "d4", title: "Rythme Gwoka & Tambour Ka", artist: "Collectif Karukera",
    discipline: "Patrimoine & Tradition", region: "Guadeloupe · Caraïbes",
    community: "Patrimoine Créole", culturalStatus: "tradition_communautaire",
    license: "libre_consultation", s: { a: 0, b: 0, p: 0, c: 100 }, dur: 189,
    cert: "GAR-CULT-005", sha: "sha256-demo-track5",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    audio: "media/audio/track5.mp3", video: "media/video/clip5.mp4", demo: 1
  },
  {
    id: "d5", title: "Tissage Andin & Flûte Quena", artist: "Communauté Quechua Cusco",
    discipline: "Patrimoine & Tradition", region: "Pérou · Amériques",
    community: "Artisans des Andes", culturalStatus: "tradition_communautaire",
    license: "libre_consultation", s: { a: 0, b: 0, p: 0, c: 100 }, dur: 224,
    cert: "GAR-CULT-006", sha: "sha256-demo-track6",
    cover: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=600&q=80",
    demo: 1
  }
];

var WORLD_CULTURES = [
  {
    img: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=600&q=80",
    title: "Masques & Sculptures Sacrées",
    region: "Gabon & Afrique centrale",
    desc: "Patrimoine sculptural Fang, Punu et Kota — protégé en tant qu'expression culturelle."
  },
  {
    img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80",
    title: "Tambours, Mvett & Chants Oraux",
    region: "Afrique de l'Ouest & Centrale",
    desc: "Transmission musicale des griots, conteurs et maîtres du Mvett."
  },
  {
    img: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80",
    title: "Carnavals, Gwoka & Rythmes Créoles",
    region: "Caraïbes & Antilles",
    desc: "Danses, costumes et percussions hérités des traditions caribéennes."
  },
  {
    img: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=600&q=80",
    title: "Textiles & Arts Autochtones",
    region: "Amériques (Andes & Amazonie)",
    desc: "Tissages géométriques, poteries et traditions orales communautaires."
  },
  {
    img: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=600&q=80",
    title: "Calligraphie, Estampes & Arts Asiatiques",
    region: "Asie",
    desc: "Arts graphiques traditionnels, instruments à cordes et théâtre classique."
  },
  {
    img: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    title: "Tapa, Tatouages & Arts Insulaires",
    region: "Océanie & Pacifique",
    desc: "Écorces battues tapa, sculptures maories et chants maritimes."
  }
];

var EBOOKS = [
  { id: 1, title: "Maîtriser l'IA Générative au Quotidien", cat: "Tech & IA", price: 14.99, desc: "Prompts avancés et automatisation pour créateurs." },
  { id: 2, title: "Lancer son Business Digital en Afrique", cat: "Business & Droits", price: 19.99, desc: "Monétisation et paiements internationaux." },
  { id: 3, title: "Guide du Développeur Web Moderne", cat: "Tech & IA", price: 16.50, desc: "HTML, CSS, JS et applications PWA." },
  { id: 4, title: "Système de Productivité Ultime", cat: "Productivité", price: 12.00, desc: "Organisation et gestion du temps." },
  { id: 5, title: "Créer et Vendre ses Produits Numériques", cat: "Business & Droits", price: 17.99, desc: "De l'idée au catalogue rentable." },
  { id: 6, title: "Cybersécurité & Protection des Données", cat: "Tech & IA", price: 15.00, desc: "Sécuriser ses œuvres et comptes en ligne." },
  { id: 7, title: "Personal Branding & Influence", cat: "Business & Droits", price: 14.50, desc: "Marque personnelle et partenariats." },
  { id: 8, title: "L'Art de l'Écriture Persuasive", cat: "Business & Droits", price: 13.99, desc: "Copywriting qui convertit." },
  { id: 9, title: "Focus & Discipline", cat: "Productivité", price: 11.50, desc: "Exécution constante sur le long terme." }
];

var CULTURAL_LABELS = {
  individuelle: ["Création individuelle", "tag-ind"],
  collective: ["Œuvre collective", "tag-ind"],
  inspiree_tradition: ["Inspirée d'une tradition", "tag-trad"],
  tradition_communautaire: ["Expression Culturelle Traditionnelle (ECT)", "tag-trad"]
};

var W = ls("gar_w", null) || SEED;
var P = ls("gar_p", []);
var U = ls("gar_u", null);
var CART = ls("gar_cart", []);
var UNLOCKED = ls("gar_unlocked", []);
var WALLET = ls("gar_wallet", { balance: 0, history: [] });
var view = "home", playFilter = "Tous", playSearch = "", cultureRegion = "Toutes", shopQ = "";
var LOCAL_URLS = {};

$("#mode").textContent = sb
  ? "Mode connecté à Supabase · Synchronisation cloud active."
  : "Mode ouvert local · Accès libre public actif (données sauvegardées sur cet appareil).";

function updateCartBadge() {
  var b = $("#cart-badge");
  if (b) b.textContent = CART.length;
}

var AU = {
  el: new Audio(), ctx: null, timer: null, synthTimer: null, cur: null, playing: false, secListened: 0, isVideoMode: false,

  async start(w, asVideo) {
    if (this.cur && this.cur.id !== w.id) await this.flushLog();
    this.stopSynth();
    this.el.pause();
    this.cur = w;
    this.secListened = 0;
    this.playing = true;
    this.isVideoMode = Boolean(asVideo);

    var src = LOCAL_URLS[w.id] || (asVideo ? w.video : w.audio) || null;
    if (!src && sb && w.file_path) {
      var signed = await sb.storage.from("oeuvres").createSignedUrl(w.file_path, 3600);
      if (signed.data) src = signed.data.signedUrl;
    }

    if (src) {
      this.el.src = src;
      var self = this;
      this.el.play().catch(function() {
        self.el.removeAttribute("src");
        self.startSynth(w);
      });
    } else {
      this.startSynth(w);
    }
    this.startTimer();
    this.render(asVideo ? w.video : null);
  },

  toggle() {
    if (!this.cur) return;
    if (this.playing) {
      this.el.pause();
      this.stopSynth();
      clearInterval(this.timer);
      this.playing = false;
      this.flushLog();
    } else {
      if (this.el.getAttribute("src")) this.el.play().catch(function() {});
      else this.startSynth(this.cur);
      this.playing = true;
      this.startTimer();
    }
    this.render(this.isVideoMode ? this.cur.video : null);
  },

  startTimer() {
    clearInterval(this.timer);
    var self = this;
    this.timer = setInterval(function() {
      if (!self.playing) return;
      self.secListened++;
      var curT = (self.el.getAttribute("src") && !isNaN(self.el.currentTime)) ? Math.floor(self.el.currentTime) : self.secListened;
      var maxT = (self.el.getAttribute("src") && self.el.duration && isFinite(self.el.duration)) ? Math.floor(self.el.duration) : (self.cur.dur || 180);
      var bar = $("#pl-seek"), tm = $("#pl-time");
      if (bar) { bar.max = maxT; bar.value = curT; }
      if (tm) tm.textContent = fmtSec(curT) + " / " + fmtSec(maxT) + " · diffusé " + self.secListened + "s";
      if (curT >= maxT) self.toggle();
    }, 1000);
  },

  startSynth(w) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();
      var notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
      var step = 0, self = this;
      this.synthTimer = setInterval(function() {
        if (!self.playing) return;
        var osc = self.ctx.createOscillator(), gain = self.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = notes[(step + w.title.length) % notes.length];
        gain.gain.setValueAtTime(0.055, self.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, self.ctx.currentTime + 0.32);
        osc.connect(gain);
        gain.connect(self.ctx.destination);
        osc.start();
        osc.stop(self.ctx.currentTime + 0.33);
        step++;
      }, 400);
    } catch (e) {}
  },

  stopSynth() { if (this.synthTimer) { clearInterval(this.synthTimer); this.synthTimer = null; } },

  async flushLog() {
    if (!this.cur || this.secListened < 1) return;
    var sec = Math.min(this.secListened, 600), w = this.cur;
    this.secListened = 0;
    await DB.play(w, sec);
    var credit = Math.round(sec * 2);
    WALLET.balance += credit;
    WALLET.history.unshift({ at: new Date().toISOString(), type: "diffusion", amount: credit, work: w.title });
    lss("gar_wallet", WALLET);
    if (view === "play" || view === "admin" || view === "royalties") go(view);
  },

  render(videoSrc) {
    var pl = $("#player");
    if (!this.cur) { pl.style.display = "none"; return; }
    pl.style.display = "block";
    pl.innerHTML =
      '<div class="pl-wrap">' +
        '<img src="' + esc(this.cur.cover || FALLBACK_IMG) + '" onerror="this.src=FALLBACK_IMG" class="thumb">' +
        (videoSrc ? '<video src="' + esc(videoSrc) + '" autoplay muted loop playsinline style="width:76px;height:46px;object-fit:cover;border-radius:7px;border:1px solid var(--gold)"></video>' : '') +
        '<div class="pl-info"><b>' + esc(this.cur.title) + '</b><span class="sub">' + esc(this.cur.artist) + ' · ' + esc(this.cur.region || "") + '</span></div>' +
        '<div class="pl-ctrl">' +
          '<button class="btn" onclick="AU.toggle()">' + (this.playing ? "⏸" : "▶") + '</button>' +
          '<input type="range" id="pl-seek" min="0" max="' + (this.cur.dur || 180) + '" value="0" oninput="if(AU.el.getAttribute(\'src\'))AU.el.currentTime=this.value">' +
          '<span id="pl-time" class="note" style="margin:0;white-space:nowrap">0:00</span>' +
        '</div>' +
        '<span class="badge-live">' + (this.playing ? "● DIFFUSION EN COURS" : "PAUSE · ENREGISTRÉ") + '</span>' +
      '</div>';
  }
};
AU.el.addEventListener("ended", function() { AU.playing = false; AU.flushLog(); AU.render(); });
function fmtSec(s) { return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }

var DB = {
  async load() {
    if (!sb) return;
    var a = await sb.from("works").select("*").order("created_at", { ascending: false });
    var b = await sb.from("plays").select("*").order("played_at", { ascending: false }).limit(400);
    if (a.data && a.data.length) {
      W = a.data.map(function(r) {
        return {
          id: r.id, title: r.title, artist: r.artist_name, discipline: r.discipline || r.genre,
          region: r.origin_region || "Gabon · Afrique", community: r.community || "",
          culturalStatus: r.cultural_status || "individuelle", license: r.license_type || "commerciale",
          s: r.splits, dur: r.duration, cert: r.certificate_no, sha: r.sha256,
          owner: r.owner, file_path: r.file_path, cover: FALLBACK_IMG
        };
      });
    }
    if (b.data) P = b.data.map(function(r) { return { w: r.work_id, sec: r.seconds, at: r.played_at, venue: r.venue_name }; });
  },
  async session() {
    if (!sb) return;
    var s = await sb.auth.getSession();
    if (s.data.session) {
      var u = s.data.session.user;
      var p = await sb.from("profiles").select("*").eq("id", u.id).single();
      U = { id: u.id, email: u.email, name: p.data && p.data.display_name, role: p.data ? p.data.role : "artiste" };
    } else U = null;
  },
  async signUp(e, pw, n, r) {
    if (!sb) { U = { id: "local-" + Date.now(), email: e, name: n, role: r }; lss("gar_u", U); return; }
    var x = await sb.auth.signUp({ email: e, password: pw, options: { data: { name: n, role: r } } });
    if (x.error) throw x.error;
    await DB.session();
  },
  async signIn(e, pw) {
    if (!sb) { U = ls("gar_u", null) || { id: "local", email: e, name: e, role: "artiste" }; return; }
    var x = await sb.auth.signInWithPassword({ email: e, password: pw });
    if (x.error) throw x.error;
    await DB.session();
  },
  async signOut() {
    if (sb) await sb.auth.signOut();
    U = null; lss("gar_u", null);
  },
  async addWork(w, file) {
    if (file) {
      var objUrl = URL.createObjectURL(file);
      LOCAL_URLS[w.id] = objUrl;
      if (file.type && file.type.startsWith("image/")) w.cover = objUrl;
    }
    if (sb) {
      var path = null;
      if (file) {
        path = U.id + "/" + w.cert + "-" + file.name.replace(/[^\w.\-]/g, "_");
        var up = await sb.storage.from("oeuvres").upload(path, file);
        if (up.error) throw up.error;
      }
      var r = await sb.from("works").insert({
        owner: U.id, title: w.title, artist_name: w.artist, discipline: w.discipline,
        origin_region: w.region, community: w.community, cultural_status: w.culturalStatus,
        license_type: w.license, splits: w.s, duration: w.dur,
        sha256: w.sha, certificate_no: w.cert, file_path: path
      });
      if (r.error) throw r.error;
      await DB.load();
    } else {
      W.unshift(w); lss("gar_w", W);
    }
  },
  async play(w, sec) {
    var row = { w: w.id, sec: sec || 10, at: new Date().toISOString(), venue: U ? U.name : "Visiteur public" };
    if (sb) {
      var r = await sb.from("plays").insert({
        work_id: w.id, venue: U ? U.id : null, venue_name: row.venue, seconds: Math.min(sec, 600)
      });
      if (r.error) throw r.error;
      await DB.load();
    } else {
      P.unshift(row); lss("gar_p", P);
    }
  }
};

async function sha(buf) {
  var d = await crypto.subtle.digest("SHA-256", buf);
  return [].map.call(new Uint8Array(d), function(x) { return x.toString(16).padStart(2, "0"); }).join("");
}
function byId(id) { return W.filter(function(w) { return w.id === id; })[0]; }
function guard() {
  return U ? "" : '<div class="card"><p>L’écoute et la découverte sont libres. Connecte-toi uniquement pour déposer une œuvre, signer tes Smart Splits ou gérer ton portefeuille.</p><br><button class="btn" data-v="compte">Créer un compte ou se connecter</button></div>';
}

var V = {
  home: function() {
    return '<div class="hero">' +
      '<img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80" onerror="this.style.display=\'none\'" alt="Scène culturelle mondiale GAR" class="hero-banner">' +
      '<span class="eyebrow">GABON · AFRIQUE · CARAÏBES · AMÉRIQUES · PACIFIQUE · MONDE</span>' +
      '<h1>La création mérite des <span>droits</span>. Le patrimoine mérite <span>respect</span>.</h1>' +
      '<p class="sub">Plateforme culturelle et créative ouverte au public : écoutez, regardez et découvrez les créations du monde sans inscription obligatoire, protégez les expressions culturelles traditionnelles et calculez chaque revenu en toute transparence.</p>' +
      '<div class="hero-btns">' +
        '<button class="btn" data-v="play">▶ Explorer GAR Play (Accès libre)</button>' +
        '<button class="btn gold" data-v="protect">🛡️ Protéger une œuvre</button>' +
        '<button class="btn s" data-v="culture">🌍 GAR Culture</button>' +
      '</div>' +
    '</div><br>' +

    '<div class="g">' +
      '<div class="card"><h3>🎵 GAR Play</h3><p class="sub">Musique, clips vidéo et arts visuels ouverts à tous les auditeurs et établissements.</p><br><button class="btn s" data-v="play">Ouvrir GAR Play</button></div>' +
      '<div class="card"><h3>🌍 GAR Culture</h3><p class="sub">Mémoire culturelle mondiale avec protection anti-appropriation des traditions collectives.</p><br><button class="btn s" data-v="culture">Explorer les patrimoines</button></div>' +
      '<div class="card"><h3>🛡️ GAR Protect</h3><p class="sub">Dépôt multi-arts, empreinte SHA-256, certificat et répartition Smart Split.</p><br><button class="btn s" data-v="protect">Certifier une œuvre</button></div>' +
      '<div class="card"><h3>💸 Royalties & Pay</h3><p class="sub">Calculatrice multi-devises, suivi des parts et portefeuille transparent.</p><br><button class="btn s" data-v="royalties">Calculer mes droits</button></div>' +
    '</div>' +

    '<h2>La mémoire culturelle des régions du monde</h2>' +
    '<p class="sub">Découvrez les expressions artistiques, masques, instruments, danses et tissus du Gabon et des cinq continents.</p>' +
    '<div class="art">' + WORLD_CULTURES.map(function(c) {
      return '<figure>' +
        '<img src="' + esc(c.img) + '" onerror="this.src=FALLBACK_IMG" alt="' + esc(c.title) + '" loading="lazy">' +
        '<figcaption><b>' + esc(c.title) + '</b><span style="color:var(--go);font-weight:600">' + esc(c.region) + '</span><br>' + esc(c.desc) + '</figcaption>' +
      '</figure>';
    }).join("") + '</div>' +

    '<div class="legal-box">' +
      '<h3>Transparence juridique & indépendance</h3>' +
      '<p class="sub">GAR · Kotan-Wanga est une infrastructure technologique privée. Il n’est pas affilié au BUGADA et ne remplace pas les organismes officiels de gestion collective. Les certificats SHA-256 sont des preuves techniques d’antériorité complémentaires. <a href="legal.html">Lire le cadre juridique complet</a>.</p>' +
    '</div>';
  },

  play: function() {
    var cats = ["Tous", "Musique & audio", "Arts visuels", "Scène & spectacle", "Patrimoine & Tradition"];
    var list = W.filter(function(w) {
      var okCat = playFilter === "Tous" || w.discipline === playFilter;
      var okQ = !playSearch || w.title.toLowerCase().indexOf(playSearch.toLowerCase()) > -1 || w.artist.toLowerCase().indexOf(playSearch.toLowerCase()) > -1;
      return okCat && okQ;
    });
    var log = P.slice(0, 10).map(function(p) {
      var w = byId(p.w);
      return '<tr><td>' + new Date(p.at).toLocaleString("fr-FR") + '</td><td>' + esc(w ? w.title : "?") + '</td><td>' + esc(p.venue || "Public") + '</td><td>' + p.sec + ' s</td><td class="ok">enregistré</td></tr>';
    }).join("");

    return '<span class="eyebrow">ACCÈS PUBLIC OUVERT</span>' +
      '<h1>GAR Play — Musique, Vidéo & Arts Visuels</h1>' +
      '<p class="sub">Écoutez et visionnez librement sans créer de compte. Chaque seconde diffusée est chronométrée et enregistrée pour la répartition équitable.</p><br>' +
      '<div class="r2" style="margin-bottom:12px">' +
        '<input id="play-q" placeholder="Rechercher un titre, un artiste ou une région..." value="' + esc(playSearch) + '" oninput="playSearch=this.value;go(\'play\')">' +
        '<div>' + cats.map(function(c) { return '<button class="pill' + (c === playFilter ? " on" : "") + '" data-pf="' + esc(c) + '">' + esc(c) + '</button>'; }).join("") + '</div>' +
      '</div>' +
      '<div class="card tw"><table>' +
        '<thead><tr><th>Œuvre & Origine</th><th>Créateur / Communauté</th><th>Statut culturel</th><th>Durée</th><th>Diffusion</th></tr></thead>' +
        '<tbody>' + list.map(function(w) {
          var st = CULTURAL_LABELS[w.culturalStatus] || CULTURAL_LABELS.individuelle;
          return '<tr>' +
            '<td><div style="display:flex;align-items:center;gap:10px">' +
              '<img src="' + esc(w.cover || FALLBACK_IMG) + '" onerror="this.src=FALLBACK_IMG" class="thumb">' +
              '<div><b>' + esc(w.title) + '</b><br><span class="note">' + esc(w.region || "") + '</span></div>' +
            '</div></td>' +
            '<td>' + esc(w.artist) + '</td>' +
            '<td><span class="' + st[1] + '">' + st[0] + '</span></td>' +
            '<td>' + (w.dur ? fmtSec(w.dur) : "—") + '</td>' +
            '<td>' +
              '<button class="btn" data-p="' + esc(w.id) + '">▶ Audio</button>' +
              (w.video ? ' <button class="btn s" data-vid="' + esc(w.id) + '">🎬 Clip</button>' : '') +
            '</td>' +
          '</tr>';
        }).join("") + '</tbody>' +
      '</table></div>' +

      '<h2>Journal public des diffusions récentes</h2>' +
      '<div class="card tw"><table>' +
        '<thead><tr><th>Date</th><th>Œuvre</th><th>Auditeur / Établissement</th><th>Durée</th><th>Statut</th></tr></thead>' +
        '<tbody>' + (log || '<tr><td colspan="5">Aucune diffusion enregistrée pour le moment. Cliquez sur ▶ Audio ou 🎬 Clip ci-dessus.</td></tr>') + '</tbody>' +
      '</table></div>';
  },

  culture: function() {
    var regs = ["Toutes", "Afrique", "Caraïbes", "Amériques", "Océanie", "Asie"];
    var items = W.filter(function(w) { return cultureRegion === "Toutes" || (w.region && w.region.indexOf(cultureRegion) > -1); });
    return '<span class="eyebrow">PATRIMOINE MONDIAL</span>' +
      '<h1>GAR Culture — La Mémoire Culturelle du Monde</h1>' +
      '<p class="sub">Préservation des chants, danses, motifs, langues et savoir-faire d’Afrique, des Caraïbes, des Amériques, du Pacifique et d’Asie.</p>' +
      '<div class="legal-box">' +
        '<h3>🛡️ Protection anti-appropriation des expressions culturelles traditionnelles (ECT)</h3>' +
        '<p class="sub">Personne ne peut s’approprier une tradition collective simplement parce qu’il est le premier à la téléverser. Toute œuvre déclarée comme <i>Expression Culturelle Traditionnelle</i> attribue automatiquement 100 % des droits au fonds communautaire et affiche les conditions d’autorisation.</p>' +
      '</div>' +
      '<div style="margin:12px 0">' + regs.map(function(r) { return '<button class="pill' + (r === cultureRegion ? " on" : "") + '" data-cr="' + esc(r) + '">' + esc(r) + '</button>'; }).join("") + '</div>' +
      '<div class="g">' + items.map(function(w) {
        var st = CULTURAL_LABELS[w.culturalStatus] || CULTURAL_LABELS.individuelle;
        return '<div class="card">' +
          '<img src="' + esc(w.cover || FALLBACK_IMG) + '" onerror="this.src=FALLBACK_IMG" class="cover-card">' +
          '<span class="' + st[1] + '">' + st[0] + '</span>' +
          '<h3 style="margin-top:8px">' + esc(w.title) + '</h3>' +
          '<p class="sub" style="margin-top:6px"><b>Région :</b> ' + esc(w.region || "Non précisée") + '<br><b>Communauté / Auteur :</b> ' + esc(w.community || w.artist) + '<br><b>Conditions :</b> ' + esc(w.license || "Consultation") + '</p><br>' +
          '<button class="btn s" data-p="' + esc(w.id) + '">▶ Écouter l’archive</button>' +
        '</div>';
      }).join("") + '</div>';
  },

  protect: function() {
    var mine = W.filter(function(w) { return !w.demo && (!sb || w.owner === (U && U.id)); });
    return '<span class="eyebrow">CERTIFICATION & SMART SPLIT</span>' +
      '<h1>GAR Protect — Dépôt & Preuve Cryptographique</h1>' +
      '<p class="sub">Enregistrez vos créations individuelles, collectives ou inspirées d’une tradition avec horodatage SHA-256 immédiat.</p><br>' +
      guard() +
      (U ? '<div class="card">' +
        '<div class="r2">' +
          '<div><label>Titre de l’œuvre</label><input id="t" placeholder="Ex: Chant du fleuve Ogooué"></div>' +
          '<div><label>Discipline artistique</label><select id="disc"><option>Musique & audio</option><option>Arts visuels</option><option>Scène & spectacle</option><option>Livre & création écrite</option><option>Créateurs numériques</option><option>Patrimoine & Tradition</option></select></div>' +
        '</div>' +
        '<div class="r2">' +
          '<div><label>Statut juridique & culturel</label><select id="cstat" onchange="toggleTradRule(this.value)"><option value="individuelle">Création individuelle</option><option value="collective">Œuvre collective (coauteurs)</option><option value="inspiree_tradition">Inspirée d’une tradition culturelle</option><option value="tradition_communautaire">Expression Culturelle Traditionnelle (Communauté)</option></select></div>' +
          '<div><label>Région / Pays d’origine</label><input id="reg" value="Gabon · Afrique centrale"></div>' +
        '</div>' +
        '<div class="r2">' +
          '<div><label>Communauté ou collectif concerné (si applicable)</label><input id="comm" placeholder="Ex: Peuple Punu, Atelier local..."></div>' +
          '<div><label>Conditions d’utilisation</label><select id="lic"><option value="commerciale">Exploitation commerciale autorisée</option><option value="libre_consultation">Consultation culturelle libre</option><option value="autorisation_requise">Autorisation communautaire requise</option></select></div>' +
        '</div>' +
        '<label id="split-lbl">Smart Split (%) — Créateur · Coauteur/Beatmaker · Parolier/Éditeur · Fonds communautaire</label>' +
        '<div class="r4"><input type="number" id="sa" value="40"><input type="number" id="sbt" value="30"><input type="number" id="sp" value="20"><input type="number" id="sc" value="10"></div>' +
        '<label>Fichier de l’œuvre (Audio, Vidéo, Image ou PDF)</label><input type="file" id="f"><br>' +
        '<button class="btn" data-a="dep">Générer l’empreinte SHA-256 & le Certificat →</button>' +
        '<p class="note" id="msg"></p>' +
      '</div>' : '') +
      '<h2>Mes œuvres certifiées</h2>' +
      (mine.length ? mine.map(function(w) {
        var st = CULTURAL_LABELS[w.culturalStatus] || CULTURAL_LABELS.individuelle;
        return '<div class="card"><b>' + esc(w.title) + '</b> · <span class="' + st[1] + '">' + st[0] + '</span> ' +
          '<button class="btn s" style="float:right;padding:4px 10px" data-p="' + esc(w.id) + '">▶ Lire</button>' +
          '<div class="cert">N° ' + esc(w.cert) + '<br>SHA-256 : ' + esc(w.sha) + '<br>Parts Smart Split : ' + w.s.a + '% / ' + w.s.b + '% / ' + w.s.p + '% / ' + w.s.c + '%</div></div>';
      }).join("") : '<p class="sub">Aucune œuvre personnelle enregistrée sur ce compte.</p>');
  },

  royalties: function() {
    var hist = (WALLET.history || []).slice(0, 10).map(function(h) {
      return '<tr><td>' + new Date(h.at).toLocaleString("fr-FR") + '</td><td>' + esc(h.type) + '</td><td>' + esc(h.work || "—") + '</td><td class="ok">+' + h.amount + ' FCFA</td></tr>';
    }).join("");

    return '<span class="eyebrow">TRANSPARENCE FINANCIÈRE</span>' +
      '<h1>GAR Royalties & Pay — Calculatrice Mondiale</h1>' +
      '<p class="sub">Simulez la répartition entre ayants droit en distinguant toujours les sommes estimées des paiements réellement validés.</p><br>' +
      '<div class="card">' +
        '<h3>Calculatrice de droits multi-devises</h3>' +
        '<div class="r2">' +
          '<div><label>Revenus bruts déclarés (en FCFA)</label><input type="number" id="r-gross" value="100000" oninput="calcRoyalties()"></div>' +
          '<div><label>Devise d’affichage</label><select id="r-cur" onchange="calcRoyalties()"><option value="FCFA">FCFA (XAF / XOF)</option><option value="EUR">Euro (€)</option><option value="USD">Dollar US ($)</option></select></div>' +
        '</div>' +
        '<label>Parts des ayants droit (%) : Auteur · Compositeur · Producteur · Interprète / Communauté</label>' +
        '<div class="r4"><input type="number" id="r-a" value="30" oninput="calcRoyalties()"><input type="number" id="r-b" value="30" oninput="calcRoyalties()"><input type="number" id="r-p" value="20" oninput="calcRoyalties()"><input type="number" id="r-c" value="20" oninput="calcRoyalties()"></div>' +
        '<div id="royalty-out" class="calc-grid"></div>' +
      '</div>' +

      '<div class="g">' +
        '<div class="card kpi"><b>' + fmt(WALLET.balance, "FCFA") + '</b><span>Solde estimé (sessions locales)</span></div>' +
        '<div class="card kpi"><b>' + P.length + '</b><span>Diffusions chronométrées</span></div>' +
      '</div>' +
      '<div class="card">' +
        '<button class="btn gold" data-a="withdraw">Simuler une demande de retrait</button>' +
        '<p class="note">En production : retraits via Airtel Money, Moov Money, MTN MoMo, Orange Money, M-Pesa, PayPal ou virement bancaire après vérification KYC/AML.</p>' +
      '</div>' +
      '<div class="card tw"><table><thead><tr><th>Date</th><th>Opération</th><th>Œuvre</th><th>Montant estimé</th></tr></thead><tbody>' +
      (hist || '<tr><td colspan="4">Aucun mouvement. Lancez une écoute dans GAR Play pour tester le crédit temps réel.</td></tr>') + '</tbody></table></div>';
  },

  boutique: function() {
    var items = EBOOKS.filter(function(b) {
      return !shopQ || b.title.toLowerCase().indexOf(shopQ.toLowerCase()) > -1 || b.desc.toLowerCase().indexOf(shopQ.toLowerCase()) > -1;
    });
    var totalEur = 0;
    var cartHtml = CART.length ? CART.map(function(id) {
      var b = EBOOKS.filter(function(x) { return x.id === id; })[0];
      if (!b) return "";
      totalEur += b.price;
      return '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--bd)"><span>' + esc(b.title) + ' · <b>' + b.price.toFixed(2) + ' €</b></span><button class="btn s" style="padding:2px 8px" data-rem="' + b.id + '">✕</button></div>';
    }).join("") : '<p class="sub">Votre panier est vide.</p>';

    return '<span class="eyebrow">TCO DIGITAL HUB</span>' +
      '<h1>Boutique & Guides Pratiques</h1>' +
      '<p class="sub">Ressources numériques par TCHIBINDA CHRISLAIN OLSEN (T.C.O) — accessibles à tous.</p><br>' +
      '<div class="card">' +
        '<h3>🛒 Panier (' + CART.length + ')</h3>' + cartHtml +
        (CART.length ? '<p style="margin:12px 0"><b>Total : ' + totalEur.toFixed(2) + ' € (' + fmt(totalEur * 655.957, "FCFA") + ')</b></p>' +
          '<button class="btn" data-a="pay-pp">💳 Payer via PayPal (tchibinda.christ@gmail.com)</button> ' +
          '<button class="btn s" data-a="pay-mm">📱 Mobile Money</button>' : '') +
      '</div>' +
      '<input id="sq" placeholder="Rechercher un guide..." value="' + esc(shopQ) + '" oninput="shopQ=this.value;go(\'boutique\')"><br><br>' +
      '<div class="g">' + items.map(function(b) {
        var ok = UNLOCKED.indexOf(b.id) > -1;
        return '<div class="card"><span class="pill">' + esc(b.cat) + '</span><h3 style="margin-top:8px">' + esc(b.title) + '</h3><p class="sub" style="margin:6px 0 14px">' + esc(b.desc) + '</p>' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:var(--gold2);font-size:1.1rem">' + b.price.toFixed(2) + ' €</b>' +
          (ok ? '<button class="btn" data-dl="' + b.id + '">📥 Télécharger</button>' : '<button class="btn s" data-add="' + b.id + '">+ Panier</button>') + '</div></div>';
      }).join("") + '</div>';
  },

  academy: function() {
    return '<span class="eyebrow">ÉCOLE NUMÉRIQUE GRATUITE</span>' +
      '<h1>GAR Academy — Comprendre ses Droits</h1>' +
      '<p class="sub">Guides pédagogiques gratuits pour les artistes débutants, auteurs, beatmakers et communautés culturelles.</p><br>' +
      '<div class="g">' +
        '<div class="card"><span class="pill on">Cours 1</span><h3 style="margin-top:8px">Droit d’auteur vs Droits voisins</h3><p class="sub">L’auteur écrit les paroles, le compositeur crée la mélodie, le producteur finance le master et l’interprète joue ou chante. Chacun a droit à une rémunération distincte.</p></div>' +
        '<div class="card"><span class="pill on">Cours 2</span><h3 style="margin-top:8px">Négocier un Smart Split avant la sortie</h3><p class="sub">Fixez les pourcentages (ex. : 40% / 30% / 20% / 10%) dès l’enregistrement dans GAR Protect pour éviter tout litige ultérieur.</p></div>' +
        '<div class="card"><span class="pill on">Cours 3</span><h3 style="margin-top:8px">Respecter les Expressions Culturelles Traditionnelles</h3><p class="sub">Un patrimoine ancestral (chant Bwiti, danse Punu, rythme Gwoka) appartient à sa communauté. Toute réutilisation commerciale exige crédit et partage équitable.</p></div>' +
        '<div class="card"><span class="pill on">Cours 4</span><h3 style="margin-top:8px">Valeur de l’empreinte SHA-256</h3><p class="sub">L’empreinte cryptographique prouve qu’un fichier existait à une date donnée. Elle complète les dépôts officiels auprès des organismes nationaux (BUGADA, OMPI).</p></div>' +
      '</div>';
  },

  gara: function() {
    return '<span class="eyebrow">INTELLIGENCE ARTIFICIELLE PÉDAGOGIQUE</span>' +
      '<h1>GARA — Assistant Intelligent Global Artist Rights</h1>' +
      '<p class="sub">Un accompagnement pas-à-pas pour les débutants (sans jamais inventer de droits juridiques ni se substituer aux autorités).</p><br>' +
      '<div class="card">' +
        '<div id="chips" style="margin-bottom:10px"></div>' +
        '<div id="chat" style="height:250px;overflow-y:auto;padding:8px;background:var(--bg2);border-radius:10px;border:1px solid var(--bd);margin-bottom:10px"></div>' +
        '<div style="display:flex;gap:8px"><input id="q" placeholder="Ex. : J’ai composé une chanson avec deux amis, comment partager les droits ?"><button class="btn" data-a="ask">Demander à GARA</button></div>' +
      '</div>';
  },

  admin: function() {
    var t = {}, tot = 0, ven = {};
    P.forEach(function(p) { t[p.w] = (t[p.w] || 0) + p.sec; tot += p.sec; ven[p.venue] = 1; });
    var pool = +(window.POOL || 100000);
    var rows = W.filter(function(w) { return t[w.id]; }).map(function(w) {
      var amt = pool * t[w.id] / (tot || 1), s = w.s, st = (s.a + s.b + s.p + s.c) || 100;
      return { w: w, sec: t[w.id], amt: amt, a: amt * s.a / st, b: amt * s.b / st, p: amt * s.p / st, c: amt * s.c / st };
    });
    var mx = Math.max.apply(null, [1].concat(rows.map(function(r) { return r.sec; })));

    return '<span class="eyebrow">SUPERVISION & AUDIT</span>' +
      '<h1>Administration & Répartition Transparente</h1>' +
      '<div class="g">' +
        '<div class="card kpi"><b>' + P.length + '</b><span>Diffusions enregistrées</span></div>' +
        '<div class="card kpi"><b>' + W.length + '</b><span>Œuvres au registre</span></div>' +
        '<div class="card kpi"><b>' + Object.keys(ven).length + '</b><span>Diffuseurs / Auditeurs</span></div>' +
        '<div class="card kpi"><b>' + (tot / 3600).toFixed(2) + ' h</b><span>Temps cumulé</span></div>' +
      '</div>' +
      '<div class="card">' +
        '<label>Cagnotte à répartir (FCFA) — Simulation au prorata réel</label>' +
        '<div style="display:flex;gap:10px;margin-top:6px"><input type="number" id="pool" value="' + pool + '"><button class="btn" data-a="calc">Recalculer</button></div>' +
      '</div>' +
      '<div class="card tw"><table>' +
        '<thead><tr><th>Œuvre</th><th>Temps</th><th>Total</th><th>Créateur</th><th>Coauteur</th><th>Parolier</th><th>Communauté</th></tr></thead>' +
        '<tbody>' + (rows.map(function(r) {
          return '<tr><td><b>' + esc(r.w.title) + '</b><div class="bar"><i style="width:' + (r.sec / mx * 100) + '%"></i></div></td>' +
            '<td>' + r.sec + ' s</td><td><b>' + fmt(r.amt) + '</b></td><td>' + fmt(r.a) + '</td><td>' + fmt(r.b) + '</td><td>' + fmt(r.p) + '</td><td>' + fmt(r.c) + '</td></tr>';
        }).join("") || '<tr><td colspan="7">Aucune diffusion enregistrée. Lancez une lecture dans GAR Play.</td></tr>') + '</tbody>' +
      '</table></div>';
  },

  compte: function() {
    if (U) {
      return '<div class="card"><h2>Mon espace créateur</h2><p>' + esc(U.name || "") + ' · ' + esc(U.email) + ' · Profil : <b>' + esc(U.role) + '</b></p><br>' +
        '<button class="btn s" data-a="out">Se déconnecter</button> <button class="btn" data-v="protect">Déposer une œuvre</button></div>';
    }
    return '<div class="card"><h2>Compte Créateur / Établissement</h2>' +
      '<p class="sub">La consultation et l’écoute sur GAR Play et GAR Culture sont libres. Créez un compte pour déposer vos œuvres, signer vos Smart Splits ou gérer un établissement.</p><br>' +
      '<label>Nom d’artiste / communauté / établissement</label><input id="n">' +
      '<label>Adresse e-mail</label><input id="e" type="email">' +
      '<label>Mot de passe (8 caractères minimum)</label><input id="pw" type="password">' +
      '<label>Profil</label><select id="r"><option value="artiste">Artiste, créateur ou représentant communautaire</option><option value="commerce">Établissement / Diffuseur (bar, radio, média)</option></select><br><br>' +
      '<button class="btn" data-a="up">Créer mon compte</button> <button class="btn s" data-a="in">Me connecter</button>' +
      '<p class="note" id="msg"></p></div>';
  }
};

function toggleTradRule(val) {
  if (val === "tradition_communautaire") {
    $("#sa").value = 0; $("#sbt").value = 0; $("#sp").value = 0; $("#sc").value = 100;
    $("#split-lbl").textContent = "Protection communautaire activée : 100 % réservé au fonds communautaire (aucune appropriation privée).";
  } else {
    $("#sa").value = 40; $("#sbt").value = 30; $("#sp").value = 20; $("#sc").value = 10;
    $("#split-lbl").textContent = "Smart Split (%) — Créateur · Coauteur/Beatmaker · Parolier/Éditeur · Fonds communautaire";
  }
}

function calcRoyalties() {
  var out = $("#royalty-out");
  if (!out) return;
  var gross = +$("#r-gross").value || 0, cur = $("#r-cur").value || "FCFA";
  var pa = +$("#r-a").value || 0, pb = +$("#r-b").value || 0, pp = +$("#r-p").value || 0, pc = +$("#r-c").value || 0;
  var sum = pa + pb + pp + pc;
  if (sum !== 100) {
    out.innerHTML = '<div class="legal-box" style="grid-column:1/-1">⚠️ La somme des pourcentages fait <b>' + sum + ' %</b>. Ajustez les parts pour atteindre <b>100 %</b>.</div>';
    return;
  }
  var fee = gross * 0.15, net = gross - fee;
  out.innerHTML =
    '<div class="calc-box"><span>Net distribuable (après 15% frais)</span><b>' + fmt(net, cur) + '</b><span class="note">Statut : Estimation</span></div>' +
    '<div class="calc-box"><span>Auteur (' + pa + '%)</span><b>' + fmt(net * pa / 100, cur) + '</b></div>' +
    '<div class="calc-box"><span>Compositeur (' + pb + '%)</span><b>' + fmt(net * pb / 100, cur) + '</b></div>' +
    '<div class="calc-box"><span>Producteur (' + pp + '%)</span><b>' + fmt(net * pp / 100, cur) + '</b></div>' +
    '<div class="calc-box"><span>Interprète / Communauté (' + pc + '%)</span><b>' + fmt(net * pc / 100, cur) + '</b></div>';
}

var KB = [
  [/chanteur|prot[ée]g|d[ée]pos|tableau|dessin|sha/, "Pour protéger votre œuvre : ouvrez l’onglet « Protect », créez un compte gratuit, sélectionnez la discipline (musique, peinture, livre, vidéo...) et téléversez votre fichier. GARA calcule immédiatement l’empreinte SHA-256 et génère votre certificat."],
  [/amis|partag|split|collaborat/, "Si vous avez créé une chanson à plusieurs, déclarez les pourcentages de chacun dans « Protect » (ex. : 40 % auteur, 30 % beatmaker, 20 % parolier, 10 % communauté). Chaque revenu sera ventilé selon ces règles."],
  [/tradition|culture|communaut|fang|bwiti|gwoka/, "Dans « GAR Culture », les expressions culturelles traditionnelles sont protégées contre l’appropriation privée : en choisissant « Expression Culturelle Traditionnelle », 100 % des parts sont automatiquement affectées à la communauté d’origine."],
  [/combien|toucher|calcul|argent|revenu/, "Rendez-vous dans « Royalties & Pay » pour simuler vos revenus en FCFA, EUR ou USD. Les sommes affichées en démonstration sont toujours distinguées des paiements réellement validés."],
  [/bugada|officiel|loi/, "GAR · Kotan-Wanga n’est pas affilié au BUGADA et ne remplace pas les organismes nationaux de gestion collective. Il fournit une infrastructure technique transparente de preuve et de suivi."],
  [/plateforme|spotify|youtube|distribu/, "La diffusion au public est immédiate sur « GAR Play ». Pour les plateformes externes (Spotify, Apple Music, Boomplay), GAR prépare les métadonnées pour les partenaires agréés."]
];

function say(t, c) {
  var d = document.createElement("div");
  d.className = "m " + c;
  d.textContent = t;
  var ch = $("#chat");
  if (ch) { ch.appendChild(d); ch.scrollTop = ch.scrollHeight; }
}
function ask(t) {
  if (!t.trim()) return;
  say(t, "u");
  var r = "Je suis GARA, votre guide. Posez-moi une question sur le dépôt d’œuvre, le partage des droits entre collaborateurs, la protection d’une tradition culturelle ou le calcul des royalties.";
  for (var i = 0; i < KB.length; i++) if (KB[i][0].test(t.toLowerCase())) { r = KB[i][1]; break; }
  say(r, "b");
}

function go(v) {
  view = v;
  $("#app").innerHTML = V[v] ? V[v]() : V.home();
  document.querySelectorAll("nav button[data-v]").forEach(function(b) {
    b.className = b.dataset.v === v ? "on" : "";
  });
  $("#acc").textContent = U ? (U.name || "Compte") : "Compte";
  updateCartBadge();
  if (v === "royalties") calcRoyalties();
  if (v === "gara") {
    say("Mbote ! Je suis GARA, l’assistant intelligent de Global Artist Rights. Comment puis-je vous accompagner aujourd’hui ?", "b");
    ["Comment protéger ma musique ?", "Partager les droits entre amis", "Protéger une tradition culturelle", "Combien vais-je toucher ?", "Rôle vis-à-vis du BUGADA"].forEach(function(t) {
      var b = document.createElement("button");
      b.className = "pill"; b.textContent = t; b.dataset.q = t;
      var chips = $("#chips");
      if (chips) chips.appendChild(b);
    });
  }
  history.replaceState(null, "", "#" + v);
  if (v !== "boutique" && v !== "play") window.scrollTo(0, 0);
}

function msg(t, bad) {
  var m = $("#msg");
  if (m) { m.className = "note " + (bad ? "err" : "ok"); m.textContent = t; }
}

document.addEventListener("click", async function(e) {
  var t = e.target.closest("[data-v],[data-a],[data-pf],[data-cr],[data-p],[data-vid],[data-q],[data-add],[data-rem],[data-dl]");
  if (!t) return;
  var d = t.dataset;

  if (d.v) return go(d.v);
  if (d.pf) { playFilter = d.pf; return go("play"); }
  if (d.cr) { cultureRegion = d.cr; return go("culture"); }
  if (d.q) return ask(d.q);

  try {
    if (d.p || d.vid) {
      var w = byId(d.p || d.vid);
      if (w) await AU.start(w, Boolean(d.vid));
      return;
    }
    if (d.add) {
      var id = +d.add;
      if (CART.indexOf(id) === -1) { CART.push(id); lss("gar_cart", CART); }
      return go("boutique");
    }
    if (d.rem) {
      CART = CART.filter(function(x) { return x !== +d.rem; });
      lss("gar_cart", CART);
      return go("boutique");
    }
    if (d.dl) {
      var b = EBOOKS.filter(function(x) { return x.id === +d.dl; })[0];
      alert("Téléchargement de « " + b.title + " » prêt.");
      return;
    }
    if (d.a === "pay-pp" || d.a === "pay-mm") {
      var tot = CART.reduce(function(acc, id) {
        var x = EBOOKS.filter(function(b) { return b.id === id; })[0];
        return acc + (x ? x.price : 0);
      }, 0);
      if (d.a === "pay-pp") {
        window.open("https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=tchibinda.christ@gmail.com&currency_code=EUR&amount=" + tot.toFixed(2) + "&item_name=GAR_TCO_Guides", "_blank");
      } else {
        alert("Paiement Mobile Money (" + fmt(tot * 655.957, "FCFA") + ") initié vers +250 796 144 304 (simulation).");
      }
      UNLOCKED = UNLOCKED.concat(CART.filter(function(x) { return UNLOCKED.indexOf(x) === -1; }));
      lss("gar_unlocked", UNLOCKED);
      CART = []; lss("gar_cart", CART);
      return go("boutique");
    }
    if (d.a === "withdraw") {
      if (WALLET.balance < 500) return alert("Solde insuffisant (seuil démo : 500 FCFA). Lancez quelques écoutes dans GAR Play.");
      alert("Demande de retrait de " + fmt(WALLET.balance, "FCFA") + " enregistrée (simulation).");
      WALLET.history.unshift({ at: new Date().toISOString(), type: "retrait", amount: -WALLET.balance, work: "—" });
      WALLET.balance = 0;
      lss("gar_wallet", WALLET);
      return go("royalties");
    }
    if (d.a === "ask") { ask($("#q").value); $("#q").value = ""; }
    if (d.a === "out") { await DB.signOut(); go("home"); }
    if (d.a === "up" || d.a === "in") {
      var em = $("#e").value.trim(), pw = $("#pw").value;
      if (!em || pw.length < 8) return msg("E-mail et mot de passe (8 caractères minimum) requis.", 1);
      if (d.a === "up") await DB.signUp(em, pw, $("#n").value.trim() || em, $("#r").value);
      else await DB.signIn(em, pw);
      go(U ? "protect" : "compte");
    }
    if (d.a === "dep") {
      var f = $("#f").files[0], ti = $("#t").value.trim(), cstat = $("#cstat").value;
      var s = { a: +$("#sa").value || 0, b: +$("#sbt").value || 0, p: +$("#sp").value || 0, c: +$("#sc").value || 0 };
      if (!ti || !f) return msg("Titre et fichier obligatoires.", 1);
      if (cstat === "tradition_communautaire") { s = { a: 0, b: 0, p: 0, c: 100 }; }
      else if (s.a + s.b + s.p + s.c !== 100) return msg("Les parts doivent totaliser 100 %.", 1);

      msg("Calcul de l’empreinte cryptographique SHA-256…");
      var h = await sha(await f.arrayBuffer());
      var dur = 180;
      try {
        var tmp = new Audio(URL.createObjectURL(f));
        await new Promise(function(res) {
          tmp.onloadedmetadata = function() { if (tmp.duration && isFinite(tmp.duration)) dur = Math.round(tmp.duration); res(); };
          tmp.onerror = res;
        });
      } catch (e) {}

      await DB.addWork({
        id: "l" + Date.now(), title: ti, artist: U.name, discipline: $("#disc").value,
        region: $("#reg").value.trim(), community: $("#comm").value.trim(), culturalStatus: cstat,
        license: $("#lic").value, s: s, dur: dur,
        cert: "GAR-" + h.slice(0, 10).toUpperCase(), sha: h, owner: U.id, cover: FALLBACK_IMG
      }, f);
      go("protect");
    }
    if (d.a === "calc") { window.POOL = +$("#pool").value || 0; go("admin"); }
  } catch (x) {
    msg(x.message || "Erreur.", 1);
  }
});

document.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && e.target.id === "q") { ask(e.target.value); e.target.value = ""; }
});

(async function() {
  try { await DB.session(); await DB.load(); } catch (e) {}
  var h = location.hash.slice(1);
  go(V[h] ? h : "home");
})();
