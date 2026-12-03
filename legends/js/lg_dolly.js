// Dolly Parton. Real milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;
const SOUTH = ['Nashville', 'Knoxville', 'Memphis', 'Atlanta', 'Birmingham', 'Louisville', 'Charlotte', 'Richmond', 'Dallas', 'Houston', 'Tulsa', 'Little Rock'];

const D1 = {
  n: 1, id: 'coat', title: 'Coat of Many Colors', years: '1967–1971', start: '1967-06-05', end: '1971-12-27',
  intro: ['Nashville, 1967. You moved here from the Smoky Mountains the day after high school, with a cardboard suitcase full of songs.', 'A country TV star needs a new duet partner. This could be your break.'],
  start_state: { money: 1500, skills: { write: 72, vocal: 66, guitar: 55, stage: 35, media: 30, produce: 10 }, followers: 5000 },
  projects: [
    { id: 'jbiaw', type: 'album', title: 'Just Because I\'m a Woman', songs: 12, release: '1968-04-15', due: '1968-03-18', real: 0 },
    { id: 'coat', type: 'album', title: 'Coat of Many Colors', songs: 10, release: '1971-10-04', due: '1971-09-06', real: 0 },
  ],
  singles: [{ project: 'coat', label: 'Title single', release: '1971-09-13', due: '1971-08-30' }],
  goals: [{ id: 'dtv1', act: 'tv', n: 6, by: '1968-12-31', label: 'Six TV show appearances' }, { id: 'dradio1', act: 'radio', n: 6, by: '1970-12-31', label: 'Six radio visits' }],
  tours: [{ id: 'porterroad', name: 'On the road with the TV show', kind: 'opener', open: '1968-06-07', end: '1968-08-30', cities: SOUTH, rehearse: 3, cap: 3000 }],
  events: [
    { id: 'dporter', date: '1967-09-04', set: 'tv', anim: 'guitar', title: 'The TV show', who: ['porter'], lines: ['A country TV host with a weekly show wants you as his new girl singer and duet partner.', 'His audience misses the singer you are replacing.'],
      choices: [{ t: 'Take it and win them over', fx: { score: 45, fans: 20, flag: 'porter' }, then: 'It takes a while, but the audience comes around.' }, { t: 'Stay solo and keep writing', fx: { score: 5 } }],
      fact: 'In 1967 she joined The Porter Wagoner Show, replacing Norma Jean, and began years of duets with Porter Wagoner.' },
    { id: 'dopry', date: '1969-01-04', set: 'theater', title: 'The Grand Ole Opry', lines: ['The most famous country stage in the world invites you to become a member.'],
      choices: [{ t: 'Say yes, through tears', fx: { score: 45, fans: 6 } }], fact: 'She became a member of the Grand Ole Opry in 1969.' },
    { id: 'dcoat', date: '1971-05-03', set: 'bedroom', title: 'A song about a coat', lines: ['You write a song about a patchwork coat your mother sewed when you were poor, and the kids who laughed at it.'],
      choices: [{ t: 'Make it the title song', fx: { score: 45, fans: 8 } }, { t: 'Keep it as an album track', fx: { score: 20 } }],
      fact: 'She has called "Coat of Many Colors" her favorite of all the songs she has written. It came out in 1971.' },
  ],
};

const D2 = {
  n: 2, id: 'jolene', title: 'Jolene', years: '1972–1976', start: '1972-01-03', end: '1976-12-27',
  intro: ['You are writing the best songs of your life, and you are ready to leave the TV show to go solo.', 'Saying goodbye to your partner will be hard. Maybe you can say it in a song.'],
  projects: [
    { id: 'jolene', type: 'album', title: 'Jolene', songs: 10, release: '1974-02-04', due: '1974-01-07', real: 0 },
    { id: 'lovesong', type: 'album', title: 'Love Is Like a Butterfly', songs: 10, release: '1974-09-16', due: '1974-08-19', real: 0 },
  ],
  singles: [{ project: 'jolene', label: 'Title single', release: '1973-10-15', due: '1973-10-01' }, { project: 'jolene', label: 'Goodbye single', release: '1974-03-18', due: '1974-03-04' }],
  goals: [{ id: 'dgig2', act: 'gig', n: 10, by: '1975-06-30', label: 'Play 10 solo shows' }, { id: 'dtv2', act: 'tv', n: 3, by: '1976-12-31', label: 'Three TV appearances' }],
  tours: [{ id: 'solo75', name: 'First solo tour', kind: 'headline', open: '1975-04-04', end: '1975-06-27', cities: [...SOUTH, 'Chicago', 'Detroit', 'St. Louis', 'Kansas City', 'Denver', 'Los Angeles'], rehearse: 8, cap: 4000, price: 6, venue: 'theater' }],
  events: [
    { id: 'delvis', date: '1974-06-03', set: 'office', title: 'The King wants your song', lines: ['The biggest star in the world wants to record your goodbye song. But his manager wants half your publishing rights.'],
      choices: [{ t: 'Say no and keep your rights', fx: { score: 60, mood: -10, flag: 'ownrights' }, then: 'You cry all night. Years later, that song will make you a fortune.' }, { t: 'Give up half the rights', fx: { score: 0, money: 50000 }, then: 'A thrill now, but you will never own that song outright again.' }],
      fact: 'Elvis Presley wanted to record "I Will Always Love You", but his manager asked for half the publishing. She said no.' },
    { id: 'dcma75', date: '1975-10-13', set: 'awards', title: 'CMA Awards · Female Vocalist of the Year', award: { name: 'Female Vocalist of the Year', base: .75 }, lines: ['Your first big solo award could come tonight.'], fact: 'She won Female Vocalist of the Year at the CMA Awards in 1975 and again in 1976.' },
    { id: 'dtvshow', date: '1976-08-02', set: 'tv', title: 'Your own TV show', who: ['manager'], lines: ['A syndicated variety show, with your name in the title.'],
      choices: [{ t: 'Do it', fx: { score: 25, fans: 10, energy: -20 } }, { t: 'Stay focused on music', fx: { score: 10 } }],
      fact: 'Her variety show Dolly! ran in syndication from 1976 to 1977.' },
  ],
};

const D3 = {
  n: 3, id: 'hereyoucome', title: 'Here You Come Again', years: '1977–1979', start: '1977-01-03', end: '1979-12-17',
  intro: ['You want to be a star beyond country radio, without losing who you are.', 'A new manager in Los Angeles and a pop song written by someone else could do it.'],
  projects: [{ id: 'hyca', type: 'album', title: 'Here You Come Again', songs: 10, release: '1977-10-03', due: '1977-09-05', real: 0 }],
  singles: [{ project: 'hyca', label: 'Crossover single', release: '1977-09-26', due: '1977-09-12' }],
  goals: [{ id: 'dtv3', act: 'tv', n: 4, by: '1978-06-30', label: 'Four national TV shows' }, { id: 'dreh3', act: 'rehearse', n: 8, by: '1978-05-31', label: 'Rehearse 8 days for the arena tour' }],
  tours: [{ id: 'hycatour', name: 'Here You Come Again Tour', kind: 'headline', open: '1978-06-02', end: '1978-09-29', cities: US.slice(0, 30), rehearse: 12, cap: 12000, price: 9, venue: 'arena' }],
  events: [
    { id: 'dcross', date: '1977-02-07', set: 'office', title: 'Leaving Nashville behind?', who: ['manager'], lines: ['Some in Nashville say you are abandoning country by going pop.'],
      choices: [{ t: '"I\'m not leaving country. I\'m taking it with me."', fx: { score: 50, fans: 10, hype: 8 } }, { t: 'Go full pop', fx: { score: 15, fans: 12 } }],
      fact: 'When critics said she was leaving country for pop, she answered that she was not leaving country, she was taking it with her.' },
    { id: 'dcma78', date: '1978-10-09', set: 'awards', title: 'CMA Awards · Entertainer of the Year', award: { name: 'Entertainer of the Year', base: .7 }, lines: ['The biggest award in country music.'], fact: 'She won Entertainer of the Year at the 1978 CMA Awards.' },
    { id: 'dgrammy79', date: '1979-02-15', set: 'awards', title: 'Grammys · Best Female Country Vocal', award: { name: 'Best Female Country Vocal Performance', base: .75, album: 'hyca' }, lines: ['Your crossover album is up for a Grammy.'], fact: 'Here You Come Again won Best Female Country Vocal Performance at the 1979 Grammys, her first Grammy.' },
  ],
};

const D4 = {
  n: 4, id: 'ninetofive', title: '9 to 5', years: '1980–1985', start: '1980-01-07', end: '1985-12-16',
  intro: ['Hollywood calls: a comedy about three office workers, and you are one of them.', 'You will write the theme song too, tapping the rhythm on your long fingernails.'],
  projects: [{ id: 'ninetofive', type: 'album', title: '9 to 5 and Odd Jobs', songs: 10, release: '1980-11-10', due: '1980-10-13', real: 0 }],
  singles: [{ project: 'ninetofive', label: 'Film theme', release: '1980-11-03', due: '1980-10-20' }],
  goals: [{ id: 'dtv4', act: 'tv', n: 3, by: '1981-06-30', label: 'Promote the film on TV 3 times' }, { id: 'dvid4', act: 'video', n: 1, by: '1984-12-31', label: 'Make a music video' }],
  tours: [{ id: 'tour83', name: 'Duets tour', kind: 'headline', open: '1984-01-06', end: '1984-03-30', cities: US.slice(0, 24), rehearse: 10, cap: 14000, price: 15, venue: 'arena' }],
  events: [
    { id: 'dfilm', date: '1980-01-14', set: 'film', title: 'Your first film', who: ['director'], movie: { title: '9 to 5', role: 'Doralee', shoot: '1980-02-11', days: 14, release: '1980-12-19', pay: 500000 },
      lines: ['A comedy with two big film stars, about working women getting even with their boss.'], choices: [{ t: 'Take the part and write the theme', fx: { movie: true, score: 40 } }, { t: 'Stick to music', fx: {} }],
      fact: 'She starred in 9 to 5 (1980) with Jane Fonda and Lily Tomlin, and wrote its theme song.' },
    { id: 'dgrammy82', date: '1982-02-24', set: 'awards', title: 'Grammys · Best Country Song', award: { name: 'Best Country Song', base: .85, album: 'ninetofive' }, lines: ['The film theme is nominated.'], fact: '"9 to 5" won two Grammys in 1982, including Best Country Song.' },
    { id: 'dislands', date: '1983-08-15', set: 'studio', title: 'A duet', who: ['kenny'], lines: ['A country-pop star is struggling with a song written for him. His producer has an idea: bring you in.'],
      choices: [{ t: 'Walk in and sing it with him', fx: { score: 45, fans: 15 } }, { t: 'Pass', fx: {} }],
      fact: 'Her duet with Kenny Rogers on "Islands in the Stream", written by the Bee Gees, went to number one in 1983.' },
  ],
};

const D5 = {
  n: 5, id: 'dollywood', title: 'Dollywood', years: '1986–1999', start: '1986-01-06', end: '1999-12-20',
  intro: ['You want to bring jobs home to the Smoky Mountains: a theme park with your name on it.', 'Plus an album with two of your best friends, films, and a small idea about books for kids.'],
  projects: [
    { id: 'trio', type: 'album', title: 'Trio', songs: 11, release: '1987-03-02', due: '1987-02-02', real: 0 },
    { id: 'grass', type: 'album', title: 'The Grass Is Blue', songs: 14, release: '1999-10-26', due: '1999-09-27', real: 0 },
  ],
  singles: [{ project: 'trio', label: 'Trio single', release: '1987-02-16', due: '1987-02-02' }],
  goals: [{ id: 'dtv5', act: 'tv', n: 3, by: '1987-12-31', label: 'Three TV appearances for Trio' }, { id: 'dgig5', act: 'gig', n: 8, by: '1999-11-30', label: 'Play 8 bluegrass shows' }],
  tours: [],
  events: [
    { id: 'dpark', date: '1986-05-03', set: 'city', title: 'Opening day', lines: ['A theme park in your home mountains, with your name over the gate.'],
      choices: [{ t: 'Invest big', fx: { score: 45, money: -3000000, fans: 8 } }, { t: 'Lend your name only', fx: { score: 20, money: 500000 } }],
      fact: 'Dollywood opened in Pigeon Forge, Tennessee in 1986.' },
    { id: 'dtriogrammy', date: '1988-03-02', set: 'awards', title: 'Grammys · Best Country Vocal, Duo or Group', award: { name: 'Best Country Performance by a Duo or Group', base: .75, album: 'trio' }, lines: ['Trio is nominated.'], fact: 'Trio, with Emmylou Harris and Linda Ronstadt, won a Grammy in 1988.' },
    { id: 'dmagnolias', date: '1989-01-09', set: 'film', title: 'A Southern ensemble film', who: ['director'], movie: { title: 'Steel Magnolias', role: 'Truvy', shoot: '1989-03-06', days: 12, release: '1989-11-15', pay: 1000000 },
      lines: ['You would play a beauty-shop owner alongside a cast of great actresses.'], choices: [{ t: 'Take it', fx: { movie: true, score: 30 } }, { t: 'Pass', fx: {} }],
      fact: 'She played Truvy in Steel Magnolias (1989).' },
    { id: 'dwhitney', date: '1992-11-16', set: 'home', title: 'Someone else\'s hit', lines: ['A huge singer records your goodbye song for a film. It becomes one of the biggest singles ever.'],
      choices: [{ t: 'Call her to say thank you', fx: { score: 40, money: 6000000, mood: 20 } }],
      fact: 'Whitney Houston\'s 1992 version of "I Will Always Love You" became one of the best-selling singles of all time. Because Dolly kept her publishing, she earned millions from it.' },
    { id: 'dbooks', date: '1995-06-05', set: 'office', title: 'Books for kids', lines: ['Your father could not read. You want every child in your home county to get a free book every month.'],
      choices: [{ t: 'Start it, and pay for it yourself', fx: { score: 50, money: -500000, fans: 5 } }, { t: 'Find sponsors first', fx: { score: 25 } }],
      fact: 'She started the Imagination Library in 1995. It now mails free books to children in several countries.' },
  ],
};

const D6 = {
  n: 6, id: 'backwoods', title: 'Rockstar', years: '2008–2023', start: '2008-01-07', end: '2023-12-18',
  intro: ['Fifty years in, you are a national treasure. You still write every morning.', 'World tours, a legendary festival slot, a Hall of Fame you did not expect, and a rock album.'],
  projects: [
    { id: 'better', type: 'album', title: 'Better Day', songs: 12, release: '2011-06-28', due: '2011-05-30', real: 0 },
    { id: 'pure', type: 'album', title: 'Pure & Simple', songs: 10, release: '2016-08-19', due: '2016-07-22', real: 0 },
    { id: 'rockstar', type: 'album', title: 'Rockstar', songs: 20, release: '2023-11-17', due: '2023-10-13', real: 0 },
  ],
  singles: [{ project: 'pure', label: 'Lead single', release: '2016-06-03', due: '2016-05-20' }, { project: 'rockstar', label: 'Lead single', release: '2023-05-11', due: '2023-04-27' }],
  goals: [{ id: 'dreh6', act: 'rehearse', n: 10, by: '2016-05-31', label: 'Rehearse 10 days for the 2016 tour' }, { id: 'dtv6', act: 'tv', n: 3, by: '2023-12-01', label: 'Three TV performances' }],
  tours: [
    { id: 'betterday', name: 'Better Day World Tour', kind: 'headline', open: '2011-07-01', end: '2011-12-10', cities: [...WORLD.slice(0, 10), ...US.slice(0, 20)], rehearse: 12, cap: 12000, price: 90, venue: 'arena' },
    { id: 'puretour', name: 'Pure & Simple Tour', kind: 'headline', open: '2016-06-03', end: '2016-12-10', cities: US.slice(0, 36), rehearse: 14, cap: 12000, price: 110, venue: 'arena' },
  ],
  events: [
    { id: 'dglasto', date: '2014-06-29', set: 'festival', anim: 'guitar', title: 'Glastonbury · The Legends slot', lines: ['Sunday afternoon at the biggest festival in Britain. One of the biggest crowds the festival has seen.'],
      choices: [{ t: 'Bring sparkle, jokes and every hit', fx: { score: 50, fans: 12 } }, { t: 'A quieter acoustic set', fx: { score: 30, fans: 6 } }],
      fact: 'Her Legends slot at Glastonbury in June 2014 drew one of the biggest crowds in the festival\'s history.' },
    { id: 'drockhall', date: '2022-11-05', set: 'awards', title: 'The Rock & Roll Hall of Fame', lines: ['You are nominated for the Rock & Roll Hall of Fame. You don\'t think you have earned it as a rock artist.'],
      choices: [{ t: 'Accept, and promise a rock album', fx: { score: 50, fans: 6, flag: 'rockalbum' } }, { t: 'Politely decline', fx: { score: 20 } }],
      fact: 'She first tried to withdraw her nomination, then accepted, was inducted in November 2022, and promised to make a rock album. Rockstar came out in 2023.' },
  ],
};

export const DOLLY = {
  id: 'dolly', name: 'Dolly Parton', short: 'Dolly', tagline: 'From the Smoky Mountains to Dollywood and the Hall of Fame', years: '1967–2023', home: 'Nashville',
  chapters: [D1, D2, D3, D4, D5, D6],
  genre: n => n === 3 || n === 4 ? 'pop' : 'country',
  label: S => S.ch === 1 && S.date < '1967-10-01' ? 'Monument Records' : S.ch >= 6 ? 'Butterfly Records' : 'RCA Records',
  money: [0, 1.5e3, 3e5, 2e6, 1e7, 4e7, 2e8],
  curve: [['1967-01-01', 5e3], ['1967-09-04', 1e5], ['1969-01-04', 4e5], ['1971-10-04', 1e6], ['1974-02-04', 3e6], ['1975-10-13', 5e6], ['1977-10-03', 1e7],
    ['1980-12-19', 2.5e7], ['1983-08-15', 3e7], ['1987-03-02', 3.2e7], ['1992-11-16', 3.5e7], ['1999-10-26', 3.6e7], ['2011-06-28', 4e7], ['2014-06-29', 4.6e7], ['2020-06-01', 5.5e7], ['2023-11-17', 6e7], ['2023-12-31', 6e7]],
  looks: {
    1: { hair: 'bob', hairCol: '#e8c46a', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'dress', topCol: '#ff7aa2', topFin: 'satin', shoes: 'heels', shoeCol: '#f0f0f0' },
    2: { hair: 'curly', hairCol: '#f0e0b0', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'gown', topCol: '#4ab6ff', topFin: 'sequin', shoes: 'heels', shoeCol: '#f0f0f0' },
    3: { hair: 'curly', hairCol: '#f0e0b0', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'bodysuit', topCol: '#f0ece2', topFin: 'sequin', bottom: 'slacks', botCol: '#f0ece2', botFin: 'satin', shoes: 'heels', shoeCol: '#f0f0f0' },
    4: { hair: 'curly', hairCol: '#f0e0b0', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'blouse', topCol: '#ff7aa2', topFin: 'satin', bottom: 'skirt', botCol: '#1a1a1a', shoes: 'heels', shoeCol: '#1a1a1a' },
    5: { hair: 'curly', hairCol: '#f0e0b0', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'jacket', topCol: '#4a6aff', topFin: 'sequin', bottom: 'jeans', botCol: '#3a5a8a', shoes: 'cowboy', shoeCol: '#f0f0f0' },
    6: { hair: 'curly', hairCol: '#f0e0b0', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#e84a5f', top: 'bodysuit', topCol: '#1a1a1a', topFin: 'leather', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'leather', shoes: 'boots', shoeCol: '#1a1a1a', necklace: true },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'porter', name: 'Porter Wagoner', cost: 3000, q: 9, speed: 1.15, from: 1, to: 2 },
    { id: 'perry', name: 'Gary Klein', cost: 20000, q: 11, speed: 1.2, from: 3, to: 4 },
    { id: 'anderson', name: 'George Massenburg', cost: 40000, q: 12, speed: 1.15, from: 5 },
    { id: 'kent', name: 'Kent Wells', cost: 60000, q: 12, speed: 1.2, from: 6 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'porter', name: 'Porter Wagoner', q: 4, speed: 1.15, from: 1, to: 2 },
  ],
};
