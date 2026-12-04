// Activities, festivals, offers and flavor text shared by both modes.
export const ACTS = {
  write: { name: 'Write', icon: '✎', set: 'bedroom', anim: 'write', energy: -14, desc: 'Work on the next song' },
  record: { name: 'Record', icon: '●', set: 'studio', anim: 'record', energy: -16, desc: 'Record vocals and parts', cost: 1500 },
  mix: { name: 'Mix', icon: '≋', set: 'studio', anim: 'think', energy: -10, desc: 'Mix and master songs', cost: 1000 },
  rehearse: { name: 'Rehearse', icon: '♫', set: 'rehearsal', anim: 'dance', energy: -18, desc: 'Get tour-ready' },
  radio: { name: 'Radio', icon: '◉', set: 'radio', anim: 'talk', energy: -12, desc: 'Visit a station, build airplay' },
  tv: { name: 'TV', icon: '▣', set: 'tv', anim: 'talk', energy: -14, desc: 'A TV appearance' },
  video: { name: 'Video', icon: '▶', set: 'film', anim: 'pose', energy: -20, desc: 'Shoot a music video', cost: 30000 },
  social: { name: 'Post', icon: '＠', set: 'home', anim: 'phone', energy: -4, desc: 'Post and answer fans' },
  gig: { name: 'Gig', icon: '★', set: 'bar', anim: 'guitar', energy: -16, desc: 'A small paid show' },
  practice: { name: 'Lessons', icon: '♪', set: 'rehearsal', anim: 'sing', energy: -10, desc: 'Vocal and guitar lessons', cost: 600 },
  rest: { name: 'Rest', icon: '☾', set: 'home', anim: 'relax', energy: 40, desc: 'Recharge energy and mood' },
};
export const FIXED_ACTS = {
  show: { name: 'Show', set: 'arena', anim: 'sing' },
  opener: { name: 'Opening set', set: 'arena', anim: 'guitar' },
  shoot: { name: 'Film shoot', set: 'film', anim: 'talk' },
  festival: { name: 'Festival', set: 'festival', anim: 'sing' },
  release: { name: 'Release day', set: 'city', anim: 'cheer' },
  event: { name: 'Event', set: 'awards', anim: 'wave' },
  travel: { name: 'Travel', set: 'plane', anim: 'phone' },
};

// Real festivals with their usual month and a set style.
export const FESTIVALS = [
  { name: 'SXSW', month: 3, day: 13, place: 'Austin, Texas', set: 'festnight', genres: ['pop', 'indie', 'rock', 'hiphop', 'rnb', 'country', 'edm', 'latin', 'kpop', 'afro'], min: 1e5 },
  { name: 'Bonnaroo', month: 6, day: 12, place: 'Manchester, Tennessee', set: 'festival', genres: ['rock', 'indie', 'pop', 'country', 'hiphop', 'edm'], min: 6e5 },
  { name: 'Coachella', month: 4, day: 14, place: 'Indio, California', set: 'festival', genres: ['pop', 'indie', 'hiphop', 'rnb', 'edm', 'latin', 'rock'], min: 2e6 },
  { name: 'Stagecoach', month: 4, day: 26, place: 'Indio, California', set: 'festival', genres: ['country'], min: 5e5 },
  { name: 'Primavera Sound', month: 6, day: 1, place: 'Barcelona', set: 'festnight', genres: ['indie', 'pop', 'rock', 'edm'], min: 1e6 },
  { name: 'Governors Ball', month: 6, day: 7, place: 'New York', set: 'festival', genres: ['pop', 'hiphop', 'indie', 'rnb'], min: 8e5 },
  { name: 'CMA Fest', month: 6, day: 6, place: 'Nashville', set: 'festival', genres: ['country'], min: 1e5 },
  { name: 'Glastonbury', month: 6, day: 26, place: 'Somerset, England', set: 'festnight', genres: ['rock', 'indie', 'pop', 'rnb', 'hiphop', 'edm', 'country'], min: 3e6 },
  { name: 'Wireless', month: 7, day: 11, place: 'London', set: 'festnight', genres: ['hiphop', 'rnb'], min: 1.5e6 },
  { name: 'Rolling Loud', month: 7, day: 18, place: 'Miami', set: 'festnight', genres: ['hiphop'], min: 1e6 },
  { name: 'Tomorrowland', month: 7, day: 25, place: 'Boom, Belgium', set: 'festnight', genres: ['edm'], min: 1e6 },
  { name: 'Fuji Rock', month: 7, day: 26, place: 'Niigata, Japan', set: 'festival', genres: ['rock', 'indie'], min: 1e6 },
  { name: 'Lollapalooza', month: 8, day: 1, place: 'Chicago', set: 'festival', genres: ['pop', 'rock', 'indie', 'hiphop', 'edm', 'latin'], min: 1e6 },
  { name: 'Summer Sonic', month: 8, day: 16, place: 'Tokyo & Osaka', set: 'festival', genres: ['pop', 'rock', 'kpop', 'edm'], min: 1e6 },
  { name: 'Afro Nation', month: 8, day: 22, place: 'Portimão, Portugal', set: 'festival', genres: ['rnb', 'hiphop', 'afro'], min: 8e5 },
  { name: 'Reading & Leeds', month: 8, day: 23, place: 'Reading and Leeds, England', set: 'festnight', genres: ['rock', 'indie', 'hiphop', 'pop'], min: 1.5e6 },
  { name: 'Rock in Rio', month: 9, day: 13, place: 'Rio de Janeiro', set: 'festnight', genres: ['rock', 'pop', 'latin'], min: 3e6 },
  { name: 'Austin City Limits', month: 10, day: 4, place: 'Austin, Texas', set: 'festival', genres: ['indie', 'country', 'pop', 'rock'], min: 6e5 },
];

// Award shows (Rise mode uses these; Legends uses its own dated events)
export const AWARD_SHOWS = [
  { name: 'Grammys', month: 2, day: 4, min: 3e6 },
  { name: 'iHeartRadio Music Awards', month: 4, day: 1, min: 1e6 },
  { name: 'BBMAs', month: 5, day: 15, min: 1.5e6 },
  { name: 'VMAs', month: 9, day: 10, min: 1.5e6 },
  { name: 'AMAs', month: 11, day: 20, min: 1e6 },
  { name: 'CMA Awards', month: 11, day: 12, min: 6e5, genre: 'country' },
];

// Fictional brands, outlets and film titles for offers.
export const BRANDS = ['Lumen Cosmetics', 'Northstar Soda', 'Velo Sneakers', 'Kite Phones', 'Aurora Fragrance', 'Harbor Denim', 'Pulse Headphones', 'Saffron Coffee', 'Glint Jewelry', 'Orbit Cars'];
export const FILMS = [
  { title: 'Paper Moons', genre: 'romantic comedy', role: 'the best friend' },
  { title: 'Static Hearts', genre: 'music drama', role: 'a rising singer' },
  { title: 'The Long Encore', genre: 'drama', role: 'a jazz club owner' },
  { title: 'Neon Harbor', genre: 'thriller', role: 'a witness' },
  { title: 'Wildflower Road', genre: 'road movie', role: 'the lead' },
  { title: 'Starfall Academy', genre: 'animated musical', role: 'a voice role' },
  { title: 'Golden Hour', genre: 'biopic', role: 'a 1970s singer' },
  { title: 'Midnight Dispatch', genre: 'mystery', role: 'a reporter' },
];
export const TV_SHOWS = ['Late Night Live', 'The Morning Edition', 'Saturday Sketch Hour', 'The Couch with Dana', 'Countdown Tonight', 'Studio 8 Sessions'];

// Songwriting prompts: themes, angles, structures (original text).
export const THEMES = ['First love', 'Heartbreak', 'Growing up', 'Hometown', 'Fame', 'Revenge', 'Friendship', 'Fairy tale', 'Self-worth', 'Late nights', 'Family', 'Moving on'];
export const ANGLES = [
  ['A tiny detail only you would notice', 'honest'], ['A huge, shoutable chorus', 'catchy'], ['A twist in the last line', 'clever'],
  ['A story told from someone else\'s side', 'clever'], ['A memory you\'ve never said out loud', 'honest'], ['A hook built on one repeated word', 'catchy'],
  ['A letter to your younger self', 'honest'], ['A list of everything that went wrong', 'clever'], ['A dance beat under a sad lyric', 'catchy'],
];
export const STRUCTURES = [
  { id: 'vc', name: 'Verse, chorus, verse, chorus', q: 0, speed: 1 },
  { id: 'bridge', name: 'Add a big bridge', q: 6, speed: .9 },
  { id: 'short', name: 'Short and tight, under 3 minutes', q: 2, speed: 1.15 },
  { id: 'epic', name: 'Long and slow-building', q: 8, speed: .8 },
];

// Genres open up by era and rise and fall in popularity. "peaks" are [year, width in years]: the genre is hot near those years.
// "parent" is the broad family festivals and award shows look at.
export const GENRES = [
  { id: 'pop', name: 'Pop', from: 1950, peaks: [[1984, 30], [2014, 30]] },
  { id: 'country', name: 'Country', from: 1950, peaks: [[1978, 8], [2008, 7], [2024, 4]] },
  { id: 'folk', name: 'Folk', from: 1950, peaks: [[1968, 6], [2012, 4], [2020, 2]], parent: 'indie' },
  { id: 'soul', name: 'Soul', from: 1955, peaks: [[1968, 7], [2009, 4]], parent: 'rnb' },
  { id: 'funk', name: 'Funk', from: 1965, peaks: [[1975, 6], [2015, 2]], parent: 'rnb' },
  { id: 'disco', name: 'Disco', from: 1973, peaks: [[1978, 3], [2021, 3]], parent: 'pop' },
  { id: 'rock', name: 'Rock', from: 1955, peaks: [[1975, 15]] },
  { id: 'synthpop', name: 'Synth-pop', from: 1979, peaks: [[1984, 4], [2016, 5]], parent: 'pop' },
  { id: 'hiphop', name: 'Hip-hop', from: 1979, peaks: [[1995, 6], [2018, 7]] },
  { id: 'rnb', name: 'R&B', from: 1950, peaks: [[1997, 9]] },
  { id: 'newjack', name: 'New jack swing', from: 1986, to: 1999, peaks: [[1990, 3]], parent: 'rnb' },
  { id: 'indie', name: 'Indie', from: 1985, peaks: [[2009, 5]] },
  { id: 'alt', name: 'Alternative', from: 1985, peaks: [[1994, 4]], parent: 'rock' },
  { id: 'edm', name: 'Electronic', from: 1988, peaks: [[2013, 3]] },
  { id: 'latin', name: 'Latin', from: 1950, peaks: [[1999, 3], [2022, 6]] },
  { id: 'reggaeton', name: 'Reggaeton', from: 2000, peaks: [[2005, 2], [2020, 4]], parent: 'latin' },
  { id: 'trap', name: 'Trap', from: 2010, peaks: [[2017, 4]], parent: 'hiphop' },
  { id: 'kpop', name: 'K-pop', from: 1996, peaks: [[2019, 4]] },
  { id: 'afro', name: 'Afrobeats', from: 2010, peaks: [[2023, 4]] },
  { id: 'hyperpop', name: 'Hyperpop', from: 2018, peaks: [[2021, 2]], parent: 'pop' },
];
export const genreName = id => (GENRES.find(g => g.id === id) || { name: id }).name;
export const genreParent = id => (GENRES.find(g => g.id === id) || {}).parent || id;
export const genresIn = y => GENRES.filter(g => y >= g.from && (!g.to || y <= g.to));
// How hot a genre is in a year: about 0.75 (out of fashion) to 1.2 (everywhere).
export function genreTrend(id, y) {
  const g = GENRES.find(x => x.id === id); if (!g) return 1;
  if (y < g.from || (g.to && y > g.to + 3)) return .7;
  return .75 + .45 * Math.max(...g.peaks.map(([p, w]) => Math.exp(-(((y - p) / w) ** 2))));
}
// The genre each Legend's real albums were, where it differs from the chapter's main genre.
export const HIST_GENRE = {
  '1989': 'synthpop', rep: 'pop', lover: 'pop', folklore: 'folk', evermore: 'folk', midnights: 'synthpop', ttpd: 'synthpop', showgirl: 'pop',
  nineteen: 'soul', twentyone: 'soul', thirty: 'soul',
  yt: 'rnb', pos: 'rnb', es: 'synthpop',
  x100: 'trap', oasis: 'reggaeton', yhlq: 'reggaeton', lqnias: 'trap', eutdm: 'reggaeton', uvst: 'reggaeton', nslqvapm: 'trap', dtmf: 'latin',
  sasha: 'pop', eil: 'hiphop', gift: 'afro', ren: 'disco',
  scarlet: 'hiphop', purrr: 'hiphop',
  hyca: 'pop', ninetofive: 'pop', grass: 'folk', rockstar: 'rock',
  hn: 'edm', tpab: 'funk',
  otw: 'disco', dangerous: 'newjack', invincible: 'rnb',
  afterhours: 'synthpop', dawnfm: 'synthpop', starboy: 'pop', hut: 'pop',
};
export const HOMETOWNS = ['Nashville', 'Atlanta', 'Los Angeles', 'New York', 'Toronto', 'London', 'Lagos', 'San Juan', 'Seoul', 'Houston', 'Chicago', 'Melbourne'];

// Era-aware app names
export function apps(year) {
  return {
    social: year < 2003 ? 'Fan Club' : year < 2009 ? 'Spaces' : 'Chirp',
    photo: year >= 2012 ? 'Lens' : null,
    video: year >= 2019 ? 'Loopr' : null,
    stream: year < 2003 ? 'Charts' : year < 2011 ? 'iTunes' : 'Spotify',
    phone: year < 1997 ? 'desk' : year < 2009 ? 'flip' : 'smart',
    metric: year < 2011 ? 'sales' : 'streams',
  };
}

export const FAN_LINES = [
  'I have had this on repeat all week', 'the bridge??? the BRIDGE', 'saw you live and cried the whole time', 'please come to Brazil',
  'this is the best era', 'drop the tour dates already', 'my mom and I both love this', 'can\'t stop thinking about track 5',
  'okay but the outfit', 'you answered my comment, I\'m shaking', 'this got me through finals', 'underrated song alert',
];
export const CRITIC_LINES = {
  great: ['A career best.', 'Sharp, confident and full of hooks.', 'An instant classic.'],
  good: ['A strong record with a few great moments.', 'Solid, warm and well made.', 'More hits than misses.'],
  meh: ['Pleasant but safe.', 'A couple of standouts, a lot of filler.', 'It sounds rushed.'],
  bad: ['Unfinished in places.', 'A misstep.', 'The songs are not there yet.'],
};

// Where people buy, stream and watch music in a given year, with each service's share.
export function platforms(y) {
  return {
    sales: y < 1983 ? 'Records & tapes' : y < 2003 ? 'CDs & tapes' : y < 2014 ? 'CDs & iTunes downloads' : 'CDs, vinyl & downloads',
    streams: y < 2008 ? [] : y < 2011 ? [['Pandora', .55], ['Rhapsody', .25], ['Spotify', .2]] : y < 2015 ? [['Spotify', .55], ['Pandora', .3], ['Rhapsody', .15]]
      : y < 2018 ? [['Spotify', .5], ['Apple Music', .3], ['Pandora', .12], ['Tidal', .08]] : [['Spotify', .47], ['Apple Music', .27], ['Amazon Music', .14], ['YouTube Music', .08], ['Tidal', .04]],
    video: y < 1981 ? null : y < 2005 ? 'MTV' : y < 2019 ? [['YouTube', 1]] : [['YouTube', .78], ['Loopr', .22]],
  };
}
