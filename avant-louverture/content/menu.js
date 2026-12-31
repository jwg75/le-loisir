// lait: true → il faut choisir un lait. gestes : ce qu'on fait au poste.
export const MENU = [
  { id: 'espresso', nom: 'Espresso', prix: 3.5, gestes: ['espresso'] },
  { id: 'allonge', nom: 'Allongé', prix: 3.75, gestes: ['espresso'] },
  { id: 'cortado', nom: 'Cortado', prix: 4.5, lait: true, gestes: ['espresso', 'lait'] },
  { id: 'flat', nom: 'Flat white', prix: 5, lait: true, gestes: ['espresso', 'lait'] },
  { id: 'cappuccino', nom: 'Cappuccino', prix: 5, lait: true, gestes: ['espresso', 'lait'] },
  { id: 'latte', nom: 'Latté', prix: 5.5, lait: true, gestes: ['espresso', 'lait'] },
  { id: 'filtre', nom: 'Filtre du jour', prix: 3.25, gestes: ['filtre'] },
  { id: 'croissant', nom: 'Croissant', prix: 3.75, gestes: [] },
  { id: 'croissant-amandes', nom: 'Croissant aux amandes', prix: 4.75, gestes: [] },
];
export const article = (id) => MENU.find((m) => m.id === id);
export const SUPPLEMENT = { '2 %': 0, avoine: 0.9, amande: 0.9 };
export const ligne = (o) => ({ ...o, prix: article(o.id).prix + (o.lait ? SUPPLEMENT[o.lait] : 0) });
export const enMots = (o) => `${article(o.id).nom.toLowerCase()}${o.lait ? ({ '2 %': ' au lait 2 %', avoine: ' au lait d’avoine', amande: ' au lait d’amande' })[o.lait] : ''}${o.emporter ? ' pour emporter' : ' pour ici'}`;

// Clientèle des journées suivantes : goûts habituels et manières de commander.
export const HABITUDES = {
  nadia: { commande: [{ id: 'latte', lait: 'avoine', emporter: false }], dit: ['Salut, toi. Je vais te prendre un latté au lait d’avoine, pour ici. J’ai besoin de m’asseoir.', 'La même affaire que d’habitude, s’il te plaît : latté avoine, pour ici. Quelle nuit.'] },
  rejean: { commande: [{ id: 'filtre', emporter: false }], dit: ['Un filtre, s’il vous plaît. Dans une vraie tasse, là, pas dans du carton.', 'Bon matin! Mon filtre, pis je vais prendre ma place.'] },
  sarah: { commande: [{ id: 'cortado', lait: '2 %', emporter: true }], dit: ['Salut! Un cortado pour emporter, lait ordinaire. Je suis comme… très en retard.', 'Hey! Je peux-tu avoir un cortado au lait ordinaire, pour emporter?'] },
  lucie: { commande: [{ id: 'cappuccino', lait: 'avoine', emporter: true }, { id: 'croissant-amandes', emporter: true }], dit: ['Attends, attends… oui! Un capuccino au lait d’avoine pour emporter, pis il te reste-tu des croissants aux amandes? Je vais t’en prendre un.', 'Vite vite vite : capuccino avoine pour emporter, un croissant aux amandes dans un sac. T’es une vraie soie.'] },
  helene: { commande: [{ id: 'allonge', emporter: false }], dit: ['Bonjour. Je voudrais un allongé, s’il vous plaît. Sur place.', 'Bonjour. Un allongé, je vous prie, je vais m’installer près de la fenêtre.'] },
  idriss: { commande: [{ id: 'espresso', emporter: false }], dit: ['Je ne travaille pas ce matin, je consomme. Un espresso, pour ici, et je te juge en silence.', 'Un espresso, s’il te plaît. J’ai trois heures de rédaction devant moi.'] },
  stephane: { commande: [{ id: 'flat', lait: '2 %', emporter: true }], dit: ['Tant qu’à être là, m’a te prendre un flat white au lait 2 %, pour emporter. J’suis parqué en double.'] },
};
