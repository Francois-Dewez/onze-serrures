{
// Données personnelles (dates, missions, erreurs) : jamais dans ce fichier. Elles arrivent par perso.js ou par le code du carnet.
let EXAM = null, PLAN = {}, MOI = new Set();
const VID = { aes: ["AES en 4 étapes", "aes"], modes: ["CFB, OFB et GCM", "modes"], hash: ["Hachage et extension de longueur", "hash"], hmac: ["HMAC, mots de passe et SHA-3", "hmac"], dh: ["Diffie-Hellman et SIGMA", "dh"], rsa: ["RSA et certificats", "rsa"], tls: ["La poignée de main TLS", "tls"], "3ds": ["3-D Secure et signature duale", "3ds"], ecc: ["Courbes elliptiques", "ecc"], bb84: ["BB84 et la neige fraîche", "bb84"] };
const COUL = ["#5a4acd", "#0f7a65", "#b3361a", "#8a5c00", "#a02d6b", "#1f5fa8", "#2c7a3f", "#7a3fb0", "#96431c", "#0d6f86", "#5b4a8a"];

// ---------- outils ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (s) => { const [a, m, j] = s.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const auj = () => num(jour());
const hsh = (s) => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
DATA.forEach((t, i) => { t.c = COUL[i]; t.q.forEach((q) => { q.th = t; q.k = t.id + "-" + hsh(q.t + q.q); }); });
const TH = Object.fromEntries(DATA.map((t) => [t.id, t])), TOUT = DATA.flatMap((t) => t.q), CLE = Object.fromEntries(TOUT.map((q) => [q.k, q]));

// ---------- sauvegarde ----------
const NOM = "onze-serrures-1", neuf = () => ({ v: 1, b: {}, enq: {}, vu: ["bases"], j: {}, ex: [], rec: 0 });
let S = neuf();
const bon = (x) => x && x.v === 1 && x.b && typeof x.b === "object" && Array.isArray(x.vu) ? { ...neuf(), ...x, vu: x.vu.filter((i) => TH[i]) } : null;
try { S = bon(JSON.parse(localStorage.getItem(NOM))) || S; } catch (e) { /* pas de mémoire : on joue quand même */ }
if (self.PERSO) { if (!S.perso && Object.keys(S.b).length + Object.keys(S.enq).length === 0) S.vu = self.PERSO.vu; S.perso = self.PERSO; }
const perso = () => { const p = S.perso && typeof S.perso === "object" ? S.perso : {}; EXAM = /^\d{4}-\d\d-\d\d$/.test(p.exam) ? p.exam : null; PLAN = p.plan && typeof p.plan === "object" ? p.plan : {}; MOI = new Set(Array.isArray(p.moi) ? p.moi : []); };
perso();
const sauve = () => { try { localStorage.setItem(NOM, JSON.stringify(S)); } catch (e) { /* idem */ } };
// Boîtes de Leitner : plus on réussit, plus on attend, mais tout revient avant l'examen.
const ATT = [0, 1, 2, 4, 7, 12];
function note(q, ok) {
 const b = S.b[q.k] || { n: 0, e: 0, d: 0 }, reste = EXAM ? num(EXAM) - 1 - auj() : 99;
 b.n = ok ? Math.min(5, b.n + 1) : 0; if (!ok) b.e++;
 b.d = auj() + (reste > 0 ? Math.min(ATT[b.n], Math.max(1, reste)) : Math.min(ATT[b.n], 3)); if (!ok) b.d = auj();
 S.b[q.k] = b; S.j[jour()] = (S.j[jour()] || 0) + 1; sauve();
}
const maitre = (t) => t.q.filter((q) => (S.b[q.k] || {}).n >= 1).length / t.q.length;
const crans = (t) => { const m = maitre(t); return (m >= .3) + (m >= .6) + (m >= .85 && !!S.enq[t.id]); };
const faibles = () => TOUT.filter((q) => { const b = S.b[q.k]; return b && b.e && b.n < 2; }).sort((a, b) => S.b[b.k].e - S.b[a.k].e);
const du = (q) => { const b = S.b[q.k]; return !b ? 1 : b.d <= auj() ? 2 + b.e : 0; };
const serie = () => { let n = 0, d = new Date(); if (!S.j[jour(d)]) d.setDate(d.getDate() - 1); while (S.j[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
const choisir = (l, n) => mel(l).map((q) => [du(q) + Math.random() * 1.5 + (MOI.has(q.k) && !S.b[q.k] ? 1 : 0), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);

// ---------- affichage ----------
const app = $("#app"); let stop = null;
const IC = { accueil: '<path d="M4 21V6l8-3 8 3v15M9 21v-5h6v5M8 9h2M14 9h2M8 12.500h2M14 12.500h2"/>', defi: '<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>', labo: '<path d="M9 3h6M10 3v6L4.500 19a1.500 1.500 0 0 0 1.300 2h12.400a1.500 1.500 0 0 0 1.300-2L14 9V3M7 15h10"/>', examen: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>', carnet: '<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>' };
const NAV = [["accueil", "Immeuble"], ["defi", "Défi"], ["labo", "Labos"], ["examen", "Examen"], ["carnet", "Carnet"]];
function aff(h, on, c) { if (stop) { stop(); stop = null; } app.innerHTML = h; app.style.setProperty("--c", c || "#5a4acd"); $("#nav").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" ${on === i ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</a>`).join(""); scrollTo(0, 0); }
const VOL = `<svg class="thief" viewBox="0 0 130 170" role="img" aria-label="Un cambrioleur avec son sac"><ellipse cx="66" cy="164" rx="52" ry="6" fill="#0005"/><path d="M84 78c34-8 44 24 38 44-5 17-38 18-44 2z" fill="#8a5c00"/><path d="M84 78c34-8 44 24 38 44-1 5-5 9-10 11 4-24-4-44-28-55z" fill="#6b4700"/><path d="M34 74h48l6 58H30z" fill="#fff"/><path d="M33 84h50l1 10H32zM31 104h54l1 10H30zM30 124h57l1 8H30z" fill="#1d1838"/><path d="M32 132h54v26H64v-14h-8v14H32z" fill="#332a5c"/><path d="M28 158h30v7H26zM62 158h30v7H60z" fill="#1d1838"/><path d="M80 80c10 2 14 8 14 16l-10 2z" fill="#fff"/><circle cx="58" cy="50" r="27" fill="#f0b48a"/><path d="M58 23a27 27 0 0 1 20 45c4-16 0-34-20-45z" fill="#d9946a"/><path d="M30 44c0-34 56-34 56 0z" fill="#1d1838"/><path d="M30 46h56v15c-9 6-19 3-24-3h-8c-5 6-15 9-24 3z" fill="#1d1838"/><ellipse cx="45" cy="54" rx="7" ry="5" fill="#fff"/><ellipse cx="71" cy="54" rx="7" ry="5" fill="#fff"/><circle cx="47" cy="54" r="3"/><circle cx="73" cy="54" r="3"/><path d="M50 69q8 6 16 0" fill="none" stroke="#1d1838" stroke-width="3" stroke-linecap="round"/></svg>`;

function accueil() {
 const j = EXAM ? num(EXAM) - auj() : null, p = PLAN[jour()], fi = faibles().length, ouv = DATA.filter((t) => crans(t) === 3).length;
 const avenir = Object.keys(PLAN).find((d) => d > jour());
 const dit = (d) => new Date(d + "T12:00").toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" });
 const lien = p && p[2] ? p[2].filter((i) => TH[i]).map((i) => `<a class="btn pri" href="#porte-${i}">${TH[i].nom}</a>`).join("") : p && p[3] ? `<a class="btn pri" href="#${esc(p[3])}">${{ examen: "Examen blanc", defi: "Défi rapide", carnet: "Ouvrir le carnet" }[p[3]] || "Continuer"}</a>` : `<a class="btn pri" href="#defi">Défi de 3 minutes</a>`;
 aff(`<div class="sky"><div class="w"><svg class="moon" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="#ffd84d"/><circle cx="32" cy="34" r="6" fill="#f0c22e"/><circle cx="52" cy="50" r="8" fill="#f0c22e"/><circle cx="50" cy="26" r="4" fill="#f0c22e"/></svg>
 <h1>Onze serrures</h1><p>${j === null ? "" : j > 1 ? `Examen dans ${j} jours.` : j === 1 ? "Examen demain." : j === 0 ? "L’examen, c’est aujourd’hui." : "Écrit passé."} ${ouv ? `${ouv} porte${ouv > 1 ? "s" : ""} ouverte${ouv > 1 ? "s" : ""} sur 11.` : "Onze portes à ouvrir."}</p>
 <div class="jour"><h2>${p ? esc(p[0]) : "Garder la main"}</h2><p>${p ? esc(p[1]) : (EXAM ? "Pas de cyber prévu dans ton planning. " : "") + "Un petit défi suffit pour ne rien oublier."}${!p && avenir && j > 0 ? ` Prochaine séance : ${dit(avenir)}.` : ""}</p><div class="row" style="margin:0">${lien}</div></div>
 <div class="roof"></div><div class="house">${DATA.map((t) => { const n = crans(t); return `<button class="door ${n === 3 ? "open" : ""} ${S.vu.includes(t.id) ? "" : "neuf"}" style="--d:${t.c}" data-go="porte-${t.id}" aria-label="${esc(t.nom)}, chapitre ${t.ch}, ${n} verrou${n > 1 ? "s" : ""} ouvert${n > 1 ? "s" : ""} sur 3"><b>${t.ch}</b><span lang="fr">${t.nom}</span><i></i><em>${[1, 2, 3].map((x) => `<u class="${x <= n ? "on" : ""}"></u>`).join("")}</em></button>`; }).join("")}${VOL}</div></div><div class="street"></div></div>
 <div class="w"><div class="stats"><div><b>${serie()}</b>jour${serie() > 1 ? "s" : ""} d’affilée</div><div><b>${S.j[jour()] || 0}</b>réponses aujourd’hui</div><div><b>${S.rec}</b>record en défi</div></div>
 ${fi ? `<a class="btn full" href="#carnet">${fi} point${fi > 1 ? "s" : ""} faible${fi > 1 ? "s" : ""} à retravailler</a>` : ""}
 <p style="color:var(--mut);margin-top:16px">Trois verrous par porte : 30 %, puis 60 % des questions réussies, puis 85 % avec l’enquête résolue. Les chapitres 6 et 9 (architectures, mails) n’ont pas encore de porte.</p></div>`, "accueil");
}
const vid = (n) => { const v = VID[n]; return v ? `<h2>${v[0]}</h2><video controls playsinline preload="none" poster="videos/${v[1]}.jpg" src="videos/${v[1]}.mp4"></video>` : ""; };
function porte(t) {
 const n = Math.round(maitre(t) * 100);
 aff(`<div class="top"><div class="w"><a href="#accueil">← Immeuble</a><h1>${t.nom}</h1><p>${t.idee}</p></div></div><div class="img"><div class="w"><h2>${t.image[0]}</h2><p>${t.image[1]}</p></div></div>
 <div class="w"><div class="acts"><a class="btn pri" href="#enquete-${t.id}">${S.enq[t.id] ? "Rejouer l’enquête" : "Enquête"}</a><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a>${t.lab ? `<a class="btn" href="#labo-${t.lab}">Labo</a>` : ""}<a class="btn" href="#cartes-${t.id}">Cartes</a></div>
 <div class="bar" role="img" aria-label="${n} % réussi"><i style="width:${n}%"></i></div><p style="color:var(--mut)">${n} % des questions réussies${S.enq[t.id] ? ` · enquête : ${S.enq[t.id]} sur ${t.enq.et.length} du premier coup` : ""}</p>
 ${t.video ? vid(t.video) : ""}${t.video2 ? vid(t.video2) : ""}<h2>L’essentiel</h2><ul class="pts">${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><div class="piege"><h3>Le piège</h3><p>${esc(t.piege)}</p></div>
 <label class="tog"><input type="checkbox" id="vu" ${S.vu.includes(t.id) ? "checked" : ""}>J’ai vu ce chapitre (il entre dans les défis)</label></div>`, "accueil", t.c);
 $("#vu").onchange = (e) => { S.vu = S.vu.filter((i) => i !== t.id); if (e.target.checked) S.vu.push(t.id); sauve(); };
}

// ---------- une question, tous formats ----------
function poser(z, q, fini) {
 const exp = (ok, t) => { note(q, ok); const d = document.createElement("div"); d.innerHTML = `<div class="exp ${ok ? "o" : "n"}" role="status"><b>${ok ? mel(["Clic, ça s’ouvre !", "Exact !", "Bien vu !"])[0] : "La serrure résiste"}</b><p>${esc(t)}</p></div><button class="pri full" data-s>Continuer</button>`; z.append(d); const b = $("[data-s]", d); b.onclick = () => fini(ok); b.focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest" }); };
 z.innerHTML = `${MOI.has(q.k) ? '<span class="tag">Tu avais trébuché là-dessus</span>' : ""}<p class="q">${esc(q.q)}</p><div class="z"></div>`; const r = $(".z", z);
 if (q.t === "qcm") {
  r.className = "opts"; r.innerHTML = mel(q.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}">${esc(x)}</button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); const ok = b.dataset.i === "0"; if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "ordre") {
  const o = mel(q.o.map((_, i) => i)), p = []; let clos = false;
  const d = () => { r.innerHTML = `<div class="opts">${q.o.map((_, i) => `<button class="slot ${i < p.length ? "f" : ""}" data-r="${i}" ${i < p.length && !clos ? "" : "disabled"}><b>${i + 1}</b>${i < p.length ? esc(q.o[p[i]]) : "touche une étape"}</button>`).join("")}</div><p style="margin:14px 0 8px;font-weight:800">${clos ? "" : p.length < o.length ? "Étapes à placer" : "Vérifie ton ordre"}</p><div class="opts">${o.filter((i) => !p.includes(i)).map((i) => `<button data-p="${i}">${esc(q.o[i])}</button>`).join("")}${p.length === o.length && !clos ? '<button class="pri" data-v style="justify-content:center">Vérifier</button>' : ""}</div>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if (b.dataset.p) p.push(+b.dataset.p); else if (b.dataset.r) p.splice(+b.dataset.r, 1); else { clos = true; d(); const ok = p.every((x, i) => x === i); $$(".slot", r).forEach((s, i) => s.classList.add(p[i] === i ? "good" : "bad")); exp(ok, (ok ? "" : "Bon ordre : " + q.o.join(" → ") + ". ") + q.e); return; } d(); }; d();
 } else if (q.t === "relie") {
  let a = null, f = 0, n = 0; const G = mel(q.p.map((x, i) => i)), D = mel(G);
  r.innerHTML = `<p style="color:var(--mut)">Touche une case à gauche, puis sa partenaire à droite.</p><div class="duo"><div>${G.map((i) => `<button data-g="${i}">${esc(q.p[i][0])}</button>`).join("")}</div><div>${D.map((i) => `<button data-d="${i}">${esc(q.p[i][1])}</button>`).join("")}</div></div>`;
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.g) { $$(".sel", r).forEach((x) => x.classList.remove("sel")); a = b; b.classList.add("sel"); return; } if (!a) return; if (a.dataset.g === b.dataset.d) { [a, b].forEach((x) => { x.className = "good"; x.disabled = true; }); n++; a = null; if (n === q.p.length) exp(f === 0, (f ? `${f} mauvais essai${f > 1 ? "s" : ""}. ` : "") + q.e); } else { f++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600); } };
 } else if (q.t === "tri") {
  const l = mel(q.i); let i = 0; const f = [];
  const d = () => { r.innerHTML = `<div class="big">${esc(l[i][0])}</div><div class="row">${q.c.map((c, k) => `<button data-k="${k}" style="border:2px solid var(--line)">${esc(c)}</button>`).join("")}</div><p style="color:var(--mut)">${i + 1} sur ${l.length}</p>`; };
  r.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || i >= l.length) return; f.push(+b.dataset.k === l[i][1]); i++; if (i < l.length) return d(); r.innerHTML = `<div class="opts">${l.map((x, k) => `<div class="slot f ${f[k] ? "good" : "bad"}">${esc(x[0])} : ${esc(q.c[x[1]])}</div>`).join("")}</div>`; exp(f.every(Boolean), q.e); }; d();
 } else if (q.t === "carte") {
  r.innerHTML = `<button class="flip">Dis la réponse à voix haute, puis touche la carte</button>`;
  $(".flip", r).onclick = () => { r.innerHTML = `<div class="flip r">${esc(q.r)}</div><div class="row"><button data-n>À revoir</button><button class="pri" data-o>Je savais</button></div>`; $("[data-n]", r).onclick = () => { note(q, false); fini(false); }; $("[data-o]", r).onclick = () => { note(q, true); fini(true); }; };
 } else {
  r.innerHTML = `<textarea id="rep" aria-label="Ta réponse" placeholder="Explique avec tes mots, comme à l’examen"></textarea><div class="row"><button class="pri" data-c>Comparer</button></div>`;
  $("[data-c]", r).onclick = () => corriger(r, q, $("#rep", r).value, (x) => { const ok = x >= .6; note(q, ok); fini(ok); });
 }
}
function corriger(r, q, txt, fini) {
 r.innerHTML = `<div class="exp"><b>Ta réponse</b><p>${txt.trim() ? esc(txt) : "Rien d’écrit : c’est noté, on la reverra."}</p></div><div class="exp o"><b>Une bonne réponse</b><p>${esc(q.m)}</p></div><h3 style="margin-top:20px">Coche ce que tu avais dit</h3>${q.idees.map((k, i) => `<label class="k"><input type="checkbox" id="k${i}">${esc(k)}</label>`).join("")}<div class="row"><button class="pri" data-f>Valider</button></div>`;
 $("[data-f]", r).onclick = () => fini($$("input:checked", r).length / q.idees.length);
}

// ---------- séries de questions ----------
function serieQ(liste, titre, retour, on, c, sec) {
 let i = 0, pts = 0, suite = 0; const rate = []; let fin = sec ? Date.now() + sec * 1000 : 0;
 aff(`<div class="w"><div class="meta"><span id="ti">${esc(titre)}</span><span id="ho"></span></div><div class="bar"><i id="ba" style="width:0"></i></div><div id="zq"></div></div>`, on, c);
 const bilan = () => {
  if (stop) { stop(); stop = null; } const rec = sec && pts > S.rec; if (rec) { S.rec = pts; sauve(); }
  aff(`<div class="w"><p class="score">${sec ? pts : `${i - rate.length}/${i}`}</p><h2 style="margin-top:0">${sec ? (rec ? "Nouveau record !" : "points") : rate.length ? "Encore quelques serrures" : "Sans faute !"}</h2>${rate.length ? `<h3>À revoir</h3><div class="list" style="margin-top:12px">${rate.map((q) => `<div><b>${esc(q.q)}</b>${esc(q.t === "carte" ? q.r : q.t === "expl" ? q.m : q.t === "qcm" ? q.o[0] + ". " + q.e : q.t === "ordre" ? q.o.join(" → ") : q.t === "relie" ? q.p.map((x) => x.join(" : ")).join(" · ") : q.i.map((x) => x[0] + " : " + q.c[x[1]]).join(" · "))}</div>`).join("")}</div>` : ""}<div class="row">${rate.length ? '<button class="pri" id="enc">Refaire celles-là</button>' : ""}<a class="btn" href="#${retour}" id="ret">Terminer</a></div></div>`, on, c);
  if (rate.length) $("#enc").onclick = () => serieQ(mel(rate), "On reprend", retour, on, c);
  $("#ret").onclick = (e) => { if (location.hash === "#" + retour) { e.preventDefault(); route(); } };
 };
 const suiv = () => { if (i >= liste.length || (sec && Date.now() > fin)) return bilan(); const q = liste[i]; $("#ti").textContent = titre + (q.th ? " · " + q.th.nom : ""); if (!sec) { $("#ho").textContent = `${i + 1} sur ${liste.length}`; $("#ba").style.width = 100 * i / liste.length + "%"; }
  poser($("#zq"), q, (ok) => { i++; if (ok) { suite++; pts += 10 + Math.min(suite - 1, 5) * 2; } else { suite = 0; rate.push(q); } scrollTo(0, 0); suiv(); }); };
 if (sec) { const h = setInterval(() => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $("#ho").textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")} · ${pts} pts`; $("#ba").style.width = 100 * r / sec + "%"; }, 250); stop = () => clearInterval(h); }
 suiv();
}
const vus = () => TOUT.filter((q) => S.vu.includes(q.th.id));
function defi() {
 let ch = new Set(S.vu), mn = 3;
 aff(`<div class="top"><div class="w"><h1>Défi rapide</h1><p>Le plus de serrures possible avant la fin du temps. Chaque bonne réponse d’affilée rapporte plus.</p></div></div><div class="w"><h2>Combien de temps ?</h2><div class="chips" id="mn">${[2, 3, 5].map((n) => `<button data-n="${n}" aria-pressed="${n === 3}">${n} minutes</button>`).join("")}</div><h2>Quels chapitres ?</h2><div class="chips" id="ch">${DATA.map((t) => `<button data-t="${t.id}" aria-pressed="${ch.has(t.id)}">${t.nom}</button>`).join("")}</div><button class="pri full" id="go" style="margin-top:12px">C’est parti</button><p style="color:var(--mut);margin-top:14px">Les questions ratées reviennent plus souvent. La question en cours peut toujours être terminée. Record : ${S.rec} points.</p></div>`, "defi");
 $("#mn").onclick = (e) => { const b = e.target.closest("button"); if (b) { mn = +b.dataset.n; $$("#mn button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } };
 $("#ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; ch.has(b.dataset.t) ? ch.delete(b.dataset.t) : ch.add(b.dataset.t); b.setAttribute("aria-pressed", ch.has(b.dataset.t)); $("#go").disabled = !ch.size; };
 $("#go").onclick = () => serieQ(choisir(TOUT.filter((q) => ch.has(q.th.id) && q.t !== "expl"), 80), "Défi", "defi", "defi", null, mn * 60);
}
function enquete(t) {
 const E = t.enq; let i = 0, un = 0;
 const vue = () => {
  const s = E.et[i]; let premier = true;
  aff(`<div class="case"><div class="w"><h1 style="font-size:30px">${esc(E.titre)}</h1><p>${i ? "" : `<b>Ton rôle : ${esc(E.role.toLowerCase())}.</b> ` + esc(E.intro)}</p></div></div><div class="w"><div class="meta"><span>Étape ${i + 1} sur ${E.et.length}</span><a href="#porte-${t.id}" style="color:inherit">Quitter</a></div><p style="font-size:19px;margin-top:10px">${esc(s.s)}</p><p class="q">${esc(s.q)}</p><div class="opts">${mel(s.o.map((x, k) => [x, k])).map(([x, k]) => `<button data-k="${k}">${esc(x[0])}</button>`).join("")}</div><div id="co" aria-live="polite"></div></div>`, "accueil", t.c);
  $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const o = s.o[+b.dataset.k]; b.classList.add(o[1] ? "ok" : "no"); b.disabled = true;
   if (o[1]) { un += premier; $$(".opts button").forEach((x) => (x.disabled = true)); }
   premier = false; $("#co").innerHTML = `<div class="exp ${o[1] ? "o" : "n"}"><b>${o[1] ? "Ça marche" : "Impasse"}</b><p>${esc(o[2])}${o[1] ? "" : " Essaie autre chose."}</p></div>${o[1] ? `<button class="pri full" id="su">${i < E.et.length - 1 ? "Continuer" : "Conclure"}</button>` : ""}`; const n = $("#su"); if (n) { n.onclick = () => { i++; i < E.et.length ? vue() : fin(); }; n.focus({ preventScroll: true }); } $("#co").scrollIntoView({ block: "nearest" }); };
 };
 const fin = () => { if (!S.vu.includes(t.id)) S.vu.push(t.id); S.j[jour()] = (S.j[jour()] || 0) + 1; S.enq[t.id] = Math.max(S.enq[t.id] || 0, un, 1); sauve();
  aff(`<div class="case"><div class="w"><h1>Affaire classée</h1><p>${esc(E.fin)}</p></div></div><div class="w"><p class="score">${un}/${E.et.length}</p><h2 style="margin-top:0">du premier coup</h2><div class="row"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#porte-${t.id}">Retour à la porte</a></div></div>`, "accueil", t.c); };
 vue();
}
function labo(n) {
 if (!LABS[n]) return aff(`<div class="top"><div class="w"><h1>Les labos</h1><p>Rien à réciter : tu touches, ça bouge, tu comprends.</p></div></div><div class="w list" style="padding-top:18px">${Object.entries(LABS).map(([k, l]) => `<a href="#labo-${k}"><b>${l.nom}</b>${TH[l.theme].nom}</a>`).join("")}</div>`, "labo");
 const l = LABS[n], t = TH[l.theme]; aff(`<div class="top"><div class="w"><a href="#labo">← Labos</a><h1>${l.nom}</h1><p>${l.txt}</p></div></div><div class="w"><div class="lab"></div><a class="btn full" href="#porte-${t.id}">Voir le chapitre : ${t.nom}</a></div>`, "labo", t.c); l.monter($(".lab"));
}
function examen() {
 aff(`<div class="top"><div class="w"><h1>Examen blanc</h1><p>Six questions ouvertes, comme à l’écrit. Tu écris, puis tu te corriges avec un modèle.</p></div></div><div class="w"><h2>Sur quoi ?</h2><div class="row"><button class="pri" id="e1">Chapitres déjà vus</button><button id="e2">Toute la matière</button></div><p style="color:var(--mut)">Compte environ 5 minutes par question. Ce sont des questions que j’ai imaginées à partir de synthèses du cours, pas de vraies questions du prof.</p>${S.ex.length ? `<h2>Tes résultats</h2><div class="list">${S.ex.slice(-8).reverse().map((x) => `<div><b>${esc(x[1])}/20</b>${esc(new Date(x[0] + "T12:00").toLocaleDateString("fr-BE", { day: "numeric", month: "long" }))}</div>`).join("")}</div>` : ""}</div>`, "examen");
 const go = (l) => {
  const q = []; choisir(l.filter((x) => x.t === "expl"), 99).forEach((x) => { if (q.length < 6 && !q.some((y) => y.th === x.th)) q.push(x); }); choisir(l.filter((x) => x.t === "expl" && !q.includes(x)), 6 - q.length).forEach((x) => q.push(x));
  const rep = q.map(() => ""), deb = Date.now(); let i = 0;
  const ecr = () => { aff(`<div class="w"><div class="meta"><span>Question ${i + 1} sur ${q.length} · ${q[i].th.nom}</span><span id="ho"></span></div><div class="bar"><i style="width:${100 * i / q.length}%"></i></div><p class="q">${esc(q[i].q)}</p><textarea id="rep" style="min-height:240px" aria-label="Ta réponse"></textarea><div class="row">${i ? '<button id="av">Précédente</button>' : ""}<button class="pri" id="ap">${i < q.length - 1 ? "Suivante" : "Rendre ma copie"}</button></div></div>`, "examen"); const a = $("#rep"); a.value = rep[i]; a.oninput = () => (rep[i] = a.value); const ti = () => { const s = Math.floor((Date.now() - deb) / 1000); $("#ho").textContent = `${Math.floor(s / 60)} min`; }; ti(); const h = setInterval(ti, 5000); stop = () => clearInterval(h); if (i) $("#av").onclick = () => { i--; ecr(); }; $("#ap").onclick = () => { i++; i < q.length ? ecr() : cor(0, 0); }; };
  const cor = (n, tot) => { if (n === q.length) { const s = Math.round(tot / q.length * 20); S.ex.push([jour(), s]); sauve(); return aff(`<div class="w"><p class="score">${s}/20</p><h2 style="margin-top:0">${s >= 16 ? "Tu es prêt" : s >= 12 ? "Solide, encore un tour de clé" : "On sait maintenant quoi retravailler"}</h2><p>C’est ta propre correction : elle vaut ce que valent tes coches.</p><div class="row"><a class="btn pri" href="#carnet">Voir mes points faibles</a><a class="btn" href="#accueil">Immeuble</a></div></div>`, "examen"); }
   aff(`<div class="w"><div class="meta"><span>Correction ${n + 1} sur ${q.length}</span></div><p class="q">${esc(q[n].q)}</p><div id="co"></div></div>`, "examen"); corriger($("#co"), q[n], rep[n], (x) => { note(q[n], x >= .6); cor(n + 1, tot + x); }); };
  ecr();
 };
 $("#e1").onclick = () => go(vus().length ? vus() : TOUT); $("#e2").onclick = () => go(TOUT);
}
function carnet() {
 const f = faibles();
 aff(`<div class="top"><div class="w"><h1>Ton carnet</h1><p>Ce qui coince encore, et les pièges à relire avant d’entrer dans la salle.</p></div></div><div class="w"><h2>Points faibles</h2>${f.length ? `<button class="pri full" id="tr">Retravailler ${Math.min(f.length, 15)} question${f.length > 1 ? "s" : ""}</button><div class="list" style="margin-top:12px">${f.slice(0, 15).map((q) => `<div><b>${esc(q.q)}</b>${q.th.nom} · ratée ${S.b[q.k].e} fois</div>`).join("")}</div>` : `<p>Rien pour l’instant. Les questions ratées arriveront ici.</p>${MOI.size ? '<button class="pri full" id="tr">M’entraîner sur mes premières erreurs</button>' : ""}`}
 <h2>Les 11 pièges</h2><div class="list">${DATA.map((t) => `<a href="#porte-${t.id}"><b>${t.nom}</b>${esc(t.piege)}</a>`).join("")}</div>
 <h2>Ma progression</h2><p>Elle reste dans ce navigateur. Pour la passer sur un autre appareil, copie ce code et colle-le là-bas.</p><textarea id="code" style="min-height:90px" aria-label="Code de progression"></textarea><div class="row"><button id="cp">Copier</button><button id="im">Charger le code collé</button></div><p id="ms" aria-live="polite" style="font-weight:800"></p><button id="rz">Tout effacer</button></div>`, "carnet");
 if ($("#tr")) $("#tr").onclick = () => serieQ(f.length ? f.slice(0, 15) : mel(TOUT.filter((q) => MOI.has(q.k))), "Points faibles", "carnet", "carnet");
 const c = $("#code"), m = $("#ms"); c.value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
 $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(c.value); m.textContent = "Code copié."; } catch (e) { c.select(); m.textContent = "Sélectionné : copie-le à la main."; } };
 $("#im").onclick = () => { let x = null; try { x = bon(JSON.parse(decodeURIComponent(escape(atob(c.value.trim()))))); } catch (e) { x = null; } if (!x) return (m.textContent = "Ce code n’est pas valide. Ta progression n’a pas bougé."); S = x; perso(); sauve(); carnet(); $("#ms").textContent = "Progression chargée."; };
 let sur = false; $("#rz").onclick = (e) => { if (!sur) { sur = true; e.target.textContent = "Toucher encore pour tout effacer"; return; } S = { ...neuf(), perso: S.perso }; sauve(); carnet(); };
}
function route() {
 const h = decodeURIComponent(location.hash.slice(1)) || "accueil", k = h.indexOf("-"), a = k < 0 ? h : h.slice(0, k), b = k < 0 ? "" : h.slice(k + 1), t = TH[b];
 if (a === "porte" && t) return porte(t); if (a === "enquete" && t) return enquete(t);
 if (a === "entrainement" && t) return serieQ(choisir(t.q, 10), "Entraînement", "porte-" + t.id, "accueil", t.c);
 if (a === "cartes" && t) return serieQ(mel(t.q.filter((q) => q.t === "carte")), "Cartes", "porte-" + t.id, "accueil", t.c);
 if (a === "defi") return defi(); if (a === "labo") return labo(b); if (a === "examen") return examen(); if (a === "carnet") return carnet(); accueil();
}
app.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) location.hash = b.dataset.go; });
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
