/* ============================================================
   ✏️  LE SEUL FICHIER À MODIFIER
   Ajouter une minia : copie une ligne dans MINIATURES, change
   file / title / creator (+ titleEn : le titre en anglais, facultatif). La plus récente en premier.
   Le fichier doit être dans le dossier assets/ du dépôt.
   Mention facultative (ex : minia d'entraînement) : ajoute  tag: "Entraînement"  dans la ligne.
   Les filtres par créateur se mettent à jour tout seuls.
   ============================================================ */
const SITE = {
  name: "chocolatEnPoudre",
  avatar: "https://cdn.discordapp.com/avatars/1215593183925502025/eeb3a9b1ca670f658df922a78231cbab.webp?size=1024", // ta photo de profil (logo en haut)
  perPage: 6,                                  // miniatures affichées avant « Voir plus »
  since: "2024-08-01",                         // début de ton activité (AAAA-MM-JJ) : calcule « depuis +X ans »
  price: 15,                                   // € par miniature
  discord: "chocolatEnPoudre",
  imgBase: "assets/",                          // dossier des images (relatif à la racine du dépôt, SANS « / » devant)
  views: 200000,                               // vues générées : le site écrit tout seul « +200K », « +1,2M »…
  imgExt: "webp",
  imgWidths: [640, 960],                       // versions réduites pour la grille (assets/NOM.640.webp, NOM.960.webp) ; l'agrandissement charge NOM.webp en taille d'origine ; [] pour désactiver
};

const MINIATURES = [
  { file: "Minia-1-NA.png",       creator: "No'Agrume",       title: "T'es Sûr d'Avoir Compris CHAINSAW MAN Reze arc ?", titleEn: "Are You Sure You Understood CHAINSAW MAN's Reze Arc?" },
  { file: "Minia-1-McYakoub.png", creator: "McYakoub",        title: "Stray : le jour où l'humanité a DISPARU… mais pas ses ERREURS", titleEn: "Stray: The Day Humanity VANISHED… But Not Its MISTAKES" },
  { file: "Minia-2-FW.png",       creator: "FireWriting",     title: "Conférence Comment Écrire une Bonne histoire ?", titleEn: "Talk: How Do You Write a Good Story?" },
  { file: "Minia-2-2-3-Tony.png", creator: "Tony Coiffeuille",title: "Pourquoi la Chine ne se qualifie JAMAIS pour la Coupe du Monde ?", titleEn: "Why Does China NEVER Qualify for the World Cup?" },
  { file: "Minia-1-Tony.png",     creator: "Tony Coiffeuille",title: "Jay Chou : comment une star taïwanaise est devenue le roi de la musique chinoise", titleEn: "Jay Chou: How a Taiwanese Star Became the King of Chinese Music", tag:"Vidéo Non Sortie"},
  { file: "Minia-5-Tony.png",     creator: "Tony Coiffeuille",title: "Est-ce que Mbappé aurait dû s'excuser ? Quelles conséquences ?", titleEn: "Should Mbappé Have Apologised? What Are the Consequences?" },
  { file: "Minia-1-Berou.png",    creator: "Berou",           title: "Comment Hollow Knight a survécu AUTANT de temps ?", titleEn: "How Has Hollow Knight Survived THIS Long?" },
  { file: "Minia-2-Berou.png",    creator: "Berou",           title: "La Déesse Qui a Détruit Son Propre Monde", titleEn: "The Goddess Who Destroyed Her Own World" },
  { file: "Minia-3-Berou.png",    creator: "Berou",           title: "Le GÉNIE derrière la création de Kirby", titleEn: "The GENIUS Behind the Creation of Kirby" },
  { file: "Minia-1-Ichinose.png", creator: "Ichinose102",     title: "Wonder Egg Priority méritait mieux…", titleEn: "Wonder Egg Priority Deserved Better…" },
  { file: "Minia-2-Mathart.png",  creator: "Mathart",         title: "Se faire de l'ARGENT quand on est JEUNE !", titleEn: "Making MONEY While You're YOUNG!" },
  { file: "Minia-6-Mathart.png",  creator: "Mathart",         title: "FAIS des ÉTUDES (et voilà pourquoi)", titleEn: "GO to UNIVERSITY (Here's Why)" },
  { file: "Minia-1-Steaal.png",   creator: "Steaal",          title: "L’homme retrouvé mort sur une plage… ce papier va vous glacer le sang", titleEn: "The Man Found Dead on a Beach… This Piece of Paper Will Chill You" },
  { file: "Minia-1-CharlieHaid.png", creator: "Charlie Haid", title: "Ce que le scroll fait vraiment à votre cerveau.", titleEn: "What Scrolling Really Does to Your Brain.", tag: "Entraînement" },
  { file: "Minia-1-CARTEUR.png", creator: "CARTEUR", title: "3 histoires VRAIES (et tragiques) cachées dans nos jeux vidéo ! (Elden Ring, RDR2, Man of Medan)", titleEn: "3 TRUE (and Tragic) Stories Hidden in Our Video Games! (Elden Ring, RDR2, Man of Medan)"},
  { file: "Minia-1-n3tm3tr1x.png", creator: "n3tm3tr1x", title: "How i Got TRAPPED in The Corrupted Lands" },
];

/* ============================================================
   📣 BANDE QUI DÉFILE EN HAUT : une phrase par ligne, dans l'ordre voulu.
   {price} devient ton prix (« 15 »), {views} tes vues (« +200K »).
   ============================================================ */
// Bilingue : { fr: "…", en: "…" } (une simple "phrase" s'affiche telle quelle dans les deux langues)
const BAND = [
  { fr: "Miniatures YouTube", en: "YouTube thumbnails" },
  { fr: "{price}€ la miniature", en: "€{price} per thumbnail" },
  { fr: "Retours illimités", en: "Unlimited revisions" },
  { fr: "Paiement PayPal", en: "PayPal payment" },
  { fr: "Modifs possibles après paiement", en: "Changes possible after payment" },
];

/* ============================================================
   💬 AVIS CLIENTS : copie un bloc { ... }, colle-le dans la liste.
   author = qui parle | from = chaîne / équipe (facultatif)
   avatar = lien de sa photo de profil (facultatif)
   text   = le message (\n pour passer à la ligne)
   extra  = petit autocollant en option (ex : "absolute cinema")
   ============================================================ */
// en: = traduction anglaise de l'avis (facultatif, sinon le texte français s'affiche)
const REVIEWS = [
  { author: "Lucas vr", from: "FireWriting", avatar: "https://cdn.discordapp.com/avatars/1333066144369606747/14d796f6d36240662631a42537844b6a.webp?size=128", text: "On aime beaucoup ton travail, c'est vraiment clean et tu as été très rapide.\nOn refera appel à toi\u00a0!", en: "We really like your work, it's really clean and you were very fast.\nWe'll be calling on you again!" },
  { author: "Tony Coiffeuille", avatar: "https://yt3.googleusercontent.com/Rg43ljW67VBzyDjTsbnXMK8y2NileyKDPdD3-mMst4KwuTQ18QRiTZuefAcRY1T_IWhgWh6i=s160-c-k-c0x00ffffff-no-rj", text: "C’est un miniamaker talentueux, très réactif et très à l’écoute, je le recommande vivement", en: "He is a talented thumbnail designer, very responsive and a great listener. I highly recommend him." },
  { author: "Berou", avatar: "https://yt3.googleusercontent.com/kxeSzbJ8f2RNMYvFy4uV1m97m19mTl03s4fKHrUiMK-N7Uk-PVIU3iyFRlv7NYhcrv6koe8y=s160-c-k-c0x00ffffff-no-rj", text: "Propre, rapide, tout a été respecté et les retours ont été rapides. Que demander de plus\u00a0?", en: "Clean, fast, everything was respected and revisions were quick. What more could you ask for?" },
];
