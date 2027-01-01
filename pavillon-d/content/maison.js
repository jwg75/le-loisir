// Le plan modifiable de la maison. Unités : mètres. z négatif = vers l'avenue, façade en z = 0, x positif = jardin bas.
// Tout en découle : murs, collisions, chemins, caméra et plan de contrôle (plan.html). Corriger une pièce ici suffit.
// confiance : documente | photo | deduit | fictif. Ce n'est pas un relevé : les dimensions sont des interprétations.
export const ETAGE = 3.5;
export const PIECES = [
  // id, nom, bloc, [x0, z0, x1, z1], y, hauteur, revêtements, confiance, source
  { id: 'hall', nom: 'Entrée', bloc: 'rdc', r: [-2.2, 0, 2.2, 11], y: 0, h: 3.3, mur: 'boiserie', sol: 'parquet', plafond: 'creme', cage: 1, confiance: 'deduit', source: 'Porte et perron visibles (événements, p. 4). Place du bureau inconnue.' },
  { id: 'salon', nom: 'Le Grand Salon', bloc: 'rdc', r: [2.2, 0, 8, 7], y: 0, h: 3.3, mur: 'noyer', sol: 'moquetteBrune', plafond: 'nuages', confiance: 'photo', source: 'HP-hotel-restaurant-room : rideaux rouges, miroir, chaises à franges, lustre à fleurs.' },
  { id: 'bibliotheque', nom: 'La bibliothèque', bloc: 'rdc', r: [-8, 0, -2.2, 6], y: 0, h: 3.3, mur: 'noyer', sol: 'parquet', plafond: 'creme', confiance: 'deduit', source: 'Boiseries, oiseaux encadrés et cheminée décrits dans la brochure.' },
  { id: 'office', nom: 'L’office', bloc: 'rdc', r: [2.2, 7, 8, 11], y: 0, h: 3.3, mur: 'carreauxBlancs', sol: 'tomette', plafond: 'creme', confiance: 'fictif', source: 'Aménagement de service inventé.' },
  { id: 'vestiaire', nom: 'Salle du personnel', bloc: 'rdc', r: [-8, 6, -2.2, 11], y: 0, h: 3.3, mur: 'platre', sol: 'tomette', plafond: 'creme', confiance: 'fictif', source: 'Aménagement de service inventé.' },
  { id: 'palier1', nom: 'Premier étage', bloc: 'cage', r: [-2.2, 0, 2.2, 11], y: 3.5, h: 3.3, mur: 'boiserie', sol: 'moquetteRouge', plafond: 'creme', cage: 1, confiance: 'deduit', source: 'Rangées de fenêtres superposées. Distribution provisoire.' },
  { id: 'suite1', nom: 'Danse Pacifique', numero: 1, bloc: 'n1', r: [-8, 0, -2.2, 8], y: 3.5, h: 3.3, mur: 'velours1', sol: 'camelia', plafond: 'rouge', confiance: 'photo', source: 'Florine-6, DANSE-PACIFIQUE-3 : paravent laqué, lampes jumelles.' },
  { id: 'suite2', nom: 'Grand Tralala', numero: 2, bloc: 'n1', r: [2.2, 0, 8, 6.2], y: 3.5, h: 3.3, mur: 'cramoisi', sol: 'camelia', plafond: 'fleuri', confiance: 'photo', source: 'GRAND-TRALALA-1 : deux fauteuils sous un miroir doré.' },
  { id: 'bain2', nom: 'Salle de bain', bloc: 'n1', r: [2.2, 6.2, 8, 9], y: 3.5, h: 3.3, mur: 'platre', sol: 'damier', plafond: 'creme', confiance: 'photo', source: 'Visible par la porte, suite 2.' },
  { id: 'palier2', nom: 'Deuxième étage', bloc: 'cage', r: [-2.2, 0, 2.2, 11], y: 7, h: 3.3, mur: 'boiserie', sol: 'moquetteRouge', plafond: 'creme', cage: 1, spirale: 1, confiance: 'deduit', source: 'Distribution provisoire.' },
  { id: 'suite3', nom: 'Lazy Leopardesses', numero: 3, bloc: 'n2', r: [-8, 0, -2.2, 6.2], y: 7, h: 3.3, mur: 'leopard', sol: 'moquetteRouge', plafond: 'sombre', confiance: 'photo', source: 'LAZY-LEOPARDESSES-1. Surface : 35 ou 45 m² selon les pages, 35 retenus.' },
  { id: 'suite4', nom: 'Jardin sur le Nil', numero: 4, bloc: 'n2', r: [2.2, 0, 8, 6.2], y: 7, h: 3.3, mur: 'feuillage', sol: 'tacheteRose', plafond: 'feuillage', confiance: 'photo', source: 'Florine-1, 3-1, 4-1, 7 : frise de feuilles, treillage vert d’eau, palmiers, rotin.' },
  { id: 'bain4', nom: 'Salle de bain', bloc: 'n2', r: [2.2, 6.2, 8, 9], y: 7, h: 3.3, mur: 'platre', sol: 'pierre', plafond: 'creme', confiance: 'photo', source: 'Florine-1 : baignoire en écailles vertes, doubles portes blanches.' },
  { id: 'suite5', nom: 'Les Folies du Ciel', numero: 5, bloc: 'n3', r: [-7, 0, 7, 9], y: 10.5, h: 3.9, mur: 'bordeaux', sol: 'rouille', plafond: null, spirale: 1, confiance: 'photo', source: 'Florine-2-6, LES-FOLIES-DU-CIEL-3 : ouverture ronde, garde-corps, poutres rouges, verrière.' },
  { id: 'hallbas', nom: 'Vers le bar', bloc: 'sous', r: [-2.2, 4, 2.2, 11], y: -3.5, h: 3.3, mur: 'bordeaux', sol: 'parquet', plafond: 'sombre', cage: 1, confiance: 'fictif', source: 'Liaison intérieure inventée.' },
  { id: 'bar', nom: 'Le Très Particulier', bloc: 'sous', r: [2.2, 1, 8, 11], y: -3.5, h: 3.1, mur: 'noyer', sol: 'tacheteRouge', plafond: 'laque', confiance: 'photo', source: 'HP-hotel-bar : arrière-bar ambré, plafond laqué, fauteuils rouges.' },
  { id: 'verriere', nom: 'La verrière', bloc: 'sous', r: [8, 2, 13, 10], y: -3.5, h: 3.1, mur: null, sol: 'damier', plafond: null, confiance: 'photo', source: 'bar_page05 : damier, armature noire, palmiers.' },
  { id: 'chezmoi', nom: 'Chez moi', bloc: 'appart', r: [100, 0, 105.4, 4.6], y: 0, h: 2.7, mur: 'platreBleu', sol: 'parquet', plafond: 'creme', confiance: 'fictif', source: 'Appartement inventé.' },
];
/** Ouvertures : [id, type, axe du mur, x, z, y du sol, largeur, hauteur, allège]. axe 'x' = mur perpendiculaire à x. */
export const OUVERTURES = [
  ['entree', 'porte', 'z', 0, 0, 0, 1.5, 2.5, 0], ['salon', 'rideau', 'x', 2.2, 3.4, 0, 1.5, 2.5, 0], ['biblio', 'arche', 'x', -2.2, 4.9, 0, 1.2, 2.4, 0], ['office', 'battante', 'z', 5, 7, 0, 1.1, 2.2, 0], ['perso', 'arche', 'z', -5.2, 6, 0, 1, 2.2, 0],
  ...[0, 3.5, 7].flatMap((y) => [3.9, 6.4, -6.4, -3.9].map((x, i) => [`f${y}${i}`, 'fenetre', 'z', x, 0, y, 1.1, 1.85, 0.55])), ['f1c', 'fenetre', 'z', 0, 0, 3.5, 1.1, 1.85, 0.55], ['f2c', 'fenetre', 'z', 0, 0, 7, 1.1, 1.85, 0.55],
  ['s1', 'suite', 'x', -2.2, 5.3, 3.5, 1, 2.15, 0], ['s2', 'suite', 'x', 2.2, 5.3, 3.5, 1, 2.15, 0], ['b2', 'arche', 'z', 6.4, 6.2, 3.5, 1, 2.2, 0], ['s3', 'suite', 'x', -2.2, 5.3, 7, 1, 2.15, 0], ['s4', 'suite', 'x', 2.2, 5.3, 7, 1, 2.15, 0], ['b4', 'arche', 'z', 5.2, 6.2, 7, 1.4, 2.3, 0],
  ['fb2', 'fenetre', 'x', 8, 7.6, 3.5, 1, 1.6, 0.8], ['fb4', 'fenetre', 'x', 8, 7.6, 7, 1, 1.6, 0.8],
  ['bar', 'rideau', 'x', 2.2, 5.3, -3.5, 1.2, 2.2, 0], ['verriere', 'rideau', 'x', 8, 6, -3.5, 2, 2.5, 0], ['jardinbas', 'arche', 'x', 13, 6, -3.5, 1.3, 2.3, 0], ['chez', 'fenetre', 'z', 103.4, 0, 0, 1.4, 1.5, 0.8],
];
/** Sols où l'on marche. y seul = plat ; [y0, y1] = rampe le long de z. */
const volee = (k) => [[0.25, 6.6, 2.1, 10, k, k + 1.75], [-2.1, 6.6, -0.25, 10, k + 3.5, k + 1.75], [-2.1, 10, 2.1, 11, k + 1.75]];
export const SOLS = [
  [-26, -53, 30, -44, 0], [-1.9, -44, 1.9, -28, 0], [-13, -28, 9.3, 0, 0], [9.3, -28, 13, -6.2, 0], [9.6, -6.2, 11.9, 1, 0, -3.5], [8, 1, 27, 2, -3.5], [13, 2, 27, 14, -3.5],
  ...PIECES.filter((p) => !p.cage).map((p) => [...p.r, p.y]), ...[0, 3.5, 7].map((y) => [-2.2, 0, 2.2, 6.6, y]), [-2.2, 4, 2.2, 6.6, -3.5], ...volee(-3.5), ...volee(0), ...volee(3.5),
];
export const SPIRALE = { x: 0, z: 2, r0: 0.24, r1: 1.28, y0: 7, y1: 10.5, a0: 0, tours: 1.25 }; // a0 : on monte du côté +z, on sort en haut vers +x
/** Obstacles fixes [x0, z0, x1, z1, y0, y1]. Les meubles s'y ajoutent à la construction. */
export const OBSTACLES = [
  [-0.25, 6.6, 0.25, 10, -4, 10.4], [0.25, 6.55, 2.2, 6.7, 7, 8.2], [-2.2, 6.55, -0.25, 6.7, -3.5, -2.3],
  [-26, -53.5, 30, -52.9, 0, 3], [-26, -44.1, -1.7, -43.5, 0, 4], [1.7, -44.1, 30, -43.5, 0, 4], [-13, -28.3, -1.5, -27.8, 0, 4], [1.5, -28.3, 13, -27.8, 0, 4],
  [-13, -0.25, -0.78, 0.1, -3.6, 10], [0.78, -0.25, 9.3, 0.1, 0, 10], [9.2, -6.2, 9.6, 0, -1, 1.2], [11.9, -6.2, 13, -6, 0, 1.2],
];
/** Graphe de circulation. */
const P = {
  avO: [-22, -47], av1: [-9, -46.5], av2: [0, -46.5], av3: [12, -47], cine: [24, -47], pas1: [0, -43], pas2: [0, -29], jN: [0, -25], jN2: [0, -19.4], jO1: [-6, -20], jO1b: [-8.6, -19.6], jO2: [-7.6, -12.6], jO2b: [-6.6, -7.75], jC1: [0, -17], jC2: [0, -7.4], jE0: [5, -19.1], jE1: [7, -20], jE2: [8, -10], jE2b: [5.9, -7.2], jE2a: [6.3, -9.9], jE3: [10.75, -7.5], jS: [0, -2.2], eb: [10.75, 1.5, -3.5], jb1: [15, 1.6, -3.5], jb2: [15.5, 6, -3.5], jb3: [22, 7, -3.5],
  ent: [0, 1, 0], ac1: [-1.7, 4.15, 0], ac: [-1.75, 2.7, 0], h1: [0.6, 3.4, 0], h2: [0, 5.2, 0], sal0: [3, 3.4, 0], sal1: [5, 3.6, 0], sal2: [5, 6.3, 0], off: [5, 8.4, 0], bib: [-3, 4.9, 0], bib2: [-5.2, 4.6, 0], per: [-5.2, 7.6, 0],
  ...Object.fromEntries([-3.5, 0, 3.5].flatMap((k) => [[`a${k}`, [1.15, 6.4, k]], [`b${k}`, [1.15, 10.4, k + 1.75]], [`c${k}`, [-1.15, 10.4, k + 1.75]], [`d${k}`, [-1.15, 6.3, k + 3.5]]])),
  p1: [0, 5.3, 3.5], p2: [0, 5.3, 7], ps: [0, 5.3, -3.5], s1: [-3.3, 5.3, 3.5], s2: [3.3, 5.3, 3.5], s3: [-3.3, 5.3, 7], s4: [3.3, 5.3, 7], s4b: [5, 4.6, 7], barE: [3.2, 5.3, -3.5], barC: [5, 5.6, -3.5], barD: [7.55, 6.4, -3.5], barS: [7.5, 9.6, -3.5], barP: [5, 9.75, -3.5], ver: [10.5, 6, -3.5], verS: [12.6, 6, -3.5],
};
const S = SPIRALE; for (let i = 0; i <= 10; i++) { const a = S.a0 + (i / 10) * S.tours * Math.PI * 2, r = 0.85; P['v' + i] = [S.x + Math.sin(a) * r, S.z + Math.cos(a) * r, S.y0 + (i / 10) * 3.5]; } P.vb = [0, 3.7, 7]; P.vh = [1.9, 2, 10.5]; P.s5 = [3.2, 4.2, 10.5];
export const NOEUDS = P;
export const LIENS = 'avO av1 av2 av3 cine|av2 pas1 pas2 jN jN2 jC1 jC2 jS ent h1 h2|jN2 jO1 jO1b jO2 jO2b jC2|jN2 jE0 jE1 jE2 jE2a jE2b jC2|jE2 jE3 eb jb1 jb2 jb3|h1 sal0 sal1 sal2 off|h2 bib bib2 per|h2 a0 b0 c0 d0 p1 a3.5 b3.5 c3.5 d3.5 p2|h2 d-3.5 c-3.5 b-3.5 a-3.5 ps barE barC barD ver verS jb2|barD barS barP|p1 s1|p1 s2|p2 s3|p2 s4 s4b|h2 ac1 ac|p2 vb v0 v1 v2 v3 v4 v5 v6 v7 v8 v9 v10 vh s5'.split('|').map((l) => l.split(' '));
