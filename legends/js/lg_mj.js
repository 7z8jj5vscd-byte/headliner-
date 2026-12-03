// Michael Jackson. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;

const M1 = {
  n: 1, id: 'offthewall', title: 'Off the Wall', years: '1978–1981', start: '1978-07-03', end: '1981-09-28',
  intro: ['Los Angeles, 1978. You have been famous since you were a child, singing with your brothers.', 'Now you want to make a solo record that sounds grown up, and you just met the producer who can help.'],
  start_state: { money: 150000, skills: { write: 55, vocal: 82, guitar: 10, stage: 80, media: 60, produce: 20 }, followers: 400000, catalog: [{ title: 'With your brothers', n: 10, date: '1975-06-02' }] },
  projects: [{ id: 'otw', type: 'album', title: 'Off the Wall', songs: 10, release: '1979-08-10', due: '1979-06-15', real: 0 }],
  singles: [{ project: 'otw', label: 'Lead single', release: '1979-07-28', due: '1979-07-14' }, { project: 'otw', label: 'Second single', release: '1979-11-03', due: '1979-10-20' }],
  goals: [{ id: 'mtv1', act: 'tv', n: 3, by: '1979-12-31', label: 'Three TV performances' }, { id: 'mreh1', act: 'rehearse', n: 10, by: '1981-07-05', label: 'Rehearse 10 days with your brothers' }],
  tours: [{ id: 'triumph', name: 'Triumph Tour (with your brothers)', kind: 'headline', open: '1981-07-08', end: '1981-09-26', cities: US.slice(0, 36), rehearse: 12, cap: 15000, price: 15, venue: 'arena' }],
  events: [
    { id: 'mquincy', date: '1978-07-10', set: 'film', title: 'A producer on a film set', who: ['quincy'], lines: ['On the set of a musical film, you ask the man arranging the music if he knows any producers.', 'He offers to do it himself.'],
      choices: [{ t: 'Say yes', fx: { score: 50, flag: 'quincy' }, then: 'It is the start of one of the great partnerships in pop.' }, { t: 'Keep looking', fx: { score: 5 } }],
      fact: 'He met Quincy Jones while filming The Wiz in 1978, and Jones went on to produce Off the Wall.' },
    { id: 'mgrammy80', date: '1980-02-27', set: 'awards', title: 'Grammys · Best Male R&B Vocal', award: { name: 'Best Male R&B Vocal Performance', base: .75 }, lines: ['Your lead single is nominated.'], fact: '"Don\'t Stop \'Til You Get Enough" won Best Male R&B Vocal Performance at the 1980 Grammys.' },
  ],
};

const M2 = {
  n: 2, id: 'thriller', title: 'Thriller', years: '1981–1984', start: '1981-10-05', end: '1984-12-17',
  intro: ['You want the next album to be the biggest ever made, with every song a single.', 'A new TV channel plays music videos. Make videos like short films.'],
  projects: [{ id: 'thriller', type: 'album', title: 'Thriller', songs: 9, release: '1982-11-30', due: '1982-11-08', real: 0 }],
  singles: [{ project: 'thriller', label: 'Duet single', release: '1982-10-18', due: '1982-10-04' }, { project: 'thriller', label: 'Second single', release: '1983-01-02', due: '1982-12-19' }, { project: 'thriller', label: 'Third single', release: '1983-02-14', due: '1983-01-31' }],
  goals: [{ id: 'mvid2', act: 'video', n: 3, by: '1983-12-01', label: 'Make 3 music videos' }, { id: 'mreh2', act: 'rehearse', n: 12, by: '1984-07-01', label: 'Rehearse 12 days for the stadium tour' }],
  tours: [{ id: 'victory', name: 'Victory Tour (with your brothers)', kind: 'headline', open: '1984-07-06', end: '1984-12-09', cities: US.slice(0, 24), rehearse: 16, cap: 45000, price: 30, every: 4, venue: 'stadium' }],
  events: [
    { id: 'mmotown', date: '1983-03-25', set: 'tv', anim: 'moonwalk', winAnim: 'spin', title: 'A TV anniversary special', lines: ['A TV special for the label you grew up on. You sing with your brothers, then you get the stage alone.'],
      choices: [{ t: 'Try a new dance move you have been practicing', fx: { score: 60, fans: 25, hype: 20 }, then: 'You glide backwards across the stage. Nobody has seen anything like it.' }, { t: 'Play it safe', fx: { score: 20, fans: 6 } }],
      fact: 'At the Motown 25 TV special, taped March 25, 1983 and aired that May, he did the moonwalk on TV for the first time.' },
    { id: 'mthrillervid', date: '1983-12-02', set: 'film', anim: 'dance', title: 'A 14-minute music video', who: ['director'], lines: ['A horror-movie director wants to make your title song into a short film with zombies and dance.'],
      choices: [{ t: 'Go all in, whatever it costs', fx: { score: 50, money: -500000, fans: 20, hype: 15 } }, { t: 'A normal video', fx: { score: 15, fans: 6 } }],
      fact: 'The 14-minute "Thriller" video, directed by John Landis, premiered in December 1983.' },
    { id: 'mgrammy84', date: '1984-02-28', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .95, album: 'thriller' }, lines: ['Twelve nominations. It could be a record night.'], fact: 'He won a record eight Grammys in one night in 1984, including Album of the Year for Thriller.' },
  ],
};

const M3 = {
  n: 3, id: 'bad', title: 'Bad', years: '1985–1989', start: '1985-01-07', end: '1989-02-06',
  intro: ['How do you follow the best-selling album of all time?', 'First, a charity song with every star in America. Then an album and your first solo world tour.'],
  projects: [{ id: 'bad', type: 'album', title: 'Bad', songs: 11, release: '1987-08-31', due: '1987-07-31', real: 0 }],
  singles: [{ project: 'bad', label: 'Lead single', release: '1987-07-20', due: '1987-07-06' }, { project: 'bad', label: 'Title single', release: '1987-09-07', due: '1987-08-24' }],
  goals: [{ id: 'mvid3', act: 'video', n: 3, by: '1988-06-30', label: 'Make 3 short films' }, { id: 'mreh3', act: 'rehearse', n: 14, by: '1987-09-08', label: 'Rehearse 14 days for the world tour' }],
  tours: [{ id: 'badtour', name: 'Bad World Tour', kind: 'headline', open: '1987-09-12', end: '1989-01-27', cities: ['Tokyo', 'Osaka', 'Yokohama', 'Sydney', 'Melbourne', 'Brisbane', ...US.slice(0, 20), ...WORLD.slice(0, 20), 'London', 'London', 'London', 'Los Angeles'], rehearse: 20, cap: 60000, price: 25, every: 8, venue: 'stadium' }],
  events: [
    { id: 'mwatw', date: '1985-01-28', set: 'studio', title: 'One night, every star', lines: ['You co-wrote a charity song for famine relief. Tonight dozens of stars record it together.'],
      choices: [{ t: 'Help everyone learn their lines', fx: { score: 45, fans: 10 } }, { t: 'Just sing your part', fx: { score: 25, fans: 6 } }],
      fact: 'He co-wrote "We Are the World" with Lionel Richie. It was recorded on January 28, 1985 by dozens of artists.' },
  ],
};

const M4 = {
  n: 4, id: 'dangerous', title: 'Dangerous', years: '1989–1993', start: '1989-03-06', end: '1993-11-15',
  intro: ['A new decade and a new sound: harder beats with a young producer from New York.', 'A video premiere watched around the world, a Super Bowl, and a tour across four continents.'],
  projects: [{ id: 'dangerous', type: 'album', title: 'Dangerous', songs: 14, release: '1991-11-26', due: '1991-10-28', real: 326000 }],
  singles: [{ project: 'dangerous', label: 'Lead single', release: '1991-11-11', due: '1991-10-28' }],
  goals: [{ id: 'mvid4', act: 'video', n: 3, by: '1992-06-01', label: 'Make 3 short films' }, { id: 'mreh4', act: 'rehearse', n: 14, by: '1993-01-25', label: 'Rehearse 14 days for the Super Bowl' }],
  tours: [{ id: 'dwt', name: 'Dangerous World Tour', kind: 'headline', open: '1992-06-27', end: '1993-11-11', cities: ['Munich', 'Rotterdam', 'Rome', 'Monza', 'Cologne', 'Oslo', 'Stockholm', 'Copenhagen', 'London', 'Dublin', 'Paris', 'Madrid', 'Bucharest', 'Tokyo', 'Singapore', 'Bangkok', 'Moscow', 'Tel Aviv', 'Buenos Aires', 'São Paulo', 'Mexico City'], rehearse: 20, cap: 60000, price: 35, every: 10, venue: 'stadium' }],
  events: [
    { id: 'mbow', date: '1991-11-14', set: 'film', anim: 'dance', winAnim: 'spin', title: 'A worldwide premiere', who: ['director'], lines: ['Your new video will premiere on the same night in dozens of countries.'],
      choices: [{ t: 'Make it a global event', fx: { score: 45, fans: 15, hype: 15 } }, { t: 'A normal release', fx: { score: 15, fans: 6 } }],
      fact: 'The "Black or White" video premiered on November 14, 1991 in 27 countries at once.' },
    { id: 'msb27', date: '1993-01-31', set: 'stadium', anim: 'freeze', winAnim: 'moonwalk', title: 'Super Bowl XXVII halftime', lines: ['The NFL wants a superstar halftime show. You open by standing perfectly still.'],
      choices: [{ t: 'Hold the pose for a full minute', fx: { score: 60, fans: 20, hype: 15 }, then: 'The crowd screams the whole time.' }, { t: 'Start dancing right away', fx: { score: 35, fans: 12 } }],
      fact: 'His Super Bowl XXVII halftime show in 1993 opened with him standing still for over a minute, and it changed halftime shows for good.' },
    { id: 'mlegend', date: '1993-02-24', set: 'awards', title: 'Grammy Legend Award', lines: ['The Recording Academy gives you its Legend Award.'], choices: [{ t: 'Give a heartfelt speech', fx: { score: 40 } }], fact: 'He received the Grammy Legend Award in February 1993.' },
  ],
};

const M5 = {
  n: 5, id: 'history', title: 'HIStory', years: '1994–1997', start: '1994-01-03', end: '1997-10-20',
  intro: ['A double album: your greatest hits on one disc, fifteen new songs on the other.', 'Then the biggest tour of your life, to places pop stars rarely go.'],
  projects: [
    { id: 'history', type: 'album', title: 'HIStory', songs: 15, release: '1995-06-20', due: '1995-05-22', real: 391000 },
    { id: 'blood', type: 'rerecord', rrName: 'Remix', title: 'Blood on the Dance Floor', songs: 8, vault: 5, release: '1997-05-20', due: '1997-05-06', real: 0 },
  ],
  singles: [{ project: 'history', label: 'Duet single', release: '1995-05-31', due: '1995-05-17' }, { project: 'history', label: 'Ballad single', release: '1995-08-15', due: '1995-08-01' }],
  goals: [{ id: 'mvid5', act: 'video', n: 2, by: '1995-12-31', label: 'Make 2 short films' }, { id: 'mreh5', act: 'rehearse', n: 14, by: '1996-09-03', label: 'Rehearse 14 days for the world tour' }],
  tours: [{ id: 'hwt', name: 'HIStory World Tour', kind: 'headline', open: '1996-09-07', end: '1997-10-15', cities: ['Prague', 'Budapest', 'Bucharest', 'Moscow', 'Amsterdam', 'Seoul', 'Taipei', 'Tokyo', 'Bangkok', 'Sydney', 'Auckland', 'Mumbai', 'Honolulu', 'Bremen', 'Munich', 'Cologne', 'Gothenburg', 'Copenhagen', 'Oslo', 'Helsinki', 'Milan', 'Vienna', 'Paris', 'London', 'Dublin', 'Lisbon', 'Johannesburg', 'Durban'], rehearse: 20, cap: 60000, price: 45, every: 11, venue: 'stadium' }],
  events: [
    { id: 'mvma95', date: '1995-09-07', set: 'awards', title: 'A 15-minute medley', lines: ['An awards show gives you a long slot to open the night.'],
      choices: [{ t: 'A medley of the hits and the new single', fx: { score: 45, fans: 10 } }, { t: 'Just the new single', fx: { score: 25, fans: 5 } }],
      fact: 'He opened the 1995 MTV Video Music Awards with a 15-minute medley.' },
  ],
};

const M6 = {
  n: 6, id: 'invincible', title: 'Invincible', years: '1999–2002', start: '1999-01-04', end: '2002-06-03',
  intro: ['Your last studio album, made with a new generation of R&B producers.', 'And two nights in New York celebrating thirty years as a solo artist.'],
  projects: [{ id: 'invincible', type: 'album', title: 'Invincible', songs: 16, release: '2001-10-30', due: '2001-10-01', real: 366000 }],
  singles: [{ project: 'invincible', label: 'Lead single', release: '2001-08-22', due: '2001-08-08' }],
  goals: [{ id: 'mreh6', act: 'rehearse', n: 10, by: '2001-09-05', label: 'Rehearse 10 days for the anniversary concerts' }, { id: 'mvid6', act: 'video', n: 1, by: '2001-12-31', label: 'Make a short film' }],
  tours: [{ id: '30th', name: '30th Anniversary Celebration', kind: 'headline', open: '2001-09-07', end: '2001-09-10', cities: ['New York', 'New York'], every: 3, rehearse: 10, cap: 20000, price: 250, venue: 'arena' }],
  events: [
    { id: 'm30', date: '2001-09-07', set: 'arena', winAnim: 'moonwalk', title: 'Thirty years', lines: ['Madison Square Garden. Your brothers join you on stage for the first time in years.'],
      choices: [{ t: 'Reunite with your brothers for the old songs', fx: { score: 45, fans: 8, mood: 15 } }, { t: 'Make it a solo show', fx: { score: 25, fans: 5 } }],
      fact: 'His 30th Anniversary concerts at Madison Square Garden on September 7 and 10, 2001 included a reunion with his brothers.' },
  ],
};

export const MJ = {
  id: 'mj', name: 'Michael Jackson', short: 'Michael', tagline: 'From Off the Wall to the moonwalk and stadiums worldwide', years: '1978–2002', home: 'Los Angeles',
  chapters: [M1, M2, M3, M4, M5, M6],
  genre: () => 'pop',
  label: () => 'Epic Records',
  money: [0, 1.5e5, 5e6, 6e7, 1.2e8, 1.6e8, 1.8e8],
  curve: [['1978-01-01', 4e6], ['1979-08-10', 1e7], ['1980-02-27', 2e7], ['1981-09-01', 2.5e7], ['1982-11-30', 3.5e7], ['1983-05-16', 7e7], ['1984-02-28', 1e8],
    ['1985-01-28', 1.05e8], ['1987-08-31', 1.15e8], ['1989-01-27', 1.2e8], ['1991-11-26', 1.25e8], ['1993-01-31', 1.35e8], ['1995-06-20', 1.38e8], ['1997-10-15', 1.4e8], ['2001-10-30', 1.4e8], ['2002-06-30', 1.4e8]],
  looks: {
    1: { body: 'm', hair: 'afro', hairCol: '#1a1410', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'suit', topCol: '#1a1a1a', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a' },
    2: { body: 'm', hair: 'curly', hairCol: '#1a1410', skin: '#a8704b', eyes: '#2a1a10', lips: '#7a4038', top: 'jacket', topCol: '#c8102e', topFin: 'leather', bottom: 'slacks', botCol: '#c8102e', botFin: 'leather', shoes: 'boots', shoeCol: '#1a1a1a' },
    3: { body: 'm', hair: 'curly', hairCol: '#1a1410', skin: '#c98e66', eyes: '#2a1a10', lips: '#a0604a', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'leather', shoes: 'boots', shoeCol: '#1a1a1a' },
    4: { body: 'm', hair: 'curly', hairCol: '#1a1410', skin: '#e5b08e', eyes: '#2a1a10', lips: '#a0604a', top: 'jacket', topCol: '#c8a050', topFin: 'sequin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' },
    5: { body: 'm', hair: 'curly', hairCol: '#1a1410', skin: '#e5b08e', eyes: '#2a1a10', lips: '#a0604a', top: 'jacket', topCol: '#1a1a1a', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a', glasses: true },
    6: { body: 'm', hair: 'curly', hairCol: '#1a1410', skin: '#e5b08e', eyes: '#2a1a10', lips: '#a0604a', top: 'jacket', topCol: '#c8102e', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'quincy', name: 'Quincy Jones', cost: 100000, q: 17, speed: 1.15, from: 1, to: 3 },
    { id: 'riley', name: 'Teddy Riley', cost: 150000, q: 14, speed: 1.25, from: 4 },
    { id: 'jamlewis', name: 'Jimmy Jam & Terry Lewis', cost: 180000, q: 14, speed: 1.2, from: 5 },
    { id: 'jerkins', name: 'Rodney Jerkins', cost: 200000, q: 13, speed: 1.25, from: 6 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'temperton', name: 'Rod Temperton', q: 9, speed: 1.25, from: 1, to: 3 },
    { id: 'garrett', name: 'Siedah Garrett', q: 7, speed: 1.2, from: 3, to: 3 },
    { id: 'riley', name: 'Teddy Riley', q: 7, speed: 1.25, from: 4 },
  ],
};
