// Costume acts for the Legends' real tours, styled after what they wore on those tours.
// Each act has a base look and color variants. The game picks one each night, or you do before the show.
// Only clothes and hats change; the artist's face, hair and build stay their own unless an act says otherwise.
const act = (name, look, variants) => ({ name, look, variants: variants.map(([v, o]) => ({ name: v, look: o })) });
const two = (top, bottom) => ({ top, bottom }); // a top and bottom set
const BS = (col, fin = 'sequin', shoes = 'boots') => ({ top: 'bodysuit', topCol: col, topFin: fin, bottom: 'none', shoes, shoeCol: col });
const GOWN = (col, fin = 'satin') => ({ top: 'gown', topCol: col, topFin: fin, bottom: 'none', shoes: 'heels', shoeCol: col });
const DRESS = (col, fin = 'sequin', shoes = 'boots') => ({ top: 'dress', topCol: col, topFin: fin, bottom: 'none', shoes, shoeCol: shoes === 'cowboy' ? '#6a3a1a' : col });
const cols = list => list.map(([n, c]) => [n, { topCol: c, shoeCol: c }]);

export const TOUR_LOOKS = {
  // ---------- Taylor Swift ----------
  fearlesstour: [
    act('Marching band jacket', { ...two('jacket', 'shorts'), topCol: '#f4efe2', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'none' }, [['White & gold', {}], ['Red', { topCol: '#c8102e' }]]),
    act('Sparkly fringe dress', DRESS('#e8c46a', 'sequin', 'cowboy'), cols([['Gold', '#e8c46a'], ['Silver', '#d0d4e0'], ['Black', '#1a1a1a']])),
    act('Fairytale ballgown', GOWN('#f8f4ea'), cols([['Ivory', '#f8f4ea'], ['Blush', '#f4c8d0']])),
    act('Sundress and boots', DRESS('#7fb0e8', 'satin', 'cowboy'), [['Blue', { topCol: '#7fb0e8' }], ['White', { topCol: '#ffffff' }], ['Yellow', { topCol: '#f2d04a' }]]),
  ],
  snwt: [
    act('Golden opening gown', GOWN('#e8c46a', 'sequin'), cols([['Gold', '#e8c46a'], ['Champagne', '#efd9a8']])),
    act('Purple ballgown', GOWN('#8a5ad0'), cols([['Purple', '#8a5ad0'], ['Lilac', '#c8a8f0']])),
    act('Sparkly mini dress', DRESS('#c8a8f0', 'sequin', 'heels'), cols([['Lavender', '#c8a8f0'], ['Silver', '#d0d4e0'], ['Red', '#c8102e']])),
    act('White wedding gown', GOWN('#ffffff'), [['White', {}]]),
    act('Acoustic sundress', DRESS('#f4efe2', 'matte', 'cowboy'), cols([['Cream', '#f4efe2'], ['Sky blue', '#a8c8f0']])),
  ],
  redtour: [
    act('Red coat and fedora', { ...two('jacket', 'shorts'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a1a1a', shoes: 'heels', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' }, [['Red', {}], ['Black', { topCol: '#1a1a1a' }]]),
    act('Ringmaster', { ...two('jacket', 'shorts'), topCol: '#a8001a', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' }, [['Red tails', {}]]),
    act('Striped tee and shorts', { ...two('tee', 'shorts'), topCol: '#f4efe2', topFin: 'matte', botCol: '#1a1a2a', shoes: 'heels', shoeCol: '#c8102e', hat: 'none' }, [['Navy stripes', {}], ['Red stripes', { topCol: '#ffe8e8' }]]),
    act('Sparkle dress', DRESS('#c8102e', 'sequin', 'heels'), cols([['Red', '#c8102e'], ['Gold', '#e8c46a'], ['White', '#f4efe2']])),
    act('White ballgown', GOWN('#f8f4ea'), [['Ivory', {}]]),
  ],
  '1989tour': [
    act('Silver two-piece', { ...two('crop', 'skirt'), topCol: '#d0d4e0', topFin: 'sequin', botCol: '#d0d4e0', shoes: 'boots', shoeCol: '#d0d4e0', hat: 'none' }, [['Silver', {}], ['Gold', { topCol: '#e8c46a', botCol: '#e8c46a', shoeCol: '#e8c46a' }]]),
    act('Neon set', { ...two('crop', 'skirt'), topCol: '#ff7aa2', topFin: 'gloss', botCol: '#ff7aa2', shoes: 'heels', shoeCol: '#ff7aa2' }, [['Pink', {}], ['Blue', { topCol: '#4ab6ff', botCol: '#4ab6ff', shoeCol: '#4ab6ff' }], ['Green', { topCol: '#5ee6a0', botCol: '#5ee6a0', shoeCol: '#5ee6a0' }]]),
    act('Glitter bodysuit', BS('#c8a8f0'), cols([['Lilac', '#c8a8f0'], ['Black', '#1a1a1a']])),
    act('Leather jacket and skirt', { ...two('jacket', 'skirt'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
    act('Fringe finale', DRESS('#ff8a3a', 'sequin', 'boots'), cols([['Orange', '#ff8a3a'], ['Gold', '#e8c46a']])),
  ],
  reptour: [
    act('Snake bodysuit', BS('#1a1a1a'), [['Black & green', { topCol: '#1a3a2a' }], ['Black & red', { topCol: '#3a0a10' }], ['All black', { topCol: '#1a1a1a' }]]),
    act('Hooded robe', { top: 'hoodie', topCol: '#1a1a1a', topFin: 'satin', bottom: 'shorts', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
    act('Red sequin bodysuit', BS('#c8102e'), cols([['Red', '#c8102e'], ['Burgundy', '#6a1020']])),
    act('Black and gold bodysuit', BS('#2a2416'), cols([['Black & gold', '#2a2416'], ['Gold', '#c8a050']])),
  ],
  erastour: [
    act('Lover bodysuit', BS('#ff9ac8'), cols([['Pink & blue', '#ff9ac8'], ['Purple', '#9a7aff'], ['Gold', '#e8c46a'], ['Blue tassels', '#6ab0ff'], ['Pink', '#ff7aa2']])),
    act('Fearless fringe dress', DRESS('#e8c46a', 'sequin', 'boots'), cols([['Gold', '#e8c46a'], ['Silver', '#d0d4e0'], ['Black & gold', '#3a3020']])),
    act('evermore gown', GOWN('#d8b44a', 'matte'), cols([['Mustard', '#d8b44a'], ['Green', '#5a8a5a'], ['Purple', '#8a5ad0'], ['Burgundy', '#7a1a2a']])),
    act('Reputation snake jumpsuit', BS('#1a1a1a'), [['Black & red', { topCol: '#3a0a10' }], ['Black', { topCol: '#1a1a1a' }]]),
    act('Speak Now ballgown', GOWN('#8a5ad0'), cols([['Purple', '#8a5ad0'], ['Pink', '#ff9ac8'], ['Gold', '#e8c46a'], ['Silver', '#d0d4e0'], ['Blue', '#6a8ad8']])),
    act('Red shirt and fedora', { ...two('tee', 'shorts'), topCol: '#f4efe2', topFin: 'matte', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' }, [['Slogan tee', {}], ['Red sequin', { topCol: '#c8102e', topFin: 'sequin' }], ['Black sequin', { topCol: '#1a1a1a', topFin: 'sequin' }]]),
    act('folklore dress', DRESS('#f4efe2', 'matte', 'heels'), cols([['Cream', '#f4efe2'], ['Purple', '#b49ad8'], ['Green', '#8ab48a'], ['Pink', '#f0b8c8']])),
    act('1989 two-piece', { ...two('crop', 'skirt'), topCol: '#ff7aa2', topFin: 'sequin', botCol: '#ff7aa2', shoes: 'boots', shoeCol: '#ff7aa2' }, [['Pink', {}], ['Orange', { topCol: '#ff8a3a', botCol: '#ff8a3a', shoeCol: '#ff8a3a' }], ['Yellow', { topCol: '#f2d04a', botCol: '#f2d04a', shoeCol: '#f2d04a' }], ['Green', { topCol: '#5ee6a0', botCol: '#5ee6a0', shoeCol: '#5ee6a0' }], ['Blue', { topCol: '#4ab6ff', botCol: '#4ab6ff', shoeCol: '#4ab6ff' }]]),
    act('Tortured Poets white gown', GOWN('#f8f4ea'), [['White', {}], ['Graphite', { topCol: '#4a4a52' }]]),
    act('Surprise songs dress', DRESS('#ff9ac8', 'sequin', 'boots'), cols([['Pink', '#ff9ac8'], ['Blue', '#6ab0ff'], ['Green', '#5ee6a0'], ['Orange', '#ff8a3a'], ['Sunset', '#ff6a5a']])),
    act('Midnights shirt dress', BS('#1a2a5a'), cols([['Navy', '#1a2a5a'], ['Purple', '#5a3a9a'], ['Pink', '#c86aa8'], ['Blue', '#3a6ab0'], ['Gold', '#c8a050']])),
  ],
  // ---------- Beyoncé ----------
  bexp: [
    act('Gold opening gown', GOWN('#e8c46a', 'sequin'), cols([['Gold', '#e8c46a']])),
    act('Sparkly bodysuit', BS('#d0d4e0'), cols([['Silver', '#d0d4e0'], ['Black', '#1a1a1a']])),
    act('White finale gown', GOWN('#ffffff'), [['White', {}]]),
  ],
  iam: [
    act('Gold armor bodysuit', BS('#e8c46a', 'metal'), cols([['Gold', '#e8c46a'], ['Silver', '#d0d4e0']])),
    act('Black leotard and fedora', { ...BS('#1a1a1a', 'leather', 'heels'), hat: 'fedora', hatCol: '#1a1a1a' }, [['Black', {}]]),
    act('White flowing gown', GOWN('#ffffff'), [['White', {}]]),
    act('Sasha Fierce sparkle', BS('#c8102e'), cols([['Red', '#c8102e'], ['Gold', '#c8a050']])),
  ],
  mrscarter: [
    act('Queen bodysuit', BS('#e8c46a'), cols([['Gold', '#e8c46a'], ['Black & gold', '#3a3020']])),
    act('Black lace bodysuit', BS('#1a1a1a', 'satin', 'heels'), [['Black', {}]]),
    act('Red sequin bodysuit', BS('#c8102e'), cols([['Red', '#c8102e']])),
    act('White finale gown', GOWN('#ffffff', 'sequin'), [['White', {}], ['Gold', { topCol: '#e8c46a' }]]),
  ],
  formation: [
    act('Black hat and bodysuit', { ...BS('#1a1a1a', 'leather', 'boots'), hat: 'fedora', hatCol: '#1a1a1a' }, [['Black', {}]]),
    act('Yellow dress', DRESS('#f2c14a', 'satin', 'heels'), [['Yellow', {}]]),
    act('Red leotard', BS('#c8102e', 'leather'), [['Red', {}]]),
    act('White fringe finale', DRESS('#ffffff', 'sequin', 'boots'), [['White', {}], ['Gold', { topCol: '#e8c46a' }]]),
  ],
  rwt: [
    act('Chrome bodysuit', BS('#d0d4e0', 'metal'), cols([['Silver', '#d0d4e0'], ['Gold', '#e8c46a'], ['Black', '#2a2a30']])),
    act('Bee bodysuit', BS('#f2c14a'), cols([['Gold & black', '#f2c14a'], ['Yellow', '#ffe06a']])),
    act('Disco cowgirl', { ...BS('#d0d4e0', 'sequin', 'cowboy'), hat: 'cowboy', hatCol: '#d0d4e0' }, cols([['Silver', '#d0d4e0'], ['Pink', '#ff9ac8'], ['Gold', '#e8c46a']])),
    act('Mirrorball finale', BS('#ffffff', 'metal'), cols([['Mirror', '#ffffff'], ['Gold', '#c8a050']])),
  ],
  cct: [
    act('Americana bodysuit', BS('#c8102e', 'sequin', 'cowboy'), [['Red, white & blue', {}], ['White', { topCol: '#ffffff' }]]),
    act('Cowgirl hat and denim', { ...two('jacket', 'jeans'), topCol: '#3a5a8a', topFin: 'denim', botCol: '#3a5a8a', botFin: 'denim', shoes: 'cowboy', shoeCol: '#f4efe2', hat: 'cowboy', hatCol: '#f4efe2' }, [['Denim', {}], ['Black', { topCol: '#1a1a1a', botCol: '#1a1a1a' }]]),
    act('Rodeo queen', { ...BS('#e8c46a', 'sequin', 'cowboy'), hat: 'cowboy', hatCol: '#e8c46a' }, cols([['Gold', '#e8c46a'], ['Silver', '#d0d4e0']])),
    act('White fringe gown', GOWN('#ffffff', 'satin'), [['White', {}]]),
  ],
  // ---------- Michael Jackson ----------
  badtour: [
    act('Black buckle jacket', { ...two('jacket', 'slacks'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
    act('Red military jacket', { ...two('jacket', 'slacks'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Red & gold', {}]]),
    act('White suit and fedora', { top: 'suit', topCol: '#f4f4f4', topFin: 'matte', bottom: 'slacks', botCol: '#f4f4f4', shoes: 'boots', shoeCol: '#f4f4f4', hat: 'fedora', hatCol: '#f4f4f4', tieCol: '#3a5aa8' }, [['White', {}]]),
    act('Sequin jacket', { ...two('jacket', 'slacks'), topCol: '#d0d4e0', topFin: 'sequin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' }, [['Silver', {}], ['Black', { topCol: '#1a1a1a' }]]),
  ],
  dwt: [
    act('Gold armor', { ...two('jacket', 'slacks'), topCol: '#e8c46a', topFin: 'metal', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Gold', {}]]),
    act('Red military jacket', { ...two('jacket', 'slacks'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Red', {}]]),
    act('White tee and black slacks', { ...two('tee', 'slacks'), topCol: '#ffffff', topFin: 'matte', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' }, [['Classic', {}]]),
    act('White suit and fedora', { top: 'suit', topCol: '#f4f4f4', topFin: 'matte', bottom: 'slacks', botCol: '#f4f4f4', shoes: 'boots', shoeCol: '#f4f4f4', hat: 'fedora', hatCol: '#f4f4f4' }, [['White', {}]]),
  ],
  hwt: [
    act('Gold and black', { ...two('jacket', 'slacks'), topCol: '#c8a050', topFin: 'metal', botCol: '#c8a050', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Gold', {}]]),
    act('Silver space suit', { top: 'suit', topCol: '#d0d4e0', topFin: 'metal', bottom: 'slacks', botCol: '#d0d4e0', shoes: 'boots', shoeCol: '#d0d4e0' }, [['Silver', {}]]),
    act('Red military jacket', { ...two('jacket', 'slacks'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Red', {}]]),
    act('White suit and fedora', { top: 'suit', topCol: '#f4f4f4', topFin: 'matte', bottom: 'slacks', botCol: '#f4f4f4', shoes: 'boots', shoeCol: '#f4f4f4', hat: 'fedora', hatCol: '#f4f4f4' }, [['White', {}]]),
  ],
  // ---------- The Weeknd ----------
  lotf: [
    act('Leather jacket', { ...two('jacket', 'jeans'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#1a1a22', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
    act('Starboy cross jacket', { ...two('jacket', 'slacks'), topCol: '#2a2a30', topFin: 'satin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}], ['Red', { topCol: '#8a1a1a' }]]),
  ],
  ahtd: [
    act('Red blazer', { top: 'suit', topCol: '#c8102e', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a', glasses: true }, [['Red', {}]]),
    act('Silver mask outfit', { ...two('jacket', 'slacks'), topCol: '#d0d4e0', topFin: 'metal', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Silver', {}], ['White', { topCol: '#f4f4f4', topFin: 'matte' }]]),
    act('All black', { ...two('jacket', 'slacks'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
  ],
  // ---------- Ariana Grande ----------
  honeymoon: [
    act('Pastel crop and skirt', { ...two('crop', 'skirt'), topCol: '#f4efe2', topFin: 'satin', botCol: '#f4efe2', shoes: 'boots', shoeCol: '#f4efe2' }, [['White', {}], ['Lavender', { topCol: '#c8a8f0', botCol: '#c8a8f0', shoeCol: '#c8a8f0' }], ['Pink', { topCol: '#ffc8d8', botCol: '#ffc8d8', shoeCol: '#ffc8d8' }]]),
    act('Sparkly mini dress', DRESS('#d0d4e0', 'sequin', 'boots'), cols([['Silver', '#d0d4e0'], ['Black', '#1a1a1a']])),
  ],
  dwtour: [
    act('Black bodysuit', BS('#1a1a1a', 'leather'), [['Black', {}]]),
    act('Oversized jacket', { top: 'jacket', topCol: '#f4efe2', topFin: 'satin', bottom: 'shorts', botCol: '#f4efe2', shoes: 'boots', shoeCol: '#f4efe2' }, [['Cream', {}], ['Lilac', { topCol: '#c8a8f0', botCol: '#c8a8f0' }]]),
    act('Sparkle bodysuit', BS('#d0d4e0'), cols([['Silver', '#d0d4e0']])),
  ],
  swt: [
    act('Oversized hoodie and boots', { top: 'hoodie', topCol: '#e8e4dc', topFin: 'matte', bottom: 'shorts', botCol: '#e8e4dc', shoes: 'boots', shoeCol: '#e8e4dc' }, [['Grey', {}], ['Beige', { topCol: '#d8c0a0', botCol: '#d8c0a0' }], ['Black', { topCol: '#1a1a1a', botCol: '#1a1a1a', shoeCol: '#1a1a1a' }]]),
    act('Sparkly mini dress', DRESS('#d0d4e0', 'sequin', 'boots'), cols([['Silver', '#d0d4e0'], ['Pink', '#ffc8d8']])),
    act('Lavender corset dress', DRESS('#c8a8f0', 'satin', 'boots'), [['Lavender', {}]]),
  ],
  // ---------- Adele ----------
  live2016: [
    act('Sequin gown', GOWN('#1a1a1a', 'sequin'), cols([['Black', '#1a1a1a'], ['Gold', '#c8a050'], ['Red', '#8a1a2a']])),
    act('Velvet gown', GOWN('#2a1a3a', 'satin'), cols([['Plum', '#2a1a3a'], ['Navy', '#1a2a4a']])),
  ],
  wwa1: [
    act('Velvet gown', GOWN('#1a1a1a', 'satin'), cols([['Black', '#1a1a1a'], ['Emerald', '#1a4a3a']])),
    act('Sequin gown', GOWN('#c8a050', 'sequin'), cols([['Gold', '#c8a050'], ['Silver', '#d0d4e0'], ['Pink', '#e8a0b8']])),
  ],
  // ---------- Dolly Parton ----------
  betterday: [
    act('Rhinestone gown', GOWN('#ff9ac8', 'sequin'), cols([['Pink', '#ff9ac8'], ['White', '#ffffff'], ['Gold', '#e8c46a'], ['Blue', '#6ab0ff']])),
    act('Fringe cowgirl jacket', { ...two('jacket', 'slacks'), topCol: '#ffffff', topFin: 'sequin', botCol: '#ffffff', shoes: 'cowboy', shoeCol: '#ffffff' }, [['White', {}], ['Red', { topCol: '#c8102e', botCol: '#c8102e', shoeCol: '#c8102e' }]]),
  ],
  puretour: [
    act('Rhinestone jumpsuit', BS('#ffffff', 'sequin', 'heels'), cols([['White', '#ffffff'], ['Gold', '#e8c46a'], ['Pink', '#ff9ac8']])),
    act('Sparkle gown', GOWN('#6ab0ff', 'sequin'), cols([['Blue', '#6ab0ff'], ['Red', '#c8102e']])),
  ],
  // ---------- Kendrick Lamar ----------
  damntour: [
    act('Kung fu robe', { top: 'jacket', topCol: '#c8a050', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', shoes: 'sneakers', shoeCol: '#1a1a1a' }, [['Gold', {}], ['Red', { topCol: '#8a1a1a' }]]),
    act('Black tee', { ...two('tee', 'jeans'), topCol: '#1a1a1a', topFin: 'matte', botCol: '#1a1a22', shoes: 'sneakers', shoeCol: '#f0f0f0' }, [['Black', {}]]),
  ],
  bigsteppers: [
    act('White suit', { top: 'suit', topCol: '#f4f4f4', topFin: 'matte', bottom: 'slacks', botCol: '#f4f4f4', shoes: 'boots', shoeCol: '#1a1a1a' }, [['White', {}]]),
    act('Black suit', { top: 'suit', topCol: '#1a1a1a', topFin: 'matte', bottom: 'slacks', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}]]),
  ],
  grandnational: [
    act('Leather jacket and flared jeans', { ...two('jacket', 'jeans'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#3a5a8a', botFin: 'denim', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Black', {}], ['Brown', { topCol: '#5a3a22' }]]),
    act('Varsity jacket', { ...two('jacket', 'jeans'), topCol: '#3a1a6a', topFin: 'satin', botCol: '#3a5a8a', botFin: 'denim', shoes: 'sneakers', shoeCol: '#f0f0f0', hat: 'cap', hatCol: '#1a1a1a' }, [['Purple', {}], ['Red', { topCol: '#8a1a1a' }]]),
  ],
  // ---------- Bad Bunny ----------
  mostwanted: [
    act('Cowboy hat and leather', { ...two('jacket', 'slacks'), topCol: '#3a2a1a', topFin: 'leather', botCol: '#3a2a1a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'cowboy', hatCol: '#e8d8b0' }, [['Brown', {}], ['Black', { topCol: '#1a1a1a', botCol: '#1a1a1a' }]]),
    act('Sparkle jacket', { ...two('jacket', 'slacks'), topCol: '#d0d4e0', topFin: 'sequin', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' }, [['Silver', {}]]),
  ],
  residency: [
    act('Straw hat and linen', { top: 'blouse', topCol: '#f4efe2', topFin: 'matte', bottom: 'shorts', botCol: '#e8d8b0', shoes: 'sneakers', shoeCol: '#f4efe2', hat: 'fedora', hatCol: '#e8d8b0' }, [['Linen', {}], ['White', { topCol: '#ffffff', botCol: '#ffffff' }]]),
    act('Flag colors', { ...two('jacket', 'slacks'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a3a8a', shoes: 'sneakers', shoeCol: '#ffffff' }, [['Red & blue', {}]]),
  ],
  dtmftour: [
    act('Straw hat and linen', { top: 'blouse', topCol: '#f4efe2', topFin: 'matte', bottom: 'shorts', botCol: '#e8d8b0', shoes: 'sneakers', shoeCol: '#f4efe2', hat: 'fedora', hatCol: '#e8d8b0' }, [['Linen', {}], ['White', { topCol: '#ffffff', botCol: '#ffffff' }]]),
    act('Flag colors', { ...two('jacket', 'slacks'), topCol: '#c8102e', topFin: 'satin', botCol: '#1a3a8a', shoes: 'sneakers', shoeCol: '#ffffff' }, [['Red & blue', {}]]),
    act('Black and gold', { ...two('jacket', 'slacks'), topCol: '#1a1a1a', topFin: 'leather', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#c8a050' }, [['Black', {}]]),
  ],
  // ---------- Doja Cat ----------
  scarlettour: [
    act('Red bodysuit', BS('#c8102e', 'leather'), [['Red', {}], ['Crimson sequin', { topFin: 'sequin', topCol: '#a00a1a' }]]),
    act('Black lace', BS('#1a1a1a', 'satin', 'heels'), [['Black', {}]]),
    act('Nude rhinestone bodysuit', BS('#e8c8a8', 'sequin'), [['Rhinestone', {}]]),
  ],
};
TOUR_LOOKS.wwa2 = TOUR_LOOKS.wwa1;
TOUR_LOOKS.munich = TOUR_LOOKS.wwa1;
