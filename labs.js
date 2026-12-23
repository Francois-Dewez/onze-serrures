// Petits labos à manipuler. Chaque labo : nom, theme, consigne, monter(element).
const LABS = {};
const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const rnd = (n) => Math.floor(Math.random() * n);

LABS.diffusion = { nom: "La rumeur dans AES", theme: "aes", txt: "Touche un octet pour le modifier, puis avance tour par tour. Désactive ShiftRows ou MixColumns pour voir ce qui coince.",
 monter(r) {
  let hit = new Set([5]), tour = 0;
  r.innerHTML = `<div class="g4"></div><p class="out" aria-live="polite"></p><label class="tog"><input type="checkbox" id="l-sh" checked>ShiftRows (déplace)</label><label class="tog"><input type="checkbox" id="l-mx" checked>MixColumns (mélange)</label><div class="row"><button class="pri" id="l-t">Tour suivant</button><button id="l-z">Recommencer</button></div>`;
  const g = r.querySelector(".g4"), out = r.querySelector(".out"), sh = r.querySelector("#l-sh"), mx = r.querySelector("#l-mx");
  const dess = () => {
   g.innerHTML = [...Array(16)].map((_, i) => `<button data-i="${i}" class="${hit.has(i) ? "hit" : ""}" aria-label="Octet ${i + 1}${hit.has(i) ? ", touché" : ""}">${hit.has(i) ? "!" : ""}</button>`).join("");
   out.textContent = tour ? `Tour ${tour} : ${hit.size} octet${hit.size > 1 ? "s" : ""} touché${hit.size > 1 ? "s" : ""} sur 16.` + (hit.size === 16 ? " Tout le bloc est au courant !" : tour > 1 && !sh.checked ? " Coincé dans sa colonne." : tour > 1 && !mx.checked ? " Il bouge, mais ne contamine personne." : "") : "Un octet modifié. Avance d’un tour.";
  };
  g.onclick = (e) => { const b = e.target.closest("button"); if (b) { hit = new Set([+b.dataset.i]); tour = 0; dess(); } };
  r.querySelector("#l-t").onclick = () => {
   if (sh.checked) hit = new Set([...hit].map((i) => { const l = i >> 2; return l * 4 + ((i % 4) - l + 4) % 4; }));
   if (mx.checked) { const n = new Set(); hit.forEach((i) => { for (let l = 0; l < 4; l++) n.add(l * 4 + (i % 4)); }); hit = n; }
   tour++; dess();
  };
  const zero = () => { hit = new Set([5]); tour = 0; dess(); };
  r.querySelector("#l-z").onclick = zero; sh.onchange = mx.onchange = zero; dess();
 } };

LABS.erreurs = { nom: "CFB contre OFB", theme: "modes", txt: "Choisis une panne, puis touche un octet du chiffré. Compare ce que Bob arrive à lire. (Registre de 8 octets, comme avec DES.)",
 monter(r) {
  const M = "RENDEZVOUSAMIDIAPARIS"; let mode = "abime", k = 3;
  r.innerHTML = `<div class="chips"><button data-m="abime" aria-pressed="true">Abîmer un octet</button><button data-m="perdu" aria-pressed="false">Perdre un octet</button></div><b>Chiffré reçu</b><div class="cells" id="c0"></div><b>Lu avec CFB</b><div class="cells" id="c1"></div><b>Lu avec OFB</b><div class="cells" id="c2"></div><p class="out" aria-live="polite"></p>`;
  const dess = () => {
   r.querySelector("#c0").innerHTML = [...M].map((_, i) => `<button data-i="${i}" class="${i === k ? "bad" : ""}" aria-label="Octet chiffré ${i + 1}">${i === k ? (mode === "perdu" ? "–" : "!") : "•"}</button>`).join("");
   const lu = (faux) => [...M].map((c, i) => i === k && mode === "perdu" ? `<span>–</span>` : `<span class="${faux(i) ? "bad" : "good"}">${faux(i) ? "?" : c}</span>`).join("");
   r.querySelector("#c1").innerHTML = lu((i) => i >= k && i <= k + 8);
   r.querySelector("#c2").innerHTML = lu((i) => mode === "perdu" ? i > k : i === k);
   r.querySelector(".out").textContent = mode === "abime" ? "Octet abîmé : OFB ne perd que lui. CFB perd aussi les 8 suivants." : "Octet perdu : CFB se resynchronise après 8 octets. OFB reste décalé.";
  };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.m) { mode = b.dataset.m; r.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b)); } else k = +b.dataset.i; dess(); };
  dess();
 } };

function sha256(txt) { // renvoie 256 bits
 const p = [], K = [], H = []; for (let n = 2; p.length < 64; n++) if (p.every((q) => n % q)) p.push(n);
 const fr = (x) => ((x - Math.floor(x)) * 4294967296) >>> 0; p.forEach((q, i) => { K[i] = fr(Math.cbrt(q)); if (i < 8) H[i] = fr(Math.sqrt(q)); });
 const b = [...new TextEncoder().encode(txt)], L = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(L / 2 ** (8 * i)) & 255);
 const R = (x, n) => (x >>> n) | (x << (32 - n));
 for (let o = 0; o < b.length; o += 64) { const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3] : (w[i - 16] + (R(w[i - 15], 7) ^ R(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (R(w[i - 2], 17) ^ R(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
  let [a, B, c, d, e, f, g, h] = H; for (let i = 0; i < 64; i++) { const t = (h + (R(e, 6) ^ R(e, 11) ^ R(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, u = ((R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & B) ^ (a & c) ^ (B & c))) | 0; h = g; g = f; f = e; e = (d + t) | 0; d = c; c = B; B = a; a = (t + u) | 0; }
  [a, B, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; }); }
 return H.map((v) => v.toString(2).padStart(32, "0")).join("");
}
LABS.avalanche = { nom: "L’avalanche", theme: "hash", txt: "Change une seule lettre du deuxième message. En orange : les bits de l’empreinte SHA-256 qui ont changé.",
 monter(r) {
  r.innerHTML = `<label>Message de départ<input type="text" id="a1" value="Vive la HEPL" maxlength="80"></label><p></p><label>Message modifié<input type="text" id="a2" value="Vive la HEPL!" maxlength="80"></label><div class="bits" aria-hidden="true"></div><p class="out" aria-live="polite"></p>`;
  const a = r.querySelector("#a1"), b = r.querySelector("#a2");
  const d = () => { const x = sha256(a.value), y = sha256(b.value); let n = 0; r.querySelector(".bits").innerHTML = [...x].map((c, i) => { const k = c !== y[i]; n += k; return `<i class="${k ? "d" : ""}"></i>`; }).join(""); r.querySelector(".out").textContent = n ? `${n} bits sur 256 ont changé (${Math.round(n / 2.56)} %). Environ la moitié, à chaque fois.` : "Messages identiques : empreintes identiques."; };
  a.oninput = b.oninput = d; d();
 } };

LABS.peinture = { nom: "Les pots de peinture", theme: "dh", txt: "Avance étape par étape. Puis recommence avec Eve au milieu.",
 monter(r) {
  const C = [250, 215, 60], A = [220, 40, 60], B = [30, 110, 220], E = [30, 170, 90]; let et = 0, eve = false;
  const mix = (...x) => `rgb(${[0, 1, 2].map((i) => Math.round(x.reduce((s, c) => s + c[i], 0) / x.length))})`, bl = "transparent";
  r.innerHTML = `<label class="tog"><input type="checkbox" id="p-e">Eve est au milieu</label><div class="pots"></div><p class="out" aria-live="polite"></p><div class="row"><button class="pri" id="p-n">Étape suivante</button><button id="p-z">Recommencer</button></div>`;
  const d = () => {
   const P = (n, c) => `<div><div class="pot" style="background:${c}"></div>${n}</div>`;
   const T = eve ? ["Couleur commune, connue de tous.", "Alice, Eve et Bob ajoutent chacun leur couleur secrète.", "Eve garde les pots d’Alice et de Bob, et leur envoie le sien à la place.", "Alice et Bob n’ont PAS la même couleur : chacun partage la sienne avec Eve. Elle lit tout."] : ["Couleur commune, connue de tous. Même l’espion la voit.", "Alice et Bob ajoutent chacun leur couleur secrète.", "Ils s’échangent les pots. L’espion voit ces deux mélanges, mais ne sait pas les séparer.", "Chacun ajoute sa couleur secrète au pot reçu : même couleur finale !"];
   const V = [[C], [C, A], eve ? [C, E] : [C, B], eve ? [C, A, E] : [C, A, B]], X = [[C], [C, B], eve ? [C, E] : [C, A], eve ? [C, B, E] : [C, A, B]];
   const milieu = eve ? (et === 0 ? mix(C) : et === 1 ? mix(C, E) : et === 2 ? `linear-gradient(90deg,${mix(C, A)} 50%,${mix(C, B)} 50%)` : `linear-gradient(90deg,${mix(C, A, E)} 50%,${mix(C, B, E)} 50%)`) : et === 0 ? mix(C) : et === 1 ? bl : `linear-gradient(90deg,${mix(C, A)} 50%,${mix(C, B)} 50%)`;
   r.querySelector(".pots").innerHTML = P("Alice", mix(...V[et])) + P(eve ? "Eve" : "Vu par l’espion", milieu) + P("Bob", mix(...X[et]));
   r.querySelector(".out").textContent = T[et]; r.querySelector("#p-n").disabled = et === 3;
  };
  r.querySelector("#p-n").onclick = () => { et = Math.min(3, et + 1); d(); }; r.querySelector("#p-z").onclick = () => { et = 0; d(); };
  r.querySelector("#p-e").onchange = (e) => { eve = e.target.checked; et = 0; d(); }; d();
 } };

LABS.rsa = { nom: "Le cadenas RSA", theme: "rsa", txt: "Mini-clés : p = 3, q = 11, donc n = 33 et e = 3. Cherche la clé privée d qui redonne le message.",
 monter(r) {
  const pw = (b, e, n) => { let x = 1; for (let i = 0; i < e; i++) x = x * b % n; return x; };
  r.innerHTML = `<label>Message m : <b id="r-mv"></b><input type="range" id="r-m" min="2" max="31" value="5"></label><p class="out" id="r-c"></p><label>Clé privée essayée d : <b id="r-dv"></b><input type="range" id="r-d" min="2" max="9" value="4"></label><p class="out" id="r-o" aria-live="polite"></p>`;
  const m = r.querySelector("#r-m"), k = r.querySelector("#r-d");
  const d = () => { const c = pw(+m.value, 3, 33), x = pw(c, +k.value, 33), bon = +k.value === 7; r.querySelector("#r-mv").textContent = m.value; r.querySelector("#r-dv").textContent = k.value; r.querySelector("#r-c").textContent = `Chiffré avec la clé publique : ${m.value}³ mod 33 = ${c}`; r.querySelector("#r-o").textContent = `Déchiffré : ${c} puissance ${k.value} mod 33 = ${x}. ` + (bon ? "C’est la bonne clé ! 3 × 7 = 21, et 21 mod 20 = 1, avec φ(33) = 2 × 10 = 20." : x === +m.value ? "Ça marche pour ce message, par hasard. Change m pour vérifier." : "Raté, ce n’est pas le message de départ."); };
  m.oninput = k.oninput = d; d();
 } };

LABS.courbe = { nom: "Additionner deux points", theme: "ecc", txt: "Déplace P et Q sur la courbe y² = x³ − 5x + 3. La droite donne R, et le symétrique de R est P + Q.",
 monter(r) {
  const f = (x) => x * x * x - 5 * x + 3, X = (x) => 340 + x * 88, Y = (y) => 230 - y * 38;
  // points paramétrés : ovale (gauche) puis branche droite
  const z = (a, b) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; (f(a) < 0) === (f(m) < 0) ? a = m : b = m; } return (a + b) / 2; };
  const g = z(-3, -2), h = z(0, 1), k = z(1, 2.5), ov = [], br = [];
  for (let i = 0; i <= 80; i++) { const x = g + (h - g) * (1 - Math.cos(Math.PI * i / 40)) / 2; ov.push([x, (i <= 40 ? 1 : -1) * Math.sqrt(Math.max(0, f(x)))]); }
  for (let i = -40; i <= 40; i++) { const x = k + 1.5 * (i / 40) ** 2; br.push([x, Math.sign(i) * Math.sqrt(Math.max(0, f(x)))]); }
  const pts = [...ov.slice(0, 80), ...br];
  r.innerHTML = `<svg viewBox="0 0 680 460" role="img" aria-label="Courbe elliptique avec les points P, Q, R et P + Q"></svg><label>P<input type="range" id="e-p" min="0" max="160" value="37"></label><label>Q<input type="range" id="e-q" min="0" max="160" value="69"></label><p class="out" aria-live="polite"></p>`;
  const s = r.querySelector("svg"), a = r.querySelector("#e-p"), b = r.querySelector("#e-q");
  const po = (l) => l.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ");
  const d = () => {
   const P = pts[+a.value], Q = pts[+b.value]; let lam, msg, extra = "";
   const meme = Math.abs(P[0] - Q[0]) < 1e-6 && Math.abs(P[1] - Q[1]) < 1e-6;
   if (Math.abs(P[0] - Q[0]) < 1e-3 && !(meme && Math.abs(P[1]) > 1e-3)) { extra = `<line x1="${X(P[0])}" x2="${X(P[0])}" y1="0" y2="460" stroke="#7d6cf0" stroke-width="4"/>`; msg = "Droite verticale : P + Q = 0, le point à l’infini."; }
   else { lam = meme ? (3 * P[0] ** 2 - 5) / (2 * P[1]) : (Q[1] - P[1]) / (Q[0] - P[0]); const x = lam * lam - P[0] - Q[0], y = P[1] + lam * (x - P[0]); const yy = (t) => Y(P[1] + lam * (t - P[0]));
    extra = `<line x1="0" x2="680" y1="${yy((0 - 340) / 88)}" y2="${yy((680 - 340) / 88)}" stroke="#7d6cf0" stroke-width="4"/><line x1="${X(x)}" x2="${X(x)}" y1="${Y(y)}" y2="${Y(-y)}" stroke="var(--ok)" stroke-width="4" stroke-dasharray="8 8"/>` + pt(x, y, "R", "#8a83a8") + pt(x, -y, "P + Q", "var(--ok)");
    msg = (meme ? "P = Q : la droite devient la tangente. " : "") + (Math.abs(x) > 3.8 || Math.abs(y) > 6 ? "R est hors du dessin : déplace un point." : "On prend le symétrique de R pour obtenir P + Q."); }
   s.innerHTML = `<line x1="0" x2="680" y1="230" y2="230" stroke="var(--line)" stroke-width="2"/><polyline points="${po(ov)}" fill="none" stroke="var(--ink)" stroke-width="5"/><polyline points="${po(br)}" fill="none" stroke="var(--ink)" stroke-width="5"/>${extra}${pt(P[0], P[1], "P", "#cf4d28")}${pt(Q[0], Q[1], "Q", "#cf4d28")}`;
   r.querySelector(".out").textContent = msg;
  };
  const pt = (x, y, n, c) => `<circle cx="${X(x)}" cy="${Y(y)}" r="11" fill="${c}"/><text x="${X(x) + 16}" y="${Y(y) - 12}" font-size="26" font-weight="800" fill="var(--ink)">${n}</text>`;
  a.oninput = b.oninput = d; d();
 } };

LABS.bb84 = { nom: "Des traces dans la neige", theme: "bb84", txt: "Envoie des photons. Regarde quels bits sont gardés, puis laisse Eve écouter.",
 monter(r) {
  let G = 0, F = 0; r.innerHTML = `<label class="tog"><input type="checkbox" id="b-e">Eve écoute</label><div class="row"><button class="pri" id="b-1">Envoyer 12 photons</button><button id="b-2">En envoyer 1000</button></div><div class="scroll" tabindex="0"><table class="ph"></table></div><p class="out" aria-live="polite"></p>`;
  const S = [["–", "|"], ["/", "\\"]], e = r.querySelector("#b-e");
  const un = () => { const bit = rnd(2), ba = rnd(2), bb = rnd(2); let v = bit, b = ba; if (e.checked) { const be = rnd(2); if (be !== b) v = rnd(2); b = be; } const lu = bb === b ? v : rnd(2); return { bit, ba, bb, lu, ok: ba === bb }; };
  const st = () => { r.querySelector(".out").textContent = G ? `${G} bits gardés, dont ${F} faux (${Math.round(100 * F / G)} %). ` + (e.checked ? (F ? "Des traces dans la neige : on jette la clé." : "Pas encore d’erreur visible. Envoies-en plus.") : "Aucune erreur : personne n’a écouté.") : "Aucun bit gardé pour l’instant."; };
  const env = (n) => { const l = [...Array(n)].map(un); l.forEach((p) => { if (p.ok) { G++; F += p.lu !== p.bit; } });
   if (n < 50) r.querySelector("table").innerHTML = [["Photon", (p) => S[p.ba][p.bit]], ["Bit d’Alice", (p) => p.bit], ["Base d’Alice", (p) => "+×"[p.ba]], ["Base de Bob", (p) => "+×"[p.bb]], ["Bit lu", (p) => p.lu], ["Gardé ?", (p) => p.ok ? (p.lu === p.bit ? "oui" : "faux") : ""]].map(([t, g]) => `<tr><th>${t}</th>${l.map((p) => `<td class="${p.ok ? (p.lu === p.bit ? "good" : "bad") : ""}">${g(p)}</td>`).join("")}</tr>`).join(""); st(); };
  r.querySelector("#b-1").onclick = () => { G = F = 0; env(12); }; r.querySelector("#b-2").onclick = () => { G = F = 0; env(1000); }; e.onchange = () => { G = F = 0; env(12); }; env(12);
 } };
