// Drake. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;
const NA = ['Toronto', 'Montreal', 'Vancouver', ...US];

const Q1 = {
  n: 1, id: 'sofargone', title: 'So Far Gone', years: '2007–2009', start: '2007-01-08', end: '2009-12-21',
  intro: ['Toronto, 2007. You are an actor on a teen TV drama who raps and sings, and nobody takes the music seriously yet.', 'Free mixtapes are how you get heard.'],
  start_state: { money: 20000, skills: { write: 60, vocal: 58, guitar: 5, stage: 30, media: 50, produce: 20 }, followers: 30000 },
  projects: [
    { id: 'comeback', type: 'album', title: 'Comeback Season', songs: 12, release: '2007-09-01', due: '2007-08-18', real: 0, fast: 1.3 },
    { id: 'sfg', type: 'album', title: 'So Far Gone', songs: 14, release: '2009-02-13', due: '2009-01-30', real: 0 },
    { id: 'sfgep', type: 'rerecord', rrName: 'EP Version', title: 'So Far Gone (EP)', songs: 5, vault: 2, release: '2009-09-15', due: '2009-09-01', real: 73000 },
  ],
  singles: [{ project: 'sfg', label: 'Breakout single', release: '2009-02-15', due: '2009-02-13' }],
  goals: [{ id: 'qfol1', followers: 300000, by: '2009-06-30', label: 'Reach 300K followers' }, { id: 'qgig1', act: 'gig', n: 6, by: '2008-12-31', label: 'Play 6 Toronto shows' }],
  tours: [{ id: 'amw', name: 'Guest on America\'s Most Wanted Tour', kind: 'opener', open: '2009-07-07', end: '2009-08-31', cities: US.slice(0, 18), rehearse: 3, cap: 15000 }],
  events: [
    { id: 'qwayne', date: '2008-06-02', set: 'office', anim: 'phone', title: 'A call from a rap superstar', who: ['wayne'], lines: ['A rap superstar heard your mixtape and wants you to fly to Houston and join him on tour.'],
      choices: [{ t: 'Get on the plane', fx: { score: 45, fans: 10, hype: 10 } }, { t: 'Stay home and finish school', fx: { score: 5 } }],
      fact: 'In 2008 Lil Wayne heard his music and invited him to Houston to join his tour.' },
    { id: 'qsign', date: '2009-06-29', set: 'office', title: 'The bidding war', who: ['wayne', 'exec'], lines: ['Every major label wants you after your free mixtape. Your mentor\'s label makes an offer.'],
      choices: [{ t: 'Sign with your mentor', fx: { score: 45, money: 2000000, flag: 'signed' } }, { t: 'Take the highest bid', fx: { score: 25, money: 3000000, flag: 'signed' } }],
      fact: 'He signed with Young Money Entertainment, Cash Money and Universal Motown on June 29, 2009.' },
  ],
};

const Q2 = {
  n: 2, id: 'thankmelater', title: 'Thank Me Later & Take Care', years: '2010–2013', start: '2010-01-04', end: '2013-02-18',
  intro: ['Your debut album has a huge buzz behind it. Then a second album that mixes rap with late-night R&B.', 'Your own arena tour, with a rising rapper from Compton opening.'],
  projects: [
    { id: 'tml', type: 'album', title: 'Thank Me Later', songs: 14, release: '2010-06-15', due: '2010-05-28', real: 447000, fast: 1.3 },
    { id: 'tc', type: 'album', title: 'Take Care', songs: 18, release: '2011-11-15', due: '2011-10-28', real: 631000 },
  ],
  singles: [{ project: 'tml', label: 'Lead single', release: '2010-03-09', due: '2010-02-23' }, { project: 'tc', label: 'Lead single', release: '2011-10-04', due: '2011-09-20' }],
  goals: [{ id: 'qvid2', act: 'video', n: 3, by: '2011-12-31', label: 'Shoot 3 music videos' }, { id: 'qreh2', act: 'rehearse', n: 12, by: '2012-02-10', label: 'Rehearse 12 days for the arena tour' }],
  tours: [
    { id: 'afh', name: 'Away from Home Tour', kind: 'headline', open: '2010-09-20', end: '2010-11-30', cities: NA.slice(0, 30), rehearse: 12, cap: 8000, price: 60, venue: 'arena' },
    { id: 'clubp', name: 'Club Paradise Tour', kind: 'headline', open: '2012-02-17', end: '2012-04-27', cities: NA.slice(0, 32), rehearse: 14, cap: 15000, price: 85, venue: 'arena' },
  ],
  events: [
    { id: 'qovofest', date: '2010-08-02', set: 'festival', title: 'Your own festival', lines: ['You want a yearly concert in your hometown, with your friends and heroes on stage.'],
      choices: [{ t: 'Start it', fx: { score: 40, fans: 8, money: -300000 } }, { t: 'Not yet', fx: {} }],
      fact: 'He started OVO Fest in Toronto in 2010.' },
    { id: 'qgrammy13', date: '2013-02-10', set: 'awards', title: 'Grammys · Best Rap Album', award: { name: 'Best Rap Album', base: .7, album: 'tc' }, lines: ['Take Care is up for Best Rap Album.'], fact: 'Take Care won Best Rap Album at the 2013 Grammys.' },
  ],
};

const Q3 = {
  n: 3, id: 'nwts', title: 'Nothing Was the Same & Views', years: '2013–2016', start: '2013-02-18', end: '2016-10-10',
  intro: ['You are now one of the biggest names in rap. Three big releases in three years.', 'One of them drops with no warning at all.'],
  projects: [
    { id: 'nwts', type: 'album', title: 'Nothing Was the Same', songs: 13, release: '2013-09-24', due: '2013-09-06', real: 658000 },
    { id: 'iyrtitl', type: 'album', title: 'If You\'re Reading This It\'s Too Late', songs: 17, release: '2015-02-12', due: '2015-02-06', real: 535000, surprise: '2014-10-06' },
    { id: 'views', type: 'album', title: 'Views', songs: 20, release: '2016-04-29', due: '2016-04-08', real: 1040000 },
  ],
  singles: [{ project: 'nwts', label: 'Lead single', release: '2013-08-05', due: '2013-07-22' }, { project: 'views', label: 'Summer single', release: '2016-04-05', due: '2016-03-22' }],
  goals: [{ id: 'qvid3', act: 'video', n: 3, by: '2016-06-30', label: 'Shoot 3 music videos' }, { id: 'qreh3', act: 'rehearse', n: 14, by: '2016-07-15', label: 'Rehearse 14 days for Summer Sixteen' }],
  tours: [
    { id: 'wyliat', name: 'Would You Like a Tour?', kind: 'headline', open: '2013-10-18', end: '2014-03-03', cities: [...NA.slice(0, 30), ...WORLD.slice(0, 10)], rehearse: 14, cap: 16000, price: 90, venue: 'arena' },
    { id: 'ss16', name: 'Summer Sixteen Tour', kind: 'headline', open: '2016-07-20', end: '2016-10-08', cities: NA.slice(0, 40), rehearse: 16, cap: 18000, price: 120, venue: 'arena' },
  ],
  events: [
    { id: 'qsurprise', date: '2015-02-12', set: 'home', title: 'No warning', lines: ['You can drop a whole project tonight with no announcement.'],
      choices: [{ t: 'Drop it at midnight', fx: { score: 40, hype: 20, fans: 8 } }, { t: 'Promote it for a month first', fx: { score: 15, fans: 6 } }],
      fact: 'If You\'re Reading This It\'s Too Late came out with no warning on February 12, 2015.' },
    { id: 'qonedance', date: '2016-09-05', set: 'home', title: 'The biggest song of the year', lines: ['Your dancehall single is the most-streamed song in the world.'],
      choices: [{ t: 'Thank the artists who inspired it', fx: { score: 35, fans: 8 } }, { t: 'Keep moving', fx: { score: 25 } }],
      fact: '"One Dance" became one of the most-streamed songs of 2016 and spent ten weeks at number one in the US.' },
  ],
};

const Q4 = {
  n: 4, id: 'scorpion', title: 'More Life & Scorpion', years: '2016–2019', start: '2016-10-10', end: '2019-06-24',
  intro: ['A "playlist" instead of an album, then a double album, one side rap and one side R&B.', 'A huge tour and a Grammy follow.'],
  projects: [
    { id: 'morelife', type: 'album', title: 'More Life', songs: 16, release: '2017-03-18', due: '2017-03-03', real: 505000, fast: 2 },
    { id: 'scorpion', type: 'album', title: 'Scorpion', songs: 25, release: '2018-06-29', due: '2018-06-08', real: 732000 },
  ],
  singles: [{ project: 'scorpion', label: 'Lead single', release: '2018-01-19', due: '2018-01-05' }, { project: 'scorpion', label: 'Second single', release: '2018-04-06', due: '2018-03-23' }],
  goals: [{ id: 'qvid4', act: 'video', n: 3, by: '2018-09-30', label: 'Shoot 3 music videos' }, { id: 'qreh4', act: 'rehearse', n: 14, by: '2018-08-08', label: 'Rehearse 14 days for the tour' }],
  tours: [{ id: 'a3m', name: 'Aubrey & the Three Migos Tour', kind: 'headline', open: '2018-08-12', end: '2018-11-17', cities: NA.slice(0, 40), rehearse: 18, cap: 18000, price: 140, venue: 'arena' }],
  events: [
    { id: 'qgods', date: '2018-02-16', set: 'city', title: 'Giving it all away', who: ['director'], lines: ['Your video budget is about a million dollars. What if you gave it all away to people in Miami, on camera?'],
      choices: [{ t: 'Give it away', fx: { score: 45, money: -1000000, fans: 15 } }, { t: 'Make a normal video', fx: { score: 15, fans: 6 } }],
      fact: 'For the "God\'s Plan" video in 2018, he gave the video\'s budget of nearly $1 million to people in Miami.' },
    { id: 'qgrammy19', date: '2019-02-10', set: 'awards', title: 'Grammys · Best Rap Song', award: { name: 'Best Rap Song', base: .7 }, lines: ['Your big single is up for Best Rap Song.'], fact: '"God\'s Plan" won Best Rap Song at the 2019 Grammys.' },
  ],
};

const Q5 = {
  n: 5, id: 'clb', title: 'Certified Lover Boy', years: '2020–2023', start: '2020-01-06', end: '2023-12-18',
  intro: ['A viral dance at home during lockdown, a long-delayed album, then a surprise dance record and a joint album.', 'And a stadium-sized arena tour.'],
  projects: [
    { id: 'clb', type: 'album', title: 'Certified Lover Boy', songs: 21, release: '2021-09-03', due: '2021-08-13', real: 613000 },
    { id: 'hn', type: 'album', title: 'Honestly, Nevermind', songs: 14, release: '2022-06-17', due: '2022-06-10', real: 204000, surprise: '2022-01-10' },
    { id: 'fatd', type: 'album', title: 'For All the Dogs', songs: 23, release: '2023-10-06', due: '2023-09-15', real: 402000 },
  ],
  singles: [{ project: 'clb', label: 'Lead single', release: '2021-03-05', due: '2021-02-19' }, { project: 'fatd', label: 'Lead single', release: '2023-08-04', due: '2023-07-21' }],
  goals: [{ id: 'qsoc5', act: 'social', n: 20, by: '2020-12-31', label: 'Post 20 times' }, { id: 'qreh5', act: 'rehearse', n: 14, by: '2023-07-01', label: 'Rehearse 14 days for It\'s All a Blur' }],
  tours: [{ id: 'blur', name: 'It\'s All a Blur Tour', kind: 'headline', open: '2023-07-05', end: '2023-10-09', cities: NA.slice(0, 44), rehearse: 18, cap: 19000, price: 200, venue: 'arena' }],
  events: [
    { id: 'qtoosie', date: '2020-04-03', set: 'home', anim: 'dance', title: 'A dance for lockdown', lines: ['Everyone is stuck at home. A song that comes with its own simple dance could spread fast.'],
      choices: [{ t: 'Film the dance in your empty house', fx: { score: 40, fans: 12, hype: 15 } }, { t: 'Wait for the album', fx: { score: 5 } }],
      fact: '"Toosie Slide" came with its own dance and debuted at number one in April 2020.' },
  ],
};

export const DRAKE = {
  id: 'drake', name: 'Drake', short: 'Drake', tagline: 'From a teen TV drama to the top of the streaming era', years: '2007–2023', home: 'Toronto',
  chapters: [Q1, Q2, Q3, Q4, Q5],
  genre: () => 'hiphop',
  label: S => S.flags.signed || S.ch > 1 ? 'OVO / Young Money / Republic' : 'Independent',
  money: [0, 2e4, 3e6, 2e7, 6e7, 1.2e8],
  curve: [['2007-01-01', 3e4], ['2009-02-13', 4e5], ['2009-06-29', 2e6], ['2010-06-15', 8e6], ['2011-11-15', 1.6e7], ['2013-09-24', 2.8e7], ['2015-02-12', 4e7],
    ['2016-04-29', 6e7], ['2018-06-29', 8.5e7], ['2020-04-03', 9e7], ['2021-09-03', 1e8], ['2023-10-06', 1.1e8], ['2023-12-31', 1.1e8]],
  looks: {
    1: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#b07a52', eyes: '#2a1a10', lips: '#8a5040', top: 'tee', topCol: '#f0f0f0', bottom: 'jeans', botCol: '#3a5a8a', shoes: 'sneakers', shoeCol: '#f0f0f0', hat: 'cap', hatCol: '#1a1a1a' },
    2: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#b07a52', eyes: '#2a1a10', lips: '#8a5040', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'jeans', botCol: '#1a1a22', shoes: 'sneakers', shoeCol: '#1a1a1a' },
    3: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#b07a52', eyes: '#2a1a10', lips: '#8a5040', top: 'hoodie', topCol: '#f2c14a', bottom: 'baggy', botCol: '#1a1a1a', shoes: 'sneakers', shoeCol: '#f0f0f0' },
    4: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#b07a52', eyes: '#2a1a10', lips: '#8a5040', top: 'jacket', topCol: '#4ab6ff', topFin: 'satin', bottom: 'baggy', botCol: '#1a1a1a', shoes: 'sneakers', shoeCol: '#f0f0f0' },
    5: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#b07a52', eyes: '#2a1a10', lips: '#8a5040', top: 'hoodie', topCol: '#1a1a1a', bottom: 'baggy', botCol: '#3a3a3a', shoes: 'sneakers', shoeCol: '#f0f0f0' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: '40', name: 'Noah "40" Shebib', cost: 10000, q: 13, speed: 1.2, from: 1 },
    { id: 'boi1da', name: 'Boi-1da', cost: 40000, q: 13, speed: 1.3, from: 1 },
    { id: 'hitboy', name: 'A hitmaker crew', cost: 120000, q: 14, speed: 1.35, from: 3 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'quentin', name: 'Quentin Miller', q: 6, speed: 1.3, from: 3, to: 3 },
    { id: 'ovo', name: 'The OVO team', q: 6, speed: 1.3, from: 2 },
  ],
};
