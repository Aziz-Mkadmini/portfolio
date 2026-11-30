/* Madame Bourguiba — réglages du site.
   Tant que supabaseUrl et supabaseAnonKey sont vides, le site tourne en MODE DÉMO :
   les réservations restent dans le navigateur (pratique pour tester, mais invisibles ailleurs).
   Collez ici les deux valeurs de votre projet Supabase (Project Settings > API) pour passer en vrai.

   ⚠ Tout ce qui est marqué « À VÉRIFIER » est un exemple : remplacez-le par vos vraies informations. */
window.PERLE_CONFIG = {
  supabaseUrl: '',        // ex. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: '',    // la clé « anon public » (elle peut être publique, la sécurité est dans la base)
  rentalDays: 1,          // durée d'une location, en jours (1 = à la journée)
  currency: 'DT',

  // ---------- la boutique (panneau Contact, bouton WhatsApp, mentions légales) ----------
  boutique: {
    nom: 'Madame Bourguiba',
    adresse: 'Immeuble l’Alexandrin, Mégrine Coteaux',      // À VÉRIFIER
    ville: 'Mégrine, Tunis',
    telephones: ['26 574 348', '22 574 345'],               // À VÉRIFIER
    whatsapp: '21626574348',                                // À VÉRIFIER — indicatif 216 + numéro, sans espaces
    instagram: 'madame_bourguiba',
    horaires: [                                             // À VÉRIFIER
      ['Lundi – Samedi', '10h – 19h'],
      ['Dimanche', 'Sur rendez-vous']
    ],
    carte: 'Immeuble l’Alexandrin, Mégrine Coteaux, Tunisie' // recherche utilisée pour le plan Google Maps
  },

  // ---------- rendez-vous d'essayage ----------
  essayage: {
    jours: [1, 2, 3, 4, 5, 6],   // 0 = dimanche, 1 = lundi … 6 = samedi
    debut: 10, fin: 19,          // premier et dernier créneau possibles (heures)
    pas: 60,                     // durée d'un créneau, en minutes
    maxRobes: 3                  // robes à essayer par rendez-vous
  },

  // ---------- accessoires proposés avec une robe (prix en DT, à la journée) ----------
  accessoires: [                 // À VÉRIFIER
    { id: 'couronne', nom: 'Couronne', prix: 60 },
    { id: 'voile', nom: 'Voile', prix: 50 },
    { id: 'bijoux', nom: 'Parure de bijoux', prix: 40 },
    { id: 'jupon', nom: 'Jupon', prix: 20 }
  ],

  // ---------- conditions de location (panneau « Conditions ») ----------
  conditions: [                  // À VÉRIFIER — adaptez à vos vraies règles
    ['Réservation', 'Votre demande est confirmée par la boutique par téléphone ou WhatsApp. Un acompte de 30 % bloque la date.'],
    ['Caution', 'Une caution (pièce d’identité ou chèque) est demandée au retrait de la robe et rendue au retour.'],
    ['Retrait et retour', 'La robe se récupère la veille de l’événement à partir de 16h et se rend le lendemain avant 12h.'],
    ['Retouches', 'Les retouches légères (ourlet, bretelles, ajustement) sont incluses. Aucune coupe du tissu.'],
    ['Pressing', 'Le nettoyage professionnel est inclus dans le prix. Merci de ne pas laver la robe vous-même.'],
    ['Retard', 'Chaque jour de retard est facturé 20 % du prix de location.'],
    ['Dégâts', 'Une tache ou une déchirure importante est facturée selon la réparation, ou retenue sur la caution.'],
    ['Annulation', 'L’acompte est remboursé jusqu’à 15 jours avant la date. Après, il reste acquis à la boutique.']
  ]
};
