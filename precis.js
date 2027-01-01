// Énoncés affichés à la place de ceux de data.js quand ils ne disaient pas de quoi on parle.
// On ne corrige pas data.js directement : la progression est liée au texte d'origine de chaque question.
const PRECIS = {
 "bases": {
  "Qui l’apporte : seulement la signature, ou aussi HMAC ?": "Qui apporte cette propriété : seulement la signature, ou aussi HMAC ?",
  "Relie chaque chiffrement à sa faiblesse": "Relie chaque chiffrement historique à sa faiblesse"
 },
 "des": {
  "Que se passerait-il sans les S-box ?": "Que se passerait-il si DES n’avait pas de S-box ?",
  "Les S-box perdent de l’information (6 bits → 4). Pourquoi peut-on quand même déchiffrer ?": "Dans DES, les S-box perdent de l’information (6 bits → 4). Pourquoi peut-on quand même déchiffrer ?",
  "Relie chaque pièce à son rôle": "Relie chaque pièce de DES à son rôle",
  "Confusion et diffusion ?": "Dans un chiffrement par blocs comme DES, que veulent dire « confusion » et « diffusion » ?",
  "Avec 2DES, que trouve l’attaquant à la fin ?": "Avec l’attaque Meet-in-the-Middle sur 2DES, que trouve l’attaquant à la fin ?"
 },
 "aes": {
  "Que se passe-t-il si on retire ShiftRows ?": "Que se passe-t-il si on retire ShiftRows d’AES ?",
  "Et si on retire MixColumns ?": "Que se passe-t-il si on retire MixColumns d’AES ?",
  "Quelle étape fait intervenir la clé ?": "Dans un tour d’AES, quelle étape fait intervenir la clé ?",
  "Quelle étape manque au dernier tour ?": "Quelle étape manque au dernier tour d’AES ?",
  "Relie AES et DES": "Relie chaque étape d’AES à son équivalent dans DES",
  "Relie chaque étape à son verbe": "Relie chaque étape d’AES à ce qu’elle fait",
  "Un octet change dans le message. Combien d’octets sont touchés après 1 tour ? Après 2 ?": "On change un seul octet du message avant de le chiffrer avec AES. Sur les 16 octets du bloc, combien sont touchés après 1 tour ? Après 2 tours ?",
  "Pourquoi une étape AddRoundKey avant le premier tour ?": "Dans AES, pourquoi y a-t-il une étape AddRoundKey avant le premier tour ?"
 },
 "modes": {
  "8 processeurs, un énorme fichier à chiffrer. Quel mode ?": "Tu as 8 processeurs et un énorme fichier à chiffrer avec AES. Quel mode les fait travailler en même temps ?",
  "Qu’est-ce qui revient dans le registre ?": "CFB ou OFB : de quel mode parle-t-on ? (ce qui revient dans le registre, ou l’effet d’une erreur)",
  "Relie chaque mode à son idée": "Relie chaque mode de chiffrement par blocs à son idée"
 },
 "hash": {
  "À quoi sert le sel ?": "Quand on stocke des mots de passe, à quoi sert le sel ?",
  "Cassé ou encore sûr ?": "Cette fonction de hachage est-elle cassée ou encore sûre ?",
  "Relie chaque protection à ce qu’elle bloque": "Hachage et mots de passe : relie chaque protection à l’attaque qu’elle bloque",
  "Qu’est-ce qu’une collision ?": "Pour une fonction de hachage, qu’est-ce qu’une collision ?",
  "Cite trois KDF.": "Cite trois KDF (fonctions de dérivation de clé).",
  "À quoi servent ipad et opad ?": "Dans HMAC, à quoi servent ipad et opad ?",
  "Explique l’extension de longueur, et pourquoi HMAC la bloque.": "Explique l’attaque par extension de longueur sur une fonction de hachage, et pourquoi HMAC la bloque."
 },
 "dh": {
  "Dans SIGMA, à quoi sert le HMAC du nom ?": "Dans SIGMA (Diffie-Hellman authentifié), à quoi sert le HMAC du nom ?",
  "Remets les protocoles du plus fragile au plus complet": "Remets ces échanges de clés Diffie-Hellman du plus fragile au plus complet",
  "Relie chaque ajout à l’attaque qu’il bloque": "Dans SIGMA, relie chaque élément à l’attaque qu’il bloque",
  "Public ou secret ?": "Dans Diffie-Hellman, cette valeur est-elle publique ou secrète ?",
  "Meet-in-the-Middle et Man-in-the-Middle ?": "Quelle différence entre les attaques Meet-in-the-Middle et Man-in-the-Middle ?",
  "SIGMA-I et SIGMA-R ?": "Quelle différence entre SIGMA-I et SIGMA-R, les deux variantes du protocole SIGMA ?",
  "Pourquoi ne pas tout chiffrer directement en asymétrique ?": "Pourquoi créer une clé de session avec Diffie-Hellman, au lieu de tout chiffrer directement en asymétrique ?"
 },
 "rsa": {
  "Alice veut signer un document. Quelle clé utilise-t-elle ?": "Alice veut signer un document avec RSA. Quelle clé utilise-t-elle ?",
  "Remets la vérification d’une signature dans l’ordre": "Remets la vérification d’une signature RSA dans l’ordre",
  "Public ou secret ?": "Dans RSA, cette valeur est-elle publique ou secrète ?",
  "Relie chaque outil à son usage": "RSA et certificats : relie chaque norme à son usage",
  "Pourquoi e et φ(n) doivent-ils être premiers entre eux ?": "Dans RSA, pourquoi e et φ(n) doivent-ils être premiers entre eux ?",
  "Qu’est-ce que l’attaque par oracle de Bleichenbacher ?": "Qu’est-ce que l’attaque par oracle de Bleichenbacher contre RSA ?",
  "Explique le chiffrement hybride et pourquoi on l’utilise.": "Explique le chiffrement hybride (RSA + AES) et pourquoi on l’utilise."
 },
 "tls": {
  "À quoi sert le message Finished ?": "Dans le handshake TLS, à quoi sert le message Finished ?",
  "À quoi servent client_random et server_random ?": "Dans le handshake TLS, à quoi servent client_random et server_random ?",
  "Pourquoi découper les données en enregistrements ?": "Pourquoi TLS découpe-t-il les données en enregistrements ?",
  "Côté émetteur (TLS 1.2 avec MAC), dans quel ordre ?": "En TLS 1.2 avec MAC, dans quel ordre l’émetteur prépare-t-il les données à envoyer ?",
  "Relie l’attaque à sa parade": "Relie chaque attaque contre TLS à sa parade",
  "Quelle est la différence entre premaster et master secret ?": "Dans TLS 1.2, quelle est la différence entre le premaster secret et le master secret ?",
  "Combien de clés par sens ?": "Dans une connexion TLS 1.2, combien de clés y a-t-il pour chaque sens de communication ?",
  "Pourquoi le numéro de séquence n’est-il jamais envoyé ?": "Dans TLS, pourquoi le numéro de séquence des enregistrements n’est-il jamais envoyé ?"
 },
 "3ds": {
  "Pourquoi la PARes est-elle signée par la banque (ACS) ?": "Dans 3-D Secure 1.0, pourquoi la réponse PARes est-elle signée par la banque (ACS) ?",
  "Avec la signature duale, que reçoit le marchand ?": "Dans SET, avec la signature duale, que reçoit le marchand ?",
  "Pourquoi SET a-t-il échoué ?": "Pourquoi SET, le protocole de paiement de 1997, a-t-il échoué ?",
  "Quel duo respecte l’authentification forte ?": "Paiement en ligne : quel duo respecte l’authentification forte (DSP2) ?",
  "Dans quel domaine ?": "Dans 3-D Secure, à quel domaine appartient cet acteur ?",
  "Quel type de facteur ?": "Authentification forte (DSP2) : quel type de facteur est-ce ?",
  "Relie le sigle à son rôle": "3-D Secure : relie chaque sigle à son rôle",
  "Qu’est-ce que la liaison dynamique ?": "Paiement en ligne (DSP2) : qu’est-ce que la liaison dynamique ?",
  "Qu’est-ce que le transfert de responsabilité ?": "Dans 3-D Secure, qu’est-ce que le transfert de responsabilité ?",
  "Pourquoi le SMS est-il le maillon faible ?": "Pour valider un paiement en ligne, pourquoi le code par SMS est-il le maillon faible ?",
  "Explique la signature duale : à quoi elle sert et comment elle marche.": "Explique la signature duale de SET : à quoi elle sert et comment elle marche."
 },
 "ecc": {
  "Comment additionne-t-on P et Q sur la courbe ?": "Comment additionne-t-on deux points P et Q sur une courbe elliptique ?",
  "Quel est le grand avantage face à RSA ?": "Quel est le grand avantage des courbes elliptiques face à RSA ?",
  "Que vaut P + (−P) ?": "Sur une courbe elliptique, que vaut P + (−P) ?",
  "Relie Diffie-Hellman et les courbes": "Relie chaque notion de Diffie-Hellman à son équivalent sur une courbe elliptique",
  "Facile ou infaisable ?": "Sur une courbe elliptique, ce calcul est-il facile ou infaisable ?",
  "Comment calcule-t-on 2P ?": "Sur une courbe elliptique, comment calcule-t-on 2P (le point P ajouté à lui-même) ?",
  "Pourquoi un échange « hybride » X25519 + ML-KEM ?": "Dans TLS 1.3, pourquoi un échange de clés « hybride » X25519 + ML-KEM ?"
 },
 "bb84": {
  "Quelles conditions rendent Vernam parfait ?": "Quelles conditions rendent le chiffre de Vernam parfait ?",
  "Bob mesure un photon dans la mauvaise base. Que lit-il ?": "Dans BB84, Bob mesure un photon dans la mauvaise base. Que lit-il ?",
  "Que dit Bob sur le canal public ?": "Dans BB84, que dit Bob sur le canal public ?",
  "Eve intercepte tout. Quelle part des bits conservés est fausse, en moyenne ?": "Dans BB84, Eve intercepte tous les photons. Quelle part des bits conservés est fausse, en moyenne ?",
  "Pourquoi Eve ne peut-elle pas espionner discrètement ?": "Dans BB84, pourquoi Eve ne peut-elle pas espionner discrètement ?",
  "Comment fabrique-t-on un bit vraiment aléatoire ?": "Comment la physique quantique permet-elle de fabriquer un bit vraiment aléatoire ?",
  "Quelle base ?": "Dans BB84, à quelle base appartient ce photon ?",
  "Canal quantique ou canal public ?": "Dans BB84, cela passe-t-il par le canal quantique ou par le canal public ?",
  "Explique comment Alice et Bob découvrent qu’Eve a écouté.": "Dans BB84, explique comment Alice et Bob découvrent qu’Eve a écouté."
 }
};
if (typeof module !== "undefined") module.exports = PRECIS;
