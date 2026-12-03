// Adele. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;
const UK = ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Dublin', 'Cardiff', 'Leeds', 'Bristol'];
const EU = ['Paris', 'Amsterdam', 'Berlin', 'Stockholm', 'Oslo', 'Copenhagen', 'Milan', 'Madrid', 'Barcelona', 'Antwerp', 'Hamburg', 'Zurich'];

const A1 = {
  n: 1, id: 'nineteen', title: '19', years: '2007–2009', start: '2007-01-08', end: '2009-03-02',
  intro: ['London, 2007. You are 18, just out of performing arts school, signed to an indie label after a friend posted your demo online.', 'Your first album is named after the age you wrote it.'],
  start_state: { money: 6000, skills: { write: 64, vocal: 72, guitar: 35, stage: 25, media: 20, produce: 10 }, followers: 3000 },
  projects: [{ id: 'nineteen', type: 'album', title: '19', songs: 12, release: '2008-01-28', due: '2007-12-17', real: 0 }],
  singles: [{ project: 'nineteen', label: 'Debut single', release: '2007-10-22', due: '2007-10-08' }, { project: 'nineteen', label: 'Second single', release: '2008-01-14', due: '2007-12-31' }],
  goals: [{ id: 'agig1', act: 'gig', n: 10, by: '2007-09-30', label: 'Play 10 small London shows' }, { id: 'atv1', act: 'tv', n: 2, by: '2008-11-30', label: 'Two TV performances' }],
  tours: [{ id: 'evening', name: 'An Evening with Adele', kind: 'headline', open: '2008-03-10', end: '2008-06-20', cities: [...UK, ...EU.slice(0, 4), 'New York', 'Los Angeles', 'Toronto'], rehearse: 8, cap: 1500, price: 30, venue: 'theater' }],
  events: [
    { id: 'abrit08', date: '2008-02-20', set: 'awards', title: 'BRIT Awards · Critics\' Choice', award: { name: 'Critics\' Choice', base: .95 }, lines: ['A brand-new award for the most promising new artist. You are its first winner, before your album is even out.'], fact: 'Adele was the first winner of the BRIT Awards Critics\' Choice prize in 2008.' },
    { id: 'asnl', date: '2008-10-18', set: 'tv', title: 'A late-night TV show in America', who: ['host'], lines: ['A famous comedy show books you on a night when millions are watching for a political guest.'],
      choices: [{ t: 'Two songs, just your voice', fx: { score: 40, fans: 20, hype: 12 }, then: 'Your album jumps up the American chart the next week.' }, { t: 'Add a big band arrangement', fx: { score: 25, fans: 12 } }],
      fact: 'Her October 2008 performance on Saturday Night Live sent 19 to the top of the iTunes chart.' },
    { id: 'agrammy09', date: '2009-02-08', set: 'awards', title: 'Grammys · Best New Artist', award: { name: 'Best New Artist', base: .7 }, lines: ['Your first Grammys, and you are nominated for Best New Artist.'], fact: 'Adele won Best New Artist and Best Female Pop Vocal Performance at the 2009 Grammys.' },
  ],
};

const A2 = {
  n: 2, id: 'twentyone', title: '21', years: '2009–2013', start: '2009-06-01', end: '2013-02-25',
  intro: ['A breakup, and a notebook full of songs about it. You want this album to sound angrier and bigger.', 'Then, at the peak, your voice gives out.'],
  projects: [
    { id: 'twentyone', type: 'album', title: '21', songs: 11, release: '2011-01-24', due: '2010-12-13', real: 352000 },
    { id: 'skyfall', type: 'single', title: 'A film theme', songs: 1, release: '2012-10-05', due: '2012-09-21', real: 0 },
  ],
  singles: [{ project: 'twentyone', label: 'Lead single', release: '2010-11-29', due: '2010-11-15' }, { project: 'twentyone', label: 'Second single', release: '2011-02-20', due: '2011-02-06' }],
  goals: [{ id: 'avid2', act: 'video', n: 2, by: '2011-06-30', label: 'Shoot 2 music videos' }, { id: 'atv2', act: 'tv', n: 3, by: '2011-06-30', label: 'Three TV performances' }],
  tours: [{ id: 'live2011', name: 'Adele Live', kind: 'headline', open: '2011-03-21', end: '2011-08-16', cities: [...EU.slice(0, 8), ...UK.slice(0, 5), ...US.slice(0, 16)], rehearse: 10, cap: 4000, price: 50, venue: 'theater' }],
  events: [
    { id: 'abrit11', date: '2011-02-15', set: 'awards', anim: 'sing', title: 'The BRITs performance', lines: ['Just you and a piano, singing a ballad from the new album.'],
      choices: [{ t: 'Sing it straight, no tricks', fx: { score: 45, fans: 15, hype: 10 }, then: 'The room goes silent. The song shoots to number one.' }, { t: 'Add strings and a big ending', fx: { score: 25, fans: 8 } }],
      fact: 'Her performance of "Someone Like You" at the 2011 BRIT Awards sent the song to number one in the UK.' },
    { id: 'asurgery', date: '2011-10-04', set: 'home', anim: 'sad', title: 'Your voice', lines: ['A vocal cord hemorrhage. Doctors say you need surgery and months of silence.'],
      choices: [{ t: 'Cancel the rest of the tour and heal', fx: { score: 30, energy: 40, mood: -10 }, then: 'Fans are sad, but they want you singing for decades.' }, { t: 'Push through a few more shows', fx: { score: -30, energy: -30, mood: -15 }, then: 'It hurts every night.' }],
      fact: 'In October 2011 she cancelled the rest of her tour and had vocal cord surgery that November.' },
    { id: 'agrammy12', date: '2012-02-12', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .9, album: 'twentyone' }, lines: ['Your first performance since surgery, and six nominations.'], fact: 'Adele won all six Grammys she was nominated for in 2012, including Album of the Year for 21.' },
    { id: 'aoscar', date: '2013-02-24', set: 'awards', title: 'The Oscars · Best Original Song', award: { name: 'Academy Award for Best Original Song', base: .8 }, lines: ['Your film theme is nominated for an Oscar.'], fact: '"Skyfall" won the Academy Award for Best Original Song in 2013.' },
  ],
};

const A3 = {
  n: 3, id: 'twentyfive', title: '25', years: '2013–2017', start: '2013-03-04', end: '2017-07-03',
  intro: ['You took time off to become a mother. Now the songs are about looking back.', 'The world has been waiting. Your comeback single could break records.'],
  projects: [{ id: 'twentyfive', type: 'album', title: '25', songs: 11, release: '2015-11-20', due: '2015-10-23', real: 3378000 }],
  singles: [{ project: 'twentyfive', label: 'Comeback single', release: '2015-10-23', due: '2015-10-09' }],
  goals: [{ id: 'avid3', act: 'video', n: 2, by: '2016-03-31', label: 'Shoot 2 music videos' }, { id: 'areh3', act: 'rehearse', n: 12, by: '2016-02-25', label: 'Rehearse 12 days for the world tour' }],
  tours: [{ id: 'live2016', name: 'Adele Live 2016', kind: 'headline', open: '2016-02-29', end: '2017-06-30', cities: [...UK, ...EU, ...US.slice(0, 30), 'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Auckland', 'London', 'London'], rehearse: 18, cap: 18000, price: 120, every: 4, venue: 'arena' }],
  events: [
    { id: 'ahello', date: '2015-10-23', set: 'film', title: 'The comeback video', who: ['director'], lines: ['A sepia video for your comeback single, directed by a filmmaker you admire.'],
      choices: [{ t: 'Cinematic and moody', fx: { score: 45, fans: 18, hype: 15 } }, { t: 'Simple performance video', fx: { score: 25, fans: 10 } }],
      fact: 'The "Hello" video broke the record for most views in 24 hours on Vevo when it was released in October 2015.' },
    { id: 'aglasto', date: '2016-06-25', set: 'festnight', title: 'Glastonbury · Headliner', lines: ['You headline the Pyramid Stage on Saturday night, in front of a huge crowd.'],
      choices: [{ t: 'Sing, then chat with the crowd like friends', fx: { score: 45, fans: 10 } }, { t: 'Song after song, no talking', fx: { score: 30, fans: 7 } }],
      fact: 'She headlined the Pyramid Stage at Glastonbury on June 25, 2016.' },
    { id: 'agrammy17', date: '2017-02-12', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .85, album: 'twentyfive' }, lines: ['25 is up for Album of the Year.'], fact: 'Adele won five Grammys in 2017, including Album of the Year for 25.' },
    { id: 'awembley', date: '2017-06-30', set: 'home', anim: 'sad', title: 'The last two nights', lines: ['Your voice is damaged again, right before the final two stadium shows of the tour.'],
      choices: [{ t: 'Cancel and protect your voice', fx: { score: 25, energy: 30, mood: -12 } }, { t: 'Sing anyway', fx: { score: -25, energy: -30 } }],
      fact: 'She cancelled the last two Wembley Stadium shows of her tour in July 2017 because of damage to her vocal cords.' },
  ],
};

const A4 = {
  n: 4, id: 'thirty', title: '30', years: '2018–2022', start: '2018-01-08', end: '2022-08-29',
  intro: ['A divorce, and an album written to explain it to your young son one day.', 'A TV special, a hard decision about Las Vegas, and two nights in Hyde Park.'],
  projects: [{ id: 'thirty', type: 'album', title: '30', songs: 12, release: '2021-11-19', due: '2021-10-22', real: 839000 }],
  singles: [{ project: 'thirty', label: 'Lead single', release: '2021-10-15', due: '2021-10-01' }],
  goals: [{ id: 'atv4', act: 'tv', n: 2, by: '2021-12-31', label: 'Two TV appearances' }, { id: 'avid4', act: 'video', n: 2, by: '2022-03-31', label: 'Shoot 2 music videos' }],
  tours: [{ id: 'bst', name: 'BST Hyde Park', kind: 'headline', open: '2022-07-01', end: '2022-07-02', cities: ['London', 'London'], every: 1, rehearse: 10, cap: 65000, price: 150, venue: 'stadium' }],
  events: [
    { id: 'aonenight', date: '2021-11-14', set: 'tv', title: 'One Night Only', lines: ['A TV concert special filmed at an observatory in Los Angeles, plus a long sit-down interview.'],
      choices: [{ t: 'Open up in the interview', fx: { score: 40, fans: 12, mood: 5 } }, { t: 'Keep it about the music', fx: { score: 30, fans: 10 } }],
      fact: 'Adele One Night Only aired on CBS on November 14, 2021.' },
    { id: 'abrit22', date: '2022-02-08', set: 'awards', title: 'BRIT Awards · Artist of the Year', award: { name: 'Artist of the Year', base: .8, album: 'thirty' }, lines: ['30 is nominated across the night.'], fact: 'At the 2022 BRIT Awards she won Artist of the Year, Album of the Year and Song of the Year.' },
    { id: 'avegas', date: '2022-01-20', set: 'office', title: 'The night before Vegas', who: ['manager'], lines: ['Your residency opens tomorrow. The show is not ready, and you know it.'],
      choices: [{ t: 'Postpone and tell fans the truth', fx: { score: 20, fans: -2, mood: -10 }, then: 'It is the hardest video you have ever recorded.' }, { t: 'Open anyway', fx: { score: -40, fans: -6 } }],
      fact: 'On January 20, 2022, the day before opening night, she postponed her Las Vegas residency in a tearful video, saying the show was not ready.' },
  ],
};

const A5 = {
  n: 5, id: 'weekends', title: 'Weekends with Adele', years: '2022–2024', start: '2022-09-05', end: '2024-12-02',
  intro: ['Las Vegas, finally. A small theater, every weekend, for two years.', 'Plus ten nights in a stadium built just for you in Munich.'],
  projects: [],
  singles: [],
  goals: [{ id: 'areh5', act: 'rehearse', n: 16, by: '2022-11-15', label: 'Rehearse 16 days for the residency' }, { id: 'atv5', act: 'tv', n: 1, by: '2023-12-31', label: 'One TV appearance' }],
  tours: [
    { id: 'wwa1', name: 'Weekends with Adele', kind: 'headline', open: '2022-11-18', end: '2023-11-04', cities: Array(34).fill('Las Vegas'), every: 9, rehearse: 16, cap: 4100, price: 350, venue: 'theater' },
    { id: 'munich', name: 'Adele in Munich', kind: 'headline', open: '2024-08-02', end: '2024-08-31', cities: Array(10).fill('Munich'), every: 3, rehearse: 12, cap: 74000, price: 180, venue: 'stadium' },
    { id: 'wwa2', name: 'Weekends with Adele: the final shows', kind: 'headline', open: '2024-10-25', end: '2024-11-23', cities: Array(10).fill('Las Vegas'), every: 3, rehearse: 6, cap: 4100, price: 400, venue: 'theater' },
  ],
  events: [
    { id: 'avegasopen', date: '2022-11-18', set: 'theater', title: 'Opening night', lines: ['Ten months late, the residency finally opens. It is small, close and personal.'],
      choices: [{ t: 'Walk the aisles and talk to fans', fx: { score: 40, fans: 4, mood: 10 } }, { t: 'Let the songs speak', fx: { score: 30 } }],
      fact: 'Weekends with Adele opened at The Colosseum at Caesars Palace on November 18, 2022.' },
    { id: 'abreak', date: '2024-11-25', set: 'home', title: 'A break', lines: ['After the last show, you tell fans you will not be back for a long time.'], choices: [{ t: 'Rest', fx: { energy: 50, mood: 20 } }], fact: 'After her final Las Vegas show in November 2024, she said she was taking a long break from music.' },
  ],
};

export const ADELE = {
  id: 'adele', name: 'Adele', short: 'Adele', tagline: 'From a London demo to Las Vegas and Munich', years: '2007–2024', home: 'London',
  chapters: [A1, A2, A3, A4, A5],
  genre: () => 'pop',
  label: () => 'XL Recordings / Columbia',
  money: [0, 6e3, 1.5e6, 3e7, 8e7, 1.3e8],
  curve: [['2007-01-01', 3e3], ['2007-10-22', 5e4], ['2008-01-28', 6e5], ['2008-10-18', 2e6], ['2009-02-08', 4e6], ['2011-01-24', 1.2e7], ['2012-02-12', 3e7],
    ['2013-02-24', 3.4e7], ['2015-10-23', 4.5e7], ['2016-06-25', 5.5e7], ['2017-07-01', 5.6e7], ['2021-11-19', 6.2e7], ['2022-11-18', 6.4e7], ['2024-11-30', 6.6e7]],
  looks: {
    1: { hair: 'long', hairCol: '#7a5030', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#c87a6a', top: 'blouse', topCol: '#1a1a1a', topFin: 'matte', bottom: 'skirt', botCol: '#1a1a1a', shoes: 'boots', shoeCol: '#1a1a1a' },
    2: { hair: 'long', hairCol: '#a06a3a', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#c87a6a', top: 'dress', topCol: '#1a1a1a', topFin: 'satin', shoes: 'heels', shoeCol: '#1a1a1a', bangs: true },
    3: { hair: 'long', hairCol: '#c8a070', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#c87a6a', top: 'gown', topCol: '#1a1a2a', topFin: 'sequin', shoes: 'heels', shoeCol: '#1a1a1a' },
    4: { hair: 'long', hairCol: '#e8c46a', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#c87a6a', top: 'gown', topCol: '#f0ece2', topFin: 'satin', shoes: 'heels', shoeCol: '#f0ece2' },
    5: { hair: 'long', hairCol: '#e8c46a', skin: '#f7d7c4', eyes: '#3a5a7a', lips: '#c87a6a', top: 'gown', topCol: '#1a1a1a', topFin: 'sequin', shoes: 'heels', shoeCol: '#1a1a1a', necklace: true },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'abbiss', name: 'Jim Abbiss', cost: 15000, q: 9, speed: 1.15, from: 1, to: 2 },
    { id: 'epworth', name: 'Paul Epworth', cost: 80000, q: 14, speed: 1.2, from: 2 },
    { id: 'rubin', name: 'Rick Rubin', cost: 150000, q: 15, speed: 1.05, from: 2, to: 2 },
    { id: 'kurstin', name: 'Greg Kurstin', cost: 120000, q: 15, speed: 1.25, from: 3 },
    { id: 'inflo', name: 'Inflo', cost: 90000, q: 14, speed: 1.2, from: 4 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'wilson', name: 'Dan Wilson', q: 8, speed: 1.2, from: 2 },
    { id: 'kurstin', name: 'Greg Kurstin', q: 9, speed: 1.25, from: 3 },
    { id: 'jesso', name: 'Tobias Jesso Jr.', q: 7, speed: 1.2, from: 3 },
  ],
};
