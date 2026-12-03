// Game data. Real dates and milestones; songs are open slots the player writes and names.
export const ERA_LOOKS = {
  1: { hair: 'curly', hairCol: '#e8c46a', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#d06a6a', top: 'dress', topCol: '#7fb0e8', topFin: 'satin', shoes: 'cowboy', shoeCol: '#6a3a1a' },
  2: { hair: 'curly', hairCol: '#e8c46a', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#d0505a', top: 'dress', topCol: '#e8c46a', topFin: 'sequin', shoes: 'cowboy', shoeCol: '#c8a050' },
  3: { hair: 'curly', hairCol: '#e0bc66', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#c0405a', top: 'gown', topCol: '#8a5ad0', topFin: 'satin', shoes: 'heels', shoeCol: '#e0d0f0' },
  4: { hair: 'long', bangs: true, hairCol: '#e0bc66', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#c01a2a', top: 'blouse', topCol: '#f4efe2', bottom: 'shorts', botCol: '#2a2a3a', botFin: 'matte', shoes: 'heels', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' },
  5: { hair: 'bob', bangs: true, hairCol: '#e8c86a', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#c01a2a', top: 'crop', topCol: '#ffffff', bottom: 'skirt', botCol: '#1a1a2a', botFin: 'gloss', shoes: 'heels', shoeCol: '#1a1a1a' },
  6: { hair: 'bob', hairCol: '#d8b45a', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#6a1020', top: 'bodysuit', topCol: '#1a1a1a', topFin: 'sequin', bottom: 'none', shoes: 'boots', shoeCol: '#111' },
  7: { hair: 'waves', bangs: true, hairCol: '#e0bc66', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#d06070', top: 'jacket', topCol: '#f0d8e8', topFin: 'matte', bottom: 'skirt', botCol: '#a8c8f0', shoes: 'boots', shoeCol: '#f0f0f0' },
  8: { hair: 'long', bangs: true, hairCol: '#e0bc66', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#c01a2a', top: 'bodysuit', topCol: '#c8a8f0', topFin: 'sequin', bottom: 'none', shoes: 'boots', shoeCol: '#c8a8f0' },
  9: { hair: 'waves', bangs: true, hairCol: '#e8a868', skin: '#efc3a4', eyes: '#3a6a9a', lips: '#e05a2a', top: 'bodysuit', topCol: '#ff8a3a', topFin: 'sequin', bottom: 'none', shoes: 'boots', shoeCol: '#ff8a3a' },
};

// Expected fan count over time (history curve) used for "fans vs history".
export const FAN_CURVE = [
  ['2006-01-01', 5e3], ['2006-10-24', 1.5e5], ['2007-12-31', 1.5e6], ['2008-11-11', 4e6], ['2010-02-01', 9e6], ['2010-10-25', 1.2e7],
  ['2012-10-22', 2.2e7], ['2014-10-27', 4e7], ['2016-02-15', 5e7], ['2017-11-10', 5.8e7], ['2019-08-23', 7e7], ['2020-12-11', 8.5e7],
  ['2023-03-17', 1.1e8], ['2024-12-08', 1.4e8], ['2025-10-13', 1.5e8],
];

// Real people who appear in her story (names only).
export const PEOPLE = {
  scott: { name: 'Scott Borchetta', role: 'Big Machine Records founder', look: { body: 'm', hair: 'short', hairCol: '#c8c0b0', skin: '#e5b08e', top: 'jacket', topCol: '#2a2a2a', bottom: 'jeans', shoes: 'boots', shoeCol: '#1a1a1a' } },
  nathan: { name: 'Nathan Chapman', role: 'Producer', look: { body: 'm', hair: 'short', hairCol: '#5a4030', skin: '#e5b08e', top: 'tee', topCol: '#4a6a8a', bottom: 'jeans', shoes: 'sneakers' } },
  liz: { name: 'Liz Rose', role: 'Co-writer', look: { hair: 'bob', hairCol: '#a06a3a', skin: '#f1c7a8', top: 'blouse', topCol: '#c87a5a', bottom: 'jeans', shoes: 'boots' } },
  max: { name: 'Max Martin', role: 'Producer', look: { body: 'm', hair: 'long', hairCol: '#3a2a20', skin: '#f1c7a8', top: 'tee', topCol: '#1a1a1a', bottom: 'jeans', shoes: 'sneakers', shoeCol: '#1a1a1a' } },
  jack: { name: 'Jack Antonoff', role: 'Producer', look: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#f1c7a8', top: 'tee', topCol: '#f2f2f2', bottom: 'jeans', shoes: 'sneakers', glasses: false } },
  aaron: { name: 'Aaron Dessner', role: 'Producer', look: { body: 'm', hair: 'waves', hairCol: '#4a3a2a', skin: '#f1c7a8', top: 'jacket', topCol: '#5a5040', topFin: 'matte', bottom: 'jeans', shoes: 'boots' } },
  host: { name: 'Radio host', role: 'Morning show', look: { body: 'm', hair: 'short', hairCol: '#2a1a10', skin: '#a8704b', top: 'hoodie', topCol: '#e84a5f', bottom: 'jeans', shoes: 'sneakers', phones: true } },
  exec: { name: 'Label executive', role: 'A&R', look: { hair: 'ponytail', hairCol: '#1a1410', skin: '#c98e66', top: 'suit', topCol: '#2a2a34', bottom: 'slacks', botCol: '#2a2a34', botFin: 'matte', shoes: 'heels', shoeCol: '#1a1a1a' } },
  manager: { name: 'Your manager', role: 'Manager', look: { body: 'm', hair: 'short', hairCol: '#3a2a1a', skin: '#8a5536', top: 'suit', topCol: '#3a4a6a', bottom: 'slacks', botCol: '#3a4a6a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a' } },
  director: { name: 'Director', role: 'Film director', look: { body: 'm', hair: 'short', hairCol: '#888', skin: '#e5b08e', top: 'jacket', topCol: '#5a4a3a', topFin: 'leather', bottom: 'jeans', shoes: 'boots', hat: 'cap', hatCol: '#1a1a1a' } },
  drake: { name: 'Drake', role: 'Rapper', look: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#b07a52', top: 'hoodie', topCol: '#1a1a1a', bottom: 'jeans', botCol: '#1a1a22', shoes: 'sneakers', shoeCol: '#f0f0f0' } },
  jay: { name: 'Jay-Z', role: 'Rapper', look: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#6a3f28', top: 'suit', topCol: '#1a1a1a', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a', glasses: true } },
  kelly: { name: 'Kelly Rowland', role: 'Bandmate', look: { hair: 'long', hairCol: '#1a1410', skin: '#7a4a30', top: 'dress', topCol: '#c8a050', topFin: 'satin', shoes: 'heels', shoeCol: '#c8a050' } },
  luian: { name: 'DJ Luian', role: 'Producer and label head', look: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#c98e66', top: 'tee', topCol: '#1a1a1a', bottom: 'jeans', shoes: 'sneakers', hat: 'cap', hatCol: '#1a1a1a' } },
  cardi: { name: 'Cardi B', role: 'Rapper', look: { hair: 'long', hairCol: '#e84a5f', skin: '#a8704b', top: 'bodysuit', topCol: '#e84a5f', topFin: 'sequin', bottom: 'none', shoes: 'heels', shoeCol: '#e84a5f' } },
  balvin: { name: 'J Balvin', role: 'Reggaeton star', look: { body: 'm', hair: 'short', hairCol: '#7aff9a', skin: '#e5b08e', top: 'hoodie', topCol: '#f2c14a', bottom: 'baggy', botCol: '#7a5aff', shoes: 'sneakers', shoeCol: '#fff' } },
  dre: { name: 'Dr. Dre', role: 'Producer and label head', look: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#6a3f28', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'jeans', botCol: '#1a1a22', shoes: 'sneakers', shoeCol: '#1a1a1a', glasses: true } },
  quincy: { name: 'Quincy Jones', role: 'Producer', look: { body: 'm', hair: 'buzz', hairCol: '#8a8a8a', skin: '#7a4a30', top: 'suit', topCol: '#3a2a4a', topFin: 'satin', bottom: 'slacks', botCol: '#2a2a2a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a', glasses: true } },
  porter: { name: 'Porter Wagoner', role: 'TV host and duet partner', look: { body: 'm', hair: 'short', hairCol: '#e8c46a', skin: '#f1c7a8', top: 'suit', topCol: '#4ab6ff', topFin: 'sequin', bottom: 'slacks', botCol: '#4ab6ff', botFin: 'sequin', shoes: 'cowboy', shoeCol: '#f0f0f0' } },
  wayne: { name: 'Lil Wayne', role: 'Rapper and label head', look: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#7a4a30', top: 'tee', topCol: '#f0f0f0', bottom: 'baggy', botCol: '#2a2a3a', shoes: 'sneakers', shoeCol: '#e84a5f', glasses: true } },
  kenny: { name: 'Kenny Rogers', role: 'Duet partner', look: { body: 'm', hair: 'short', hairCol: '#d8d0c8', skin: '#f1c7a8', top: 'jacket', topCol: '#f0ece2', topFin: 'satin', bottom: 'slacks', botCol: '#f0ece2', botFin: 'matte', shoes: 'boots', shoeCol: '#8a5a34' } },
  fan: { name: 'Fan', role: 'Fan', look: { hair: 'ponytail', hairCol: '#7a3b1b', skin: '#e5b08e', top: 'tee', topCol: '#ff7aa2', bottom: 'jeans', shoes: 'sneakers' } },
};

// Producers / co-writers by era. Unlocked when the chapter starts.
export const PRODUCERS = [
  { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
  { id: 'nathan', name: 'Nathan Chapman', cost: 15000, q: 8, speed: 1.2, from: 1, to: 4 },
  { id: 'max', name: 'Max Martin & Shellback', cost: 120000, q: 16, speed: 1.35, from: 4 },
  { id: 'jack', name: 'Jack Antonoff', cost: 90000, q: 14, speed: 1.3, from: 5 },
  { id: 'aaron', name: 'Aaron Dessner', cost: 80000, q: 15, speed: 1.25, from: 7 },
];
export const COWRITERS = [
  { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
  { id: 'liz', name: 'Liz Rose', q: 6, speed: 1.35, from: 1, to: 3 },
  { id: 'max', name: 'Max Martin', q: 9, speed: 1.3, from: 4, to: 6 },
  { id: 'jack', name: 'Jack Antonoff', q: 8, speed: 1.3, from: 5 },
  { id: 'aaron', name: 'Aaron Dessner', q: 8, speed: 1.25, from: 7 },
  { id: 'william', name: 'William Bowery (pen name)', q: 7, speed: 1.15, from: 7, to: 7 },
];
