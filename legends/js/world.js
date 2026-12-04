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

export const GENRES = [
  { id: 'pop', name: 'Pop' }, { id: 'country', name: 'Country' }, { id: 'hiphop', name: 'Hip-hop' }, { id: 'rnb', name: 'R&B' },
  { id: 'rock', name: 'Rock' }, { id: 'indie', name: 'Indie' }, { id: 'latin', name: 'Latin' }, { id: 'edm', name: 'Electronic' }, { id: 'kpop', name: 'K-pop' }, { id: 'afro', name: 'Afrobeats' },
];
export const HOMETOWNS = ['Nashville', 'Atlanta', 'Los Angeles', 'New York', 'Toronto', 'London', 'Lagos', 'San Juan', 'Seoul', 'Houston', 'Chicago', 'Melbourne'];

// Era-aware app names
export function apps(year) {
  return {
    social: year < 2003 ? 'Fan Club' : year < 2009 ? 'Spaces' : 'Chirp',
    photo: year >= 2012 ? 'Lens' : null,
    video: year >= 2019 ? 'Loopr' : null,
    stream: year < 2011 ? 'Pulse Charts' : 'Pulse',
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

// Where people buy, stream and watch music in a given year (fictional services), with each one's share.
export function platforms(y) {
  return {
    sales: y < 1983 ? 'Records & tapes' : y < 2003 ? 'CDs & tapes' : y < 2014 ? 'CDs & downloads' : 'CDs, vinyl & downloads',
    streams: y < 2008 ? [] : y < 2015 ? [['Pulse', .6], ['Wavelength', .3], ['Harbor Radio', .1]] : [['Pulse', .5], ['Wavelength', .28], ['Harbor Music', .14], ['Groove', .08]],
    video: y < 1981 ? null : y < 2005 ? 'music TV' : y < 2019 ? [['Reel', 1]] : [['Reel', .78], ['Loopr', .22]],
  };
}
