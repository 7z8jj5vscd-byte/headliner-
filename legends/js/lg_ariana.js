// Ariana Grande. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;

const R1 = {
  n: 1, id: 'yourstruly', title: 'Yours Truly', years: '2012–2014', start: '2012-01-02', end: '2014-02-24',
  intro: ['Los Angeles, 2012. You play a red-haired character on a kids\' TV show, and you post singing covers online.', 'Your label wants a debut album. You want it to sound like the 90s R&B you grew up on.'],
  start_state: { money: 40000, skills: { write: 50, vocal: 80, guitar: 10, stage: 40, media: 55, produce: 15 }, followers: 900000, catalog: [{ title: 'Online covers', n: 12, date: '2011-06-01' }] },
  projects: [{ id: 'yt', type: 'album', title: 'Yours Truly', songs: 12, release: '2013-08-30', due: '2013-08-02', real: 138000 }],
  singles: [{ project: 'yt', label: 'Lead single', release: '2013-03-26', due: '2013-03-12' }],
  goals: [{ id: 'rfol1', followers: 3000000, by: '2013-08-31', label: 'Reach 3M followers by release day' }, { id: 'rtv1', act: 'tv', n: 3, by: '2013-12-31', label: 'Three TV performances' }],
  tours: [{ id: 'listening', name: 'The Listening Sessions', kind: 'headline', open: '2013-09-02', end: '2013-10-08', cities: US.slice(0, 16), rehearse: 6, cap: 2500, price: 40, venue: 'theater' }],
  events: [
    { id: 'rtvshow', date: '2012-03-05', set: 'film', title: 'Two careers at once', who: ['manager'], lines: ['Your TV show films all week. The album needs your evenings and weekends.'],
      choices: [{ t: 'Do both, whatever it takes', fx: { score: 30, energy: -20, fans: 6 } }, { t: 'Slow the album down', fx: { score: 5 } }],
      fact: 'She starred on Nickelodeon\'s Victorious and Sam & Cat while making her first album.' },
    { id: 'rmariah', date: '2013-09-09', set: 'awards', title: 'The comparisons', lines: ['Critics keep comparing your voice and whistle notes to a 90s diva.'],
      choices: [{ t: 'Call it an honor', fx: { score: 30, fans: 5 } }, { t: 'Insist on your own sound', fx: { score: 20, hype: 4 } }],
      fact: 'Yours Truly debuted at number one in the US in 2013, and critics often compared her voice to Mariah Carey\'s.' },
  ],
};

const R2 = {
  n: 2, id: 'myeverything', title: 'My Everything', years: '2014–2015', start: '2014-02-24', end: '2015-11-02',
  intro: ['Pop wants you now. A Swedish hitmaker, a rap feature, and a song with two other pop stars.', 'Your first arena tour is coming.'],
  projects: [{ id: 'me', type: 'album', title: 'My Everything', songs: 12, release: '2014-08-25', due: '2014-07-28', real: 169000, fast: 1.3 }],
  singles: [{ project: 'me', label: 'Lead single', release: '2014-04-28', due: '2014-04-14' }, { project: 'me', label: 'Trio single', release: '2014-07-29', due: '2014-07-15' }],
  goals: [{ id: 'rvid2', act: 'video', n: 3, by: '2014-12-31', label: 'Shoot 3 music videos' }, { id: 'rreh2', act: 'rehearse', n: 12, by: '2015-02-15', label: 'Rehearse 12 days for The Honeymoon Tour' }],
  tours: [{ id: 'honeymoon', name: 'The Honeymoon Tour', kind: 'headline', open: '2015-02-18', end: '2015-10-30', cities: [...US.slice(0, 30), ...WORLD.slice(0, 16)], rehearse: 16, cap: 14000, price: 80, venue: 'arena' }],
  events: [
    { id: 'rvma14', date: '2014-08-24', set: 'awards', anim: 'dance', fx: ['lights', 'spot'], title: 'VMAs · Opening performance', lines: ['You open the show the night before your album comes out.'],
      choices: [{ t: 'A big, bright opener', fx: { score: 40, fans: 10, hype: 12 } }, { t: 'Something smaller and vocal', fx: { score: 25, fans: 6 } }],
      fact: 'She opened the 2014 MTV VMAs, the night before My Everything was released.' },
  ],
};

const R3 = {
  n: 3, id: 'dangerouswoman', title: 'Dangerous Woman', years: '2015–2017', start: '2015-11-02', end: '2017-09-25',
  intro: ['A darker, more grown-up record. You want people to hear your voice before your image.', 'A world tour follows.'],
  projects: [{ id: 'dw', type: 'album', title: 'Dangerous Woman', songs: 11, release: '2016-05-20', due: '2016-04-22', real: 175000 }],
  singles: [{ project: 'dw', label: 'Title single', release: '2016-03-11', due: '2016-02-26' }, { project: 'dw', label: 'Second single', release: '2016-05-17', due: '2016-05-03' }],
  goals: [{ id: 'rvid3', act: 'video', n: 2, by: '2016-09-30', label: 'Shoot 2 music videos' }, { id: 'rreh3', act: 'rehearse', n: 12, by: '2017-02-01', label: 'Rehearse 12 days for the world tour' }],
  tours: [{ id: 'dwtour', name: 'Dangerous Woman Tour', kind: 'headline', open: '2017-02-03', end: '2017-09-21', cities: [...US.slice(0, 30), ...WORLD.slice(0, 20)], rehearse: 16, cap: 15000, price: 90, venue: 'arena' }],
  events: [
    { id: 'rsnl', date: '2016-03-12', set: 'tv', title: 'Hosting a comedy show', who: ['host'], lines: ['You are asked to host and be the musical guest on a famous late-night comedy show.'],
      choices: [{ t: 'Host and do impressions', fx: { score: 40, fans: 10 } }, { t: 'Just sing', fx: { score: 20, fans: 5 } }],
      fact: 'She hosted and was the musical guest on Saturday Night Live in March 2016, and became known for her celebrity impressions.' },
  ],
};

const R4 = {
  n: 4, id: 'sweetener', title: 'Sweetener & thank u, next', years: '2017–2019', start: '2017-10-02', end: '2019-12-23',
  intro: ['After a terrible year, you make a hopeful album. Then life changes again, and you make another album in weeks.', 'Two albums in six months, a world tour, and the top slot at a desert festival.'],
  projects: [
    { id: 'sw', type: 'album', title: 'Sweetener', songs: 15, release: '2018-08-17', due: '2018-07-20', real: 231000 },
    { id: 'tun', type: 'album', title: 'thank u, next', songs: 12, release: '2019-02-08', due: '2019-01-25', real: 360000, surprise: '2018-08-27' },
  ],
  singles: [{ project: 'sw', label: 'Lead single', release: '2018-04-20', due: '2018-04-06' }, { project: 'tun', label: 'Title single', release: '2018-11-03', due: '2018-11-01' }],
  goals: [{ id: 'rvid4', act: 'video', n: 3, by: '2019-02-28', label: 'Shoot 3 music videos' }, { id: 'rreh4', act: 'rehearse', n: 14, by: '2019-03-15', label: 'Rehearse 14 days for the world tour' }],
  tours: [{ id: 'swt', name: 'Sweetener World Tour', kind: 'headline', open: '2019-03-18', end: '2019-12-22', cities: [...US.slice(0, 34), ...WORLD.slice(0, 22)], rehearse: 20, cap: 17000, price: 120, venue: 'arena' }],
  events: [
    { id: 'rgrammy19', date: '2019-02-10', set: 'awards', title: 'Grammys · Best Pop Vocal Album', award: { name: 'Best Pop Vocal Album', base: .7, album: 'sw' }, lines: ['Sweetener is nominated.'], fact: 'Sweetener won Best Pop Vocal Album at the 2019 Grammys, her first Grammy.' },
    { id: 'rcoach', date: '2019-04-14', set: 'festnight', anim: 'dance', title: 'Coachella · Headliner', lines: ['You headline the festival\'s final night, one of the youngest headliners ever.'],
      choices: [{ t: 'Bring out surprise guests', fx: { score: 45, fans: 10, hype: 10 } }, { t: 'Keep the focus on your songs', fx: { score: 35, fans: 8 } }],
      fact: 'She headlined Coachella in April 2019, one of the youngest headliners in the festival\'s history.' },
  ],
};

const R5 = {
  n: 5, id: 'positions', title: 'Positions', years: '2020–2021', start: '2020-01-06', end: '2021-12-20',
  intro: ['The world stops touring. You make music at home: a dance duet, then a soft, romantic album.', 'A judge\'s chair on a singing show comes next.'],
  projects: [
    { id: 'rainonme', type: 'single', title: 'A dance duet', songs: 1, release: '2020-05-22', due: '2020-05-08', real: 0 },
    { id: 'pos', type: 'album', title: 'Positions', songs: 14, release: '2020-10-30', due: '2020-10-09', real: 174000 },
  ],
  singles: [{ project: 'pos', label: 'Title single', release: '2020-10-23', due: '2020-10-09' }],
  goals: [{ id: 'rsoc5', act: 'social', n: 20, by: '2020-12-31', label: 'Post 20 times to stay close to fans' }, { id: 'rtv5', act: 'tv', n: 2, by: '2021-12-01', label: 'Two TV appearances' }],
  tours: [],
  events: [
    { id: 'rgrammy21', date: '2021-03-14', set: 'awards', title: 'Grammys · Best Pop Duo/Group Performance', award: { name: 'Best Pop Duo/Group Performance', base: .75 }, lines: ['Your dance duet is nominated.'], fact: '"Rain on Me" with Lady Gaga won Best Pop Duo/Group Performance at the 2021 Grammys.' },
    { id: 'rvoice', date: '2021-03-29', set: 'tv', title: 'A judge on a singing show', who: ['host'], lines: ['A big TV singing competition wants you as a coach.'],
      choices: [{ t: 'Say yes', fx: { score: 25, fans: 6, money: 2000000, energy: -10 } }, { t: 'Pass', fx: {} }],
      fact: 'She joined The Voice as a coach in 2021.' },
  ],
};

const R6 = {
  n: 6, id: 'wicked', title: 'eternal sunshine & Wicked', years: '2022–2025', start: '2022-01-03', end: '2025-03-10',
  intro: ['The role you dreamed about as a kid: a witch in a huge film musical.', 'Between filming days, a new album about endings and new starts.'],
  projects: [{ id: 'es', type: 'album', title: 'eternal sunshine', songs: 13, release: '2024-03-08', due: '2024-02-09', real: 227000 }],
  singles: [{ project: 'es', label: 'Lead single', release: '2024-01-12', due: '2023-12-29' }],
  goals: [{ id: 'rvid6', act: 'video', n: 2, by: '2024-06-30', label: 'Shoot 2 music videos' }, { id: 'rtv6', act: 'tv', n: 3, by: '2025-02-28', label: 'Three TV appearances for the film' }],
  tours: [],
  events: [
    { id: 'rwicked', date: '2022-01-10', set: 'film', title: 'The audition', who: ['director'], movie: { title: 'Wicked', role: 'Glinda', shoot: '2022-12-05', days: 30, release: '2024-11-22', pay: 2000000 },
      lines: ['A film version of a hit stage musical. You audition with everything you have.'], choices: [{ t: 'Take the role', fx: { movie: true, score: 40 } }, { t: 'Stay with music', fx: {} }],
      fact: 'She played Glinda in Wicked, released November 22, 2024, and earned an Oscar nomination for the role.' },
    { id: 'roscar', date: '2025-03-02', set: 'awards', title: 'The Oscars', lines: ['You are nominated for Best Supporting Actress, and you open the show with a song from the film.'],
      choices: [{ t: 'Sing it with your co-star', fx: { score: 50, fans: 10 } }], fact: 'She was nominated for the Academy Award for Best Supporting Actress and performed at the 2025 Oscars.' },
  ],
};

export const ARIANA = {
  id: 'ariana', name: 'Ariana Grande', short: 'Ariana', tagline: 'From kids\' TV to arenas, Coachella and Wicked', years: '2012–2025', home: 'Los Angeles',
  chapters: [R1, R2, R3, R4, R5, R6],
  genre: () => 'pop',
  label: () => 'Republic Records',
  money: [0, 4e4, 3e6, 1.2e7, 3e7, 6e7, 9e7],
  curve: [['2012-01-01', 5e5], ['2013-03-26', 2e6], ['2013-08-30', 6e6], ['2014-08-25', 2e7], ['2015-10-30', 3e7], ['2016-05-20', 3.8e7], ['2018-08-17', 5.5e7],
    ['2019-02-08', 7e7], ['2019-12-22', 7.5e7], ['2020-10-30', 8e7], ['2024-03-08', 9e7], ['2024-11-22', 1e8], ['2025-03-31', 1.05e8]],
  looks: {
    1: { hair: 'ponytail', hairCol: '#c8102e', skin: '#e5b08e', eyes: '#3a2010', lips: '#c87a6a', top: 'dress', topCol: '#ff9ad5', topFin: 'satin', shoes: 'heels', shoeCol: '#f0f0f0' },
    2: { hair: 'ponytail', hairCol: '#7a3b1b', skin: '#e5b08e', eyes: '#3a2010', lips: '#c87a6a', top: 'crop', topCol: '#f0f0f0', topFin: 'satin', bottom: 'skirt', botCol: '#f0f0f0', shoes: 'boots', shoeCol: '#f0f0f0' },
    3: { hair: 'ponytail', hairCol: '#3a2618', skin: '#e5b08e', eyes: '#3a2010', lips: '#c87a6a', top: 'bodysuit', topCol: '#1a1a1a', topFin: 'leather', bottom: 'none', shoes: 'boots', shoeCol: '#1a1a1a' },
    4: { hair: 'ponytail', hairCol: '#3a2618', skin: '#e5b08e', eyes: '#3a2010', lips: '#c87a6a', top: 'hoodie', topCol: '#c8a8f0', bottom: 'none', shoes: 'boots', shoeCol: '#f0f0f0' },
    5: { hair: 'ponytail', hairCol: '#3a2618', skin: '#e5b08e', eyes: '#3a2010', lips: '#c87a6a', top: 'dress', topCol: '#f0ece2', topFin: 'satin', shoes: 'heels', shoeCol: '#f0ece2' },
    6: { hair: 'long', hairCol: '#f0e0b0', skin: '#e5b08e', eyes: '#3a2010', lips: '#ff7aa2', top: 'gown', topCol: '#ff9ad5', topFin: 'sequin', shoes: 'heels', shoeCol: '#ff9ad5' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'babyface', name: 'Babyface', cost: 80000, q: 13, speed: 1.15, from: 1, to: 2 },
    { id: 'max', name: 'Max Martin', cost: 150000, q: 16, speed: 1.35, from: 2 },
    { id: 'pharrell', name: 'Pharrell Williams', cost: 120000, q: 14, speed: 1.25, from: 4 },
    { id: 'tommy', name: 'Tommy Brown', cost: 60000, q: 13, speed: 1.35, from: 4 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'savan', name: 'Savan Kotecha', q: 8, speed: 1.3, from: 2 },
    { id: 'victoria', name: 'Victoria Monét', q: 8, speed: 1.3, from: 4 },
  ],
};
