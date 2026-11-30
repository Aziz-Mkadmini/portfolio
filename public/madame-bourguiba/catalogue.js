/* Madame Bourguiba — catalogue des robes, partagé par la boutique (index.html) et l'admin (admin.html).
   Pour ajouter une robe : une entrée dans OWN, sa catégorie, et ses photos portées NN-portee-K.jpg. */
(() => {
/* ---------- vos propres robes (une image par robe, dossier robes/) ----------
   src   : la robe détourée sur son cintre (PNG/WebP transparent, recadrée au plus juste)
   w, h  : taille de l'image en px ; hook : x du haut du crochet dans l'image
   len   : longueur sur le portant en px de scène (≈465 pour une robe longue, ≈360 pour une mini)
   slot  : place occupée sur le portant (1 = comme les robes de démonstration)
   model : photo portée (facultative) */
const OWN = window.PERLE_ROBES = [
  { src: 'robes/01-face.webp', w: 1156, h: 2479, hook: 571, len: 522, slot: 2.4, model: 'robes/01-portee.jpg',
    side: { src: 'robes/01-profil.webp', w: 1134, h: 2510, hook: 572 },
    d: ['Nuit Dorée', 300, 'Or et argent',
        "Un ensemble deux pièces brodé de sequins or et argent : haut à manches bouffantes et jupe fendue à traîne. La tenue des grandes soirées.",
        "Haut court et jupe longue en tulle entièrement brodé, fente sur le devant. Taille normalement ; retouches légères possibles."] },
  { src: 'robes/02-face.webp', w: 1016, h: 1531, hook: 503, len: 522, slot: 3.4, model: 'robes/02-portee.jpg',
    side: { src: 'robes/02-profil.webp', w: 926, h: 1642, hook: 592 },
    d: ['Arabian Princess', 340, 'Or',
        "Une robe de bal dorée aux épaules dénudées, brodée de branches de sequins et de perles, avec une longue traîne. Une allure de princesse.",
        "Bustier ajusté, jupe ample en tulle brodé, traîne longue. Taille normalement ; retouches légères possibles."] },
  { src: 'robes/03-face.webp', w: 702, h: 1172, hook: 338, len: 522, slot: 2.8, model: 'robes/03-portee.jpg',
    side: { src: 'robes/03-profil.webp', w: 624, h: 1168, hook: 331 },
    d: ['Aura', 440, 'Blanc scintillant',
        "Une robe de mariée bustier à baleines apparentes, jupe de bal en tulle pailleté et cape de dentelle. Lumineuse à chaque pas.",
        "Bustier corseté, jupe très ample en tulle brodé de sequins, cape en dentelle. Taille selon votre tour de poitrine ; retouches possibles."] },
  { src: 'robes/04-face.webp', w: 941, h: 1641, hook: 440, len: 522, slot: 2.8, model: 'robes/04-portee.jpg', cat: 'mariage',
    side: { src: 'robes/04-profil.webp', w: 941, h: 1633, hook: 610 },
    d: ['Cristal', 470, 'Blanc floral',
        "Une robe de mariée couverte de fleurs en relief, épaules dénudées et manches longues, bustier à baleines et longue traîne. Un jardin de cristal.",
        "Bustier corseté transparent, manches longues fleuries, jupe ample brodée de fleurs 3D, traîne longue. Taille selon votre tour de poitrine ; retouches possibles."] },
  { src: 'robes/05-face.webp', w: 1016, h: 1521, hook: 500, len: 522, slot: 3.2, model: 'robes/05-portee.jpg', cat: 'outiya',
    side: { src: 'robes/05-profil.webp', w: 1015, h: 1514, hook: 665 },
    d: ['New Collection', 370, 'Or et vert',
        "Un ensemble deux pièces doré rehaussé de perles vertes : haut à manches bouffantes et jupe fendue à longue traîne. La pièce phare de la nouvelle collection.",
        "Haut court brodé, jupe longue entièrement perlée avec fente sur le devant et traîne. Taille normalement ; retouches légères possibles."] },
  { src: 'robes/08-face.webp', w: 941, h: 1656, hook: 466, len: 522, slot: 2.8, model: 'robes/08-portee.jpg', cat: 'mariage',
    side: { src: 'robes/08-profil.webp', w: 1024, h: 1521, hook: 715 },
    d: ['The Dreamy Dress', 460, 'Blanc dentelle',
        "Une robe de mariée en dentelle brodée, épaules dénudées et manches longues transparentes, bustier à baleines et longue traîne. Un rêve en blanc.",
        "Bustier corseté, manches longues en dentelle, jupe ample brodée de fleurs et de perles, traîne longue. Taille selon votre tour de poitrine ; retouches possibles."] },
  { src: 'robes/07-face.webp', w: 921, h: 1649, hook: 440, len: 522, slot: 3.0, model: 'robes/07-portee.jpg', cat: 'outiya',
    side: { src: 'robes/07-profil.webp', w: 1007, h: 1518, hook: 625 },
    d: ['Skyline', 360, 'Turquoise',
        "Un ensemble deux pièces turquoise brodé de perles nacrées et d'arabesques argentées : haut à manches bouffantes et jupe fendue à traîne. Couleur ciel d'été.",
        "Haut court brodé, jupe longue entièrement pailletée avec fente sur le devant et traîne. Taille normalement ; retouches légères possibles."] },
  { src: 'robes/06-face.webp', w: 941, h: 1639, hook: 483, len: 522, slot: 3.0, model: 'robes/06-portee.jpg', cat: 'mariage',
    side: { src: 'robes/06-profil.webp', w: 941, h: 1657, hook: 675 },
    d: ['New Dress', 440, 'Blanc dentelle',
        "Une robe de mariée en dentelle fleurie, manches longues transparentes, bustier à baleines et long voile brodé. Romantique de la tête aux pieds.",
        "Bustier corseté, manches longues en dentelle, jupe ample brodée et traîne, voile assorti. Taille selon votre tour de poitrine ; retouches possibles."] },
  { src: 'robes/09-face.webp', w: 937, h: 1656, hook: 440, len: 522, slot: 3.0, model: 'robes/09-portee.jpg', cat: 'outiya',
    side: { src: 'robes/09-profil.webp', w: 923, h: 1651, hook: 609 },
    d: ['Golden Album', 360, 'Or',
        "Un ensemble deux pièces tout en or : haut croisé épaules dénudées à manches bouffantes et jupe fendue brodée de chevrons dorés, avec traîne.",
        "Haut court drapé et brodé, jupe longue en tulle pailleté avec fente sur le devant et traîne. Taille normalement ; retouches légères possibles."] }
];
// catégories : 'outiya' ou 'mariage'
OWN[0].cat = 'outiya';   // Nuit Dorée
OWN[1].cat = 'outiya';   // Arabian Princess
OWN[2].cat = 'mariage';  // Aura
const CATS = window.PERLE_CATS = {
  mariage: { label: 'Mariage', idle: 'Trouvez votre robe de mariée.' },
  outiya:  { label: 'Outiya',  idle: 'Trouvez votre outiya.' }
};
// photos portées : robes/NN-portee-1.jpg, -2.jpg… (NPHOTO = combien par robe, FIRST = celle à montrer d'abord)
const NPHOTO = { '01': 2, '02': 3, '03': 2, '04': 3, '05': 3, '06': 2, '07': 3, '08': 2, '09': 2 };
const FIRST = { '04': 2, '05': 3 };
OWN.forEach(o => {
  const num = (o.src.match(/robes\/(\d+)-/) || [])[1], n = NPHOTO[num] || 0, f = FIRST[num] || 1;
  const order = [f, ...Array.from({ length: n }, (_, k) => k + 1).filter(k => k !== f)];
  o.id = num;  // identifiant de la robe (01, 02…), utilisé pour les réservations
  o.photos = n ? order.map(k => `robes/${num}-portee-${k}.jpg`) : (o.model ? [o.model] : []);
});
})();
