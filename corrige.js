// Repère les erreurs connues dans une explication tapée en français.
// CORRIGE.lire(texte, question) renvoie { seg: [[texte, juste ?], …], msg: [phrases] }.
// Chaque règle décrit une phrase FAUSSE. Une négation, un « contrairement à », une question ou un « si » entre ses morceaux l'annule.
// Dans le doute, on ne signale rien : mieux vaut rater une erreur que d'en inventer une.
const CORRIGE = (() => {
 // ---------- texte simplifié, avec le lien vers chaque lettre d'origine ----------
 const EXP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
 const simple = (txt) => {
  let s = "", o = [], haut = false;
  for (let i = 0; i < txt.length; i++) {
   const c = txt[i], e = EXP.indexOf(c); let r;
   if (e >= 0) { r = (haut ? "" : "^") + e; haut = true; } else { haut = false; r = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’‘`]/g, "'").replace(/œ/g, "oe").replace(/[-‐‑–«»"“”*_]/g, " ").replace(/×/g, "x").replace(/\s/g, (w) => (w === "\n" ? "\n" : " ")); }
   if (r === " " && s.endsWith(" ")) continue;
   s += r; for (let k = 0; k < r.length; k++) o.push(i);
  }
  return { s, o };
 };

 // ---------- construction des règles ----------
 const NON = "ne|pas|jamais|sans|ni|aucune?|sauf|hormis|excepte|mais|alors|tandis|contrairement|plutot|lieu|rien|faux|moins";
 // Entre deux morceaux : peu de texte, dans la même phrase, sans négation ni mot interdit.
 const trou = (max, stop, virgule) => `(?:(?!\\b(?:${NON}${stop ? "|" + stop : ""})\\b|\\bn'|[.;!?\\n${virgule ? "" : ",:("}]).){0,${max}}?`;
 const L = [];
 // o.stop : mots qui coupent la règle. o.large : accepte les virgules. o.th : chapitres. o.q : mot de la question.
 const R = (parts, msg, o = {}) => L.push({ re: new RegExp(parts.map((p) => `(?:${p})`).join(trou(o.max || (o.large ? 70 : 32), o.stop, o.large)), "g"), msg, ...o });
 const APP = "\\b(?:apporte(?:nt)?|garanti(?:t|ssent)|donne(?:nt)?|assure(?:nt)?|offre(?:nt)?|fourni(?:t|ssent)|permet(?:tent)?|procure(?:nt)?|ont|a)\\b", NR = "\\bnon repudiation";
 const P2 = "\\b2 ?(?:\\^|puissance|exposant) ?", DEF = " ?(?::|=|\\bc'est\\b|\\bsignifie\\b|\\bveut dire\\b|\\bconsiste a\\b|\\bpermet de\\b)";
 const DH = "\\b(?:diffie hellman|ecdh|dh)\\b", MAN = "\\b(?:man in the middle|homme du milieu)\\b", MEET = "\\bmeet in the middle\\b";

 // Clés et propriétés
 R(["\\bh?mac\\b", APP, NR], "HMAC n’apporte pas la non-répudiation : la clé est partagée, donc le destinataire aurait pu fabriquer le message.", { large: 1, stop: "signatures?|juge|privee" });
 R(["\\bhmac\\b", "\\b(?:utilise|avec|repose sur)\\b", "\\bcle privee"], "HMAC utilise une clé secrète partagée, pas une clé privée.", { stop: "signatures?" });
 R(["\\bsignature\\b", "\\b(?:utilise|repose sur|avec)\\b", "\\bcle (?:partagee|commune|symetrique)"], "Une signature se fait avec une clé privée, que personne d’autre ne possède. La clé partagée, c’est HMAC.", { stop: "hmac|privee" });
 R(["\\bsign(?:e|es|ent|er|ee|ees|ature|ant)\\b", "\\bavec\\b", "\\b(?:sa|la|ma|leur|une) (?:propre )?cle publique"], "On signe avec sa clé privée. La clé publique sert seulement à vérifier la signature.", { stop: "verif\\w*|ouvr\\w*|controle\\w*|compar\\w*|recoi\\w*|privee|et|puis" });
 R(["\\bchiffr(?:e|es|ent|er|ee|ees|ant)\\b", "\\bavec\\b", "\\b(?:sa|ma|la|leur) (?:propre )?cle privee"], "On chiffre avec la clé publique du destinataire. Sa clé privée sert à déchiffrer.", { stop: "publique|ouvr\\w*|puis|et|dechiffr\\w*|empreintes?|hash|signatures?", sauf: /\b(?:sign|empreinte|hash)/ });
 R(["\\bintegrite", DEF, "\\b(?:personne ne peut (?:le |la )?)?(?:lire|cacher|illisible|qui a ecrit|l'auteur)\\b"], "L’intégrité, c’est voir si le message a été modifié.", { large: 1, max: 45, stop: "modif\\w*|confidentialite|authentification|repudiation|alter\\w*" });
 R(["\\bconfidentialite(?! persistante)", DEF, "\\b(?:modifi\\w+|qui a ecrit|l'auteur|preuve|prouver)\\b"], "La confidentialité, c’est que seuls les destinataires peuvent lire.", { large: 1, max: 45, stop: "lire|lis\\w*|lecture|chiffr\\w*|cach\\w*|integrite|authentification|repudiation" });
 R(["\\bauthentification", DEF, "\\b(?:modifi\\w+|illisible|lire|tiers|juge)\\b"], "L’authentification, c’est que le destinataire sait qui a écrit.", { large: 1, max: 45, stop: "qui|auteur|identite|origine|confidentialite|integrite|repudiation|ecrit|vient|expediteur|emetteur" });
 R([NR, DEF, "\\b(?:modifi\\w+|illisible|lire|cacher)\\b"], "La non-répudiation, c’est pouvoir prouver à un tiers qui a écrit.", { large: 1, max: 45, stop: "prouv\\w*|preuves?|tiers|juge|nier|confidentialite|integrite|authentification" });
 R(["\\b(?:un|le) (?:hash|hachage)(?: seul| simple)?", "\\b(?:prouve|authentifie|garantit l'authentification|apporte l'authentification)\\b"], "Un hash seul ne prouve rien : il n’y a pas de clé, n’importe qui peut le recalculer.", { max: 12, stop: "cle|hmac|sign\\w*" });
 R(["\\b(?:un|le) (?:hash|hachage)(?: seul| simple)? (?:utilise|necessite|a besoin d')", "\\bune cle\\b"], "Une fonction de hachage n’a pas de clé. Avec une clé, c’est un HMAC.", { max: 4 });
 R(["\\b(?:hash|empreinte|hache)\\b", "\\b(?:peut (?:etre|se)|on peut l'|s'|est)", "\\b(?:inversee?|dechiffree?r?|dechiffrable|reversible|inverser?)\\b"], "Un hash ne s’inverse pas et ne se déchiffre pas : il est à sens unique.", { max: 14, stop: "cle|recalcul\\w*|compar\\w*" });
 R(["\\balgorithme\\b", "\\b(?:doit (?:etre|rester)|est|reste)\\b", "\\bsecret\\b"], "L’algorithme peut être public : seule la clé doit rester secrète (Kerckhoffs).", { max: 10, stop: "cle|public\\w*|connu" });
 R(["\\b(?:aes|3des|le des)\\b (?:est|=)", "\\basymetrique"], "AES et DES sont symétriques : la même clé chiffre et déchiffre.", { max: 30, stop: "rsa|symetrique" });
 R(["\\brsa\\b (?:est|=)", "\\bsymetrique"], "RSA est asymétrique : une clé publique et une clé privée.", { max: 30, stop: "aes|des" });
 R(["\\b(?:md5|sha ?1|rc4|2des)\\b est (?:encore |toujours |tres |assez )?(?:sur|fiable|robuste|securise)e?(?= *(?:$|[.,;!\\n]|et |pour |car ))"], "MD5, SHA-1, RC4 et 2DES ne sont plus sûrs.");

 // DES
 R([MAN], "C’est Meet-in-the-Middle qu’il faut ici (rencontre au milieu du calcul). Man-in-the-Middle vise Diffie-Hellman.", { th: "des", sauf: /\b(?:confondre|voir|diffie|different\w*)\b/ });
 R([MEET], "C’est Man-in-the-Middle qu’il faut ici (quelqu’un entre Alice et Bob). Meet-in-the-Middle vise 2DES.", { th: "dh", sauf: /\b(?:confondre|voir|2des|different\w*)\b/ });
 R(["\\b(?:cout|complexite|total)(?: total)?(?: est| de| :| =| d'environ| environ| a| passe)*", P2 + "(?!5[5-8]\\b|112\\b|64\\b)\\d+"], "Le coût de l’attaque est d’environ 2⁵⁷ : 2⁵⁶ chiffrements plus 2⁵⁶ déchiffrements.", { th: "des", max: 6 });
 R(["\\b(?:cout|complexite)(?: total)?(?: est| de| :| =| d'environ| environ)*", P2 + "56\\b(?! *[+x*=])"], "Il faut compter les deux côtés : 2⁵⁶ + 2⁵⁶ = 2⁵⁷.", { th: "des", q: /Meet/, max: 4 });
 R(["\\b(?:cout|complexite)(?: total)?(?: est| de| :| =| d'environ| environ)*", P2 + "112\\b"], "2¹¹², c’est ce que 2DES promettait. Avec cette attaque, 2⁵⁷ suffit.", { th: "des", q: /Meet/, max: 4, sauf: /\b(?:3des|triple|promet|promis|attendu|esper|force brute|theori)/ });
 R(["\\b(?:on|il faut|faut|doit)\\b", "\\binverser? (?:aussi )?(?:les s ?box|la fonction f\\b|f\\b)"], "Dans DES, on n’inverse jamais f ni les S-box : on recalcule f dans le même sens, et le XOR s’annule.", { th: "des", max: 14 });
 R(["\\bsous cles", "\\bmeme ordre"], "Pour déchiffrer, on prend les sous-clés dans l’ordre inverse.", { th: "des", max: 22, stop: "inverse" });
 R(["\\bles deux moities", "\\b(?:changent|sont (?:modifiees|transformees|chiffrees))"], "À chaque tour, une seule moitié est transformée. L’autre reste intacte : c’est ce qui permet de déchiffrer.", { max: 8, th: "des" });
 R(["\\bbloc de (?!64\\b|56\\b|48\\b|32\\b|6\\b|4\\b)\\d+ bits"], "Un bloc DES fait 64 bits.", { th: "des", sauf: /\baes\b/ });

 // AES
 const ET = "sub ?bytes?|shift ?rows?|mix ?columns?|add ?round ?key", sd = (x) => `\\b${x}\\b`;
 R([sd("shift ?rows?"), "\\b(?:remplace|substitue)\\b"], "ShiftRows ne remplace rien : il déplace les octets. C’est SubBytes qui remplace.", { stop: ET });
 R([sd("shift ?rows?"), "\\b(?:decale|deplace)\\b", "\\b(?:les )?colonnes\\b"], "ShiftRows décale les lignes, pas les colonnes.", { max: 14, stop: ET + "|lignes?|octets?" });
 R([sd("mix ?columns?"), "\\b(?:decale|deplace|remplace)\\b"], "MixColumns mélange les 4 octets d’une colonne : il ne les déplace pas et ne les remplace pas avec une table.", { stop: ET });
 R([sd("mix ?columns?"), "\\bmelange\\b", "\\b(?:les |des )?lignes\\b"], "MixColumns mélange les colonnes, pas les lignes.", { max: 14, stop: ET + "|colonnes?" });
 R([sd("sub ?bytes?"), "\\b(?:decale|deplace|melange)\\b"], "SubBytes remplace chaque octet grâce à la S-box : il ne le déplace pas et ne le mélange pas.", { stop: ET });
 R([sd("add ?round ?key"), "\\b(?:remplace|decale|deplace|melange)\\b"], "AddRoundKey ajoute la clé du tour avec un XOR, rien d’autre.", { stop: ET });
 R([sd("(?:shift ?rows?|mix ?columns?|add ?round ?key)"), "\\best (?:la seule etape |une etape |l'etape )?non lineaire"], "La seule étape non linéaire est SubBytes.", { max: 4 });
 R(["\\bsans (?:shift ?rows?|sub ?bytes?|add ?round ?key)|\\bpas de (?:shift ?rows?|sub ?bytes?|add ?round ?key)", "\\bdernier tour"], "Au dernier tour, c’est MixColumns qui manque.", { max: 20, libre: 1 });
 [[128, 10], [192, 12], [256, 14]].forEach(([b, n]) => R([`\\baes ?(?:de )?${b}\\b`, `\\b(?!${n}\\b)\\d+ tours`], `AES-${b} a ${n} tours.`, { max: 16, stop: "aes" }));
 R(["\\baes\\b", "\\b(?:est|utilise)\\b", "\\bfeistel"], "AES n’est pas un réseau de Feistel : tout le bloc change à chaque tour. Feistel, c’est DES.", { stop: "des" });

 // Modes
 const RET = "(?:revient|revienne|rentre|entre|retourne|est (?:reinjectee?|reutilisee?|remise?))", REI = "(?:reinjecte|renvoie|remet|reutilise|reprend)";
 R(["\\bcfb\\b", `\\b${REI}\\b`, "\\b(?:cle de flux|keystream|flux de cle)"], "C’est l’inverse : CFB réinjecte l’octet chiffré, OFB réinjecte la clé de flux.", { stop: "ofb", large: 1, max: 30 });
 R(["\\bcfb\\b", `\\b(?:cle de flux|keystream)(?: qui)? ${RET}`], "C’est l’inverse : CFB réinjecte l’octet chiffré, OFB réinjecte la clé de flux.", { stop: "ofb", large: 1, max: 30 });
 R(["\\bofb\\b", `\\b${REI}\\b`, "\\b(?:le chiffre|l'octet chiffre|le texte chiffre)"], "C’est l’inverse : OFB réinjecte la clé de flux, CFB réinjecte l’octet chiffré.", { stop: "cfb", large: 1, max: 30 });
 R(["\\bofb\\b", `\\b(?:le|octet|texte) chiffre(?: qui)? ${RET}`], "C’est l’inverse : OFB réinjecte la clé de flux, CFB réinjecte l’octet chiffré.", { stop: "cfb", large: 1, max: 30 });
 R(["\\bofb\\b", "\\bse (?:resynchronise|rattrape|synchronise)"], "OFB ne se resynchronise pas après une perte. C’est CFB qui le fait.", { stop: "cfb", large: 1, max: 45 });
 R(["\\bcfb\\b", "\\b(?:reste decale|ne se (?:resynchronise|rattrape) (?:pas|jamais|plus))"], "CFB se resynchronise quand l’octet abîmé sort du registre. C’est OFB qui reste décalé.", { stop: "ofb", large: 1, max: 45 });
 R(["\\bofb\\b", "\\b(?:se propage|propage l'erreur|propage les erreurs|touche aussi les suivants)"], "En OFB, une erreur ne se propage pas : seul l’octet abîmé est faux.", { stop: "cfb", large: 1, max: 45 });
 R(["\\bcfb\\b", "\\b(?:ne se propage pas|ne touche que cet octet(?! et)|un seul octet est (?:faux|touche))"], "En CFB, une erreur touche aussi les octets suivants, tant que l’octet abîmé est dans le registre.", { stop: "ofb", large: 1, max: 45 });
 R(["\\bgcm\\b", APP, NR], "GCM n’apporte pas la non-répudiation : la clé est partagée.", { large: 1, stop: "signatures?" });
 R(["\\bctr\\b", "\\b(?:detecte|garantit|apporte|assure|verifie|protege)\\b", "\\b(?:integrite|modifications?|authentification)"], "CTR seul ne détecte aucune modification. C’est le tag de GCM qui le fait.", { stop: "gcm|tag|seulement|confidentialite" });
 R(["\\bgcm\\b", "\\bne chiffre pas\\b"], "GCM chiffre aussi : c’est CTR plus un tag.", { max: 10 });
 R(["\\becb\\b", "\\b(?:utilise|a besoin d'|avec)", "\\b(?:iv|vecteur d'initialisation|nonce)\\b"], "ECB n’a pas d’IV : chaque bloc est chiffré tout seul.", { max: 8, stop: "cbc|ctr" });

 // Hachage
 R(["\\b(?:le |un )?sel\\b", "\\b(?:ralentit|ralentir|plus lente?s?|rend lent)"], "Le sel ne ralentit pas un essai : il empêche de réutiliser le travail d’un compte à l’autre. C’est la KDF qui ralentit.", { stop: "kdf|argon2|pbkdf2|scrypt|lenteur", max: 34 });
 R(["\\b(?:le )?sel\\b", "\\b(?:est|doit (?:etre|rester)|reste)\\b", "\\b(?:secret|cache)\\b"], "Le sel n’est pas secret : il est gardé à côté de l’empreinte. Il doit juste être différent pour chaque compte.", { max: 10 });
 R(["\\b(?:un seul|le meme|un meme) sel pour (?:tous|tout|chaque|l'ensemble)"], "Il faut un sel différent pour chaque compte, sinon le même travail sert contre tous.", { max: 4 });
 R(["\\b(?:kdf|argon2|pbkdf2|scrypt)\\b", "\\b(?:est|etant)\\b (?:tres |plus |la plus )?rapide"], "Une KDF est lente exprès : c’est ce qui décourage la force brute.", { max: 14 });
 R(["\\bchiffr(?:e|er|ent|ant) (?:le|les|un|des|chaque|son|ses|leurs?) mots? de passe"], "On ne chiffre pas un mot de passe, on le hache : un chiffré peut être déchiffré par celui qui a la clé.");
 R(["\\bmots? de passe (?:est |sont |soit |soient )?chiffree?s?\\b"], "On ne chiffre pas un mot de passe, on le hache : un chiffré peut être déchiffré par celui qui a la clé.");
 R(["\\b(?:stocke|stocker|garde|garder|enregistre|enregistrer)\\b", "\\bmots? de passe\\b", "\\ben clair\\b"], "On ne garde jamais un mot de passe en clair.", { max: 14 });
 R(["\\bmots? de passe\\b", "\\b(?:avec|en|par) (?:du |un )?(?:md5|sha ?1|sha ?256|sha ?512)\\b"], "MD5 et SHA sont trop rapides pour des mots de passe. Il faut une KDF lente, comme Argon2.", { max: 30, stop: "pbkdf2|argon2|scrypt|kdf|fois|iterations?" });
 R(["\\b(?:attaquant|pirate|eve)\\b", "\\b(?:connait|trouve|retrouve|decouvre|obtient|calcule|devine)\\b", "\\bla cle\\b"], "L’attaquant ne trouve jamais la clé : il n’en a pas besoin. Il repart de l’empreinte, qui est le dernier état.", { th: "hash", q: /extension/, max: 12 });
 R(["\\bhmac\\b", "\\bhache\\b", "\\b(?:une seule|1 seule) fois"], "HMAC hache deux fois, avec deux clés fabriquées à partir de la même.", { max: 14 });
 R(["\\b(?:empreinte|hash) interieure?", "\\best (?:envoyee?|publique?|visible|transmise?|connue?)"], "L’empreinte intérieure n’est jamais envoyée : c’est ce qui bloque l’extension de longueur.", { max: 6 });
 R(["\\b(?:sha ?256|sha ?2|md5|sha ?1)\\b", "\\b(?:resiste|est protegee?|est immunisee?)\\b", "\\bextension"], "MD5, SHA-1 et SHA-256 subissent l’extension de longueur. SHA-3 et HMAC y résistent.", { stop: "hmac|sha ?3", max: 14 });
 R(["\\bsha ?3\\b", "\\b(?:subit|est vulnerable|est sensible)\\b", "\\bextension"], "SHA-3 résiste à l’extension de longueur : une partie de son état reste cachée.", { stop: "hmac|sha ?2|sha ?256", max: 14 });
 R(["\\bmd5\\b (?:fait|donne|produit|a)", "\\b(?!128\\b)\\d+ bits"], "Une empreinte MD5 fait 128 bits.", { max: 18, stop: "blocs?" });

 // Diffie-Hellman
 R([`${DH}`, "\\b(?:repose|basee?|fonde|securite)\\b", "\\bfactoris"], "Diffie-Hellman repose sur le logarithme discret. La factorisation, c’est RSA.", { stop: "rsa", max: 40 });
 R(["\\brsa\\b", "\\b(?:repose|basee?|fonde|securite)\\b", "\\blog(?:arithme)? discret"], "RSA repose sur la factorisation de n. Le logarithme discret, c’est Diffie-Hellman.", { stop: "diffie|dh|factoris\\w*", max: 40 });
 R([`${DH}(?: seul| simple| classique)?`, "\\b(?:authentifie|protege (?:contre|de|du)|resiste a|empeche|bloque|apporte l'authentification)", `${MAN}|\\b(?:alice|bob|les participants|l'identite)\\b`], "Diffie-Hellman seul n’authentifie personne : il tombe face à un homme du milieu. Il faut des signatures.", { stop: "sign\\w*|sigma|station|ecoute|passi\\w*", max: 16 });
 R(["\\b(?:envoie|envoient|transmet|transmettent|s'envoient) (?:aussi |alors |a bob |a alice )?(?:la cle (?:commune|secrete|partagee|k\\b)|(?:sa|leur) (?:couleur secrete|cle privee)|leurs (?:couleurs secretes|cles privees)|(?:son|leur) (?:entier(?: secret)?|secret|d\\b))(?! (?:melang|ajout|multipli))"], "Le secret et la clé commune ne sont jamais envoyés. Chacun envoie seulement le mélange (α, β, ou un point).", { th: "dh ecc" });
 R(["\\bcouleur (?:commune|de depart|de base)", "\\b(?:est|reste) (?:tenue )?secrete"], "La couleur commune est publique : même l’espion la voit.", { max: 6 });
 R(["\\beve\\b", "\\b(?:calcule|retrouve|decouvre|trouve|vole)\\b", "\\b(?:a et b\\b|les secrets|le secret d'alice|les cles privees|les couleurs secretes)"], "Eve ne trouve pas les secrets d’Alice et de Bob : elle envoie ses propres valeurs à la place.", { th: "dh", max: 10 });
 R(["\\b(?:chiffrer|chiffre|chiffrent|chiffrant) (?:α|alpha)\\b|\\b(?:chiffrer|chiffre|chiffrent|chiffrant) (?:α|alpha)(?= )"], "Chiffrer α et β ne suffit pas : il faut les signer, pour prouver d’où ils viennent.", { th: "dh" });
 R(["\\beve\\b", "\\b(?:partage|a)\\b", "\\b(?:la meme cle|une seule cle)"], "Eve a deux clés différentes : une avec Alice, une avec Bob.", { th: "dh", max: 10 });
 R([MAN, "\\best (?:une attaque |un attaquant )?passi(?:f|ve)"], "C’est une attaque active : Eve modifie ce qui passe. Écouter seulement, c’est passif.", { max: 8 });
 R(["\\b(?:espion|eve|on)\\b", "\\bpeut (?:facilement |tres facilement )?(?:demelanger|separer)"], "Personne ne sait démélanger la peinture : c’est le logarithme discret.", { max: 20 });

 // RSA et certificats
 R(["\\b(?:donnees|fichiers?|messages? entiers?)\\b", "\\bchiffree?s? (?:avec|par|en) (?:rsa|la cle publique)"], "Les données sont chiffrées avec une clé symétrique (AES), plus rapide. RSA ne sert qu’à protéger la clé ou à signer.", { th: "rsa tls", stop: "cle", max: 20 });
 R(["\\brsa chiffre (?:les donnees|le fichier|tout le)"], "Les données sont chiffrées avec AES. RSA chiffre seulement la clé AES.");
 R(["\\bcle (?:aes|symetrique|de session)\\b", "\\b(?:envoyee?|transmise?)\\b", "\\ben clair\\b"], "La clé AES ne passe jamais en clair : elle est chiffrée avec la clé publique du destinataire.", { max: 14 });
 R(["\\brsa (?:est|etant) (?:tres |plus |assez |beaucoup plus )?rapide"], "C’est l’inverse : RSA est lent, AES est rapide.");
 R(["\\baes (?:est|etant) (?:tres |plus |trop |beaucoup plus )?lent"], "C’est l’inverse : AES est rapide, RSA est lent.");
 R(["\\bcertificat\\b", "\\b(?:contient|donne|inclut|renferme|lie)\\b", "\\bcle privee"], "Un certificat contient la clé publique. La clé privée ne quitte jamais son propriétaire.", { stop: "publique|autorite|sign\\w*", max: 24 });
 R(["\\btruststore\\b", "\\b(?:contient|garde|stocke)\\b", "\\bcles? privees?"], "La clé privée est dans le keystore. Le truststore contient ceux à qui on fait confiance.", { stop: "keystore" });
 R(["\\bkeystore\\b", "\\b(?:contient|garde|stocke)\\b", "\\b(?:a qui|de confiance|racines)"], "Les certificats de confiance sont dans le truststore. Le keystore contient mes propres clés.", { stop: "truststore|privee" });

 // TLS
 R(["\\bfinished\\b", "\\b(?:ferme|termine|coupe|arrete)\\b", "\\b(?:connexion|session|communication)"], "Finished ne ferme rien : il vérifie que les deux ont vu le même handshake. Pour fermer, c’est close_notify.", { max: 10, stop: "si" });
 R(["\\btls ?1\\.3\\b", "\\b(?:accepte|permet|utilise|garde|propose)\\b", "\\bl?'?echange (?:de cles? )?rsa"], "TLS 1.3 a supprimé l’échange RSA : Diffie-Hellman éphémère est obligatoire.", { stop: "1\\.2", max: 16 });
 R(["\\b1\\.3\\b", "\\b(?:optionnel|facultatif|pas obligatoire)"], "En TLS 1.3, la confidentialité persistante est obligatoire. Elle est optionnelle en 1.2.", { q: /persistante/, large: 1, max: 30, stop: "1\\.2|client|certificat|obligatoire" });
 R(["\\b(?:client|navigateur) (?:envoie|presente|donne) (?:son|un) certificat"], "En HTTPS, c’est le serveur qui envoie son certificat. Le client le vérifie.", { q: /HTTPS/ });
 R(["\\bclient choisit", "\\bsuite"], "Le client propose ses suites, et c’est le serveur qui choisit.", { q: /HTTPS/, max: 14 });
 R(["\\bhttps\\b", "\\bport (?!443\\b)\\d+"], "HTTPS utilise le port 443.", { max: 20, stop: "http" });

 // SET et 3-D Secure
 R(["\\btls\\b", "\\b(?:authentifie|prouve|verifie|identifie)\\b", "\\b(?:titulaire|porteur|payeur|acheteur|qui paie|l'identite du client)"], "TLS authentifie le site, pas la personne qui paie.", { max: 14, stop: "serveur|site|canal|3 ?d|3ds" });
 R(["\\bmarchand\\b", "\\b(?:voit|recoit|lit|connait)\\b", "\\b(?:le paiement|le numero de carte|la carte|les donnees (?:de paiement|bancaires))"], "Le marchand reçoit la commande et seulement le hash du paiement : il ne voit pas la carte.", { q: /duale/, max: 16, stop: "hash|empreinte|commande|banque" });
 R(["\\bbanque\\b", "\\b(?:voit|recoit|lit|connait)\\b", "\\b(?:la commande|les achats|le panier)"], "La banque reçoit le paiement et seulement le hash de la commande : elle ne voit pas les achats.", { q: /duale/, max: 16, stop: "hash|empreinte|paiement|marchand" });
 R(["\\b(?:deux|2) signatures"], "Il n’y a qu’une seule signature, posée sur les deux hash ensemble.", { q: /duale/ });
 R(["\\b(?:marchand|boutique|directory server) authentifie (?:le|son) (?:client|titulaire|porteur)"], "C’est la banque émettrice (son ACS) qui authentifie le client, pas le marchand.", { th: "3ds" });
 R(["\\b(?:cvv|numero de carte|date d'expiration)\\b", "\\b(?:authentifie|prouve (?:l'identite|qui))"], "Le numéro de carte et le CVV n’authentifient personne : il suffit d’avoir vu la carte.", { max: 14 });
 R(["\\b(?:3 ?d secure|3ds)\\b", "\\b(?:remplace tls|protege le canal|chiffre (?:le canal|la connexion|les echanges))"], "TLS protège le canal. 3-D Secure vérifie qui paie. Les deux sont nécessaires.", { max: 10, stop: "tls" });
 R(["\\bpci dss\\b", "\\bauthentifie\\b"], "PCI DSS protège les données de carte stockées. C’est 3-D Secure qui authentifie.", { max: 12 });

 // Courbes elliptiques
 R(["\\bcle publique\\b", "(?:\\best|=|:) ?(?:un |l')?(?:entier|nombre)"], "Sur une courbe, la clé publique est un point (d × P). L’entier d est la clé privée.", { th: "ecc", max: 12, stop: "privee" });
 R(["\\b(?:cle privee|secret)\\b", "(?:\\best|=|:) ?(?:un )?point"], "La clé privée est un entier d. C’est la clé publique qui est un point.", { th: "ecc", max: 12, stop: "publique?" });
 R(["\\b(?:courbes? elliptiques?|ecc|ecdh|ecdsa|ecdlp)\\b", "\\b(?:resiste|est sure?|protege)\\b", "\\bquantique"], "Un ordinateur quantique casserait aussi les courbes (algorithme de Shor). Il faut ML-KEM en plus.", { max: 26, stop: "ml|kem|hybride" });
 R(["\\b(?:retrouver d|ecdlp|log(?:arithme)? discret)\\b", "\\best (?:tres |assez )?(?:facile|rapide|simple)"], "C’est le sens difficile : retrouver le secret est infaisable. C’est ce qui fait la sécurité.", { max: 26 });
 R(["\\badditionne (?:les|leurs) coordonnees"], "On n’additionne pas les coordonnées : on trace la droite, puis on prend le symétrique du troisième point.");

 // BB84 et Vernam
 const PC = "\\b(?!25 ?%|11 ?%)\\d+ ?%", QP = "C’est environ 25 % des bits conservés : Eve se trompe de base une fois sur deux, puis Bob lit faux une fois sur deux (½ × ½).";
 R([`${PC} (?:d'erreurs?|(?:des|de) bits (?:sont )?(?:faux|errones))`], QP, { th: "bb84", sauf: /\bbase/ });
 R([`(?:${PC}|\\bla moitie) des bits (?:conserves|gardes|restants) (?:sont |est )?(?:faux|fausse|errones|erronee)`], QP, { th: "bb84" });
 R(["\\b(?:bob|alice|ils)\\b", "\\b(?:annonce(?:nt)?|disent|dit|donne(?:nt)?|publie(?:nt)?|compare(?:nt)?|communique(?:nt)?)\\b", "\\b(?:tous les bits|toutes (?:les|leurs) valeurs|toute (?:la|leur) cle|la cle (?:entiere|finale|complete))"], "Ils ne comparent qu’un échantillon, jeté ensuite. Tout dire en public révélerait la clé à Eve.", { th: "bb84", max: 16, stop: "bases?|echantillon" });
 R(["\\beve\\b", "\\b(?:copie|clone|duplique|peut (?:copier|cloner|dupliquer))\\b", "\\bphotons?"], "On ne peut pas copier un photon inconnu : Eve doit le mesurer, et cela le modifie.", { max: 10 });
 R(["\\beve\\b", "\\b(?:mesure|lit|ecoute|lire|mesurer|ecouter)\\b", "\\bsans (?:laisser de traces?|se faire (?:voir|detecter|reperer)|modifier (?:le|les) photons?|etre (?:vue|detectee))"], "Mesurer un photon le modifie : Eve laisse toujours des traces.", { max: 24 });
 R(["\\bbb84\\b", "\\b(?:envoie|transmet|chiffre|(?:sert|permet) (?:a |d'|de )(?:envoyer|chiffrer|transmettre))", "\\b(?:le|les|un|des) messages?"], "BB84 n’envoie pas le message : il sert à partager une clé, utilisée ensuite.", { max: 8 });
 R(["\\b(?:on peut|peut etre|peut) reutilis(?:er|ee?)\\b", "\\bcle\\b|\\bplusieurs fois"], "La clé de Vernam ne sert qu’une seule fois. Réutilisée, elle s’annule avec un XOR.", { th: "bb84", max: 12 });
 R(["\\bcle\\b", "\\b(?:plus courte que|moins longue que) le message"], "La clé de Vernam doit être aussi longue que le message.", { th: "bb84", max: 16, libre: 1 });
 R(["\\bcle\\b", "\\bpseudo ?aleatoire"], "La clé de Vernam doit être vraiment aléatoire. Une suite pseudo-aléatoire peut être recalculée.", { th: "bb84", max: 12 });

 // ---------- lecture ----------
 const DOUTE = /\b(?:faux|fausse|croi\w*|pens\w*|piege|si|contrairement|lieu|confondre|pretend\w*|supposons|imagin\w*|sinon|anciens?|ancienne|avant|semble\w*|risque|pourrait|faudrait|serait)\b/, NEGA = /\b(?:ne|pas|jamais|sans|ni|aucune?|impossible|infaisable|plutot|evite\w*|interdit\w*)\b|\bn'/;
 function lire(txt, q = {}) {
  txt = String(txt); const { s, o } = simple(txt), th = q.th ? q.th.id : q.theme, trouve = [];
  for (const r of L) {
   if (r.th && !r.th.split(" ").includes(th)) continue; if (r.q && !r.q.test(q.q || "")) continue;
   r.re.lastIndex = 0; let m;
   while ((m = r.re.exec(s))) {
    const a = m.index, b = a + m[0].length; if (!m[0].length) { r.re.lastIndex++; continue; }
    let d = a; while (d > 0 && !/[;!?\n]/.test(s[d - 1]) && !(s[d - 1] === "." && /\s/.test(s[d] || " "))) d--;
    let f = b; while (f < s.length && !/[;!?\n]/.test(s[f]) && !(s[f] === "." && /\s|^$/.test(s[f + 1] || ""))) f++;
    const av = s.slice(d, a), ap = s.slice(b, f), phrase = s.slice(d, f), clause = av.slice(Math.max(av.lastIndexOf(","), av.lastIndexOf(":"), av.lastIndexOf("(")) + 1);
    if (s[f] === "?" || DOUTE.test(av) || (!r.libre && NEGA.test(clause)) || /^[^,]{0,30}\b(?:est faux|c'est faux|(?:n'est|est) pas vrai)/.test(ap) || (r.sauf && r.sauf.test(phrase))) continue;
    trouve.push([o[a], o[b - 1] + 1, r.msg]);
   }
  }
  trouve.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const seg = [], msg = []; let p = 0;
  for (const [a, b, t] of trouve) {
   if (!msg.includes(t)) msg.push(t);
   if (b <= p) continue; const de = Math.max(a, p); if (de > p) seg.push([txt.slice(p, de), true]);
   if (de === p && seg.length && !seg[seg.length - 1][1]) seg[seg.length - 1][0] += txt.slice(de, b); else seg.push([txt.slice(de, b), false]); p = b;
  }
  if (p < txt.length) seg.push([txt.slice(p), true]);
  return { seg, msg };
 }
 return { lire, regles: L };
})();
if (typeof module !== "undefined") module.exports = CORRIGE;
