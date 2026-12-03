// Doja Cat. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;

const J1 = {
  n: 1, id: 'amala', title: 'Amala', years: '2014–2019', start: '2014-01-06', end: '2019-06-24',
  intro: ['Los Angeles. You make songs in your bedroom and post them online, and a label signs you as a teenager.', 'Years go by. It will take something weird to break through.'],
  start_state: { money: 2000, skills: { write: 60, vocal: 62, guitar: 5, stage: 25, media: 45, produce: 40 }, followers: 8000 },
  projects: [
    { id: 'purrr', type: 'ep', title: 'Purrr!', songs: 5, release: '2014-08-05', due: '2014-07-22', real: 0 },
    { id: 'amala', type: 'album', title: 'Amala', songs: 13, release: '2018-03-30', due: '2018-03-02', real: 0 },
  ],
  singles: [{ project: 'amala', label: 'Album single', release: '2017-10-13', due: '2017-09-29' }],
  goals: [{ id: 'jfol1', followers: 1000000, by: '2018-12-31', label: 'Reach 1M followers' }, { id: 'jsoc1', act: 'social', n: 30, by: '2018-12-31', label: 'Post 30 times' }],
  tours: [{ id: 'amalatour', name: 'Amala Tour', kind: 'headline', open: '2019-02-01', end: '2019-03-15', cities: US.slice(0, 16), rehearse: 6, cap: 1500, price: 25, venue: 'theater' }],
  events: [
    { id: 'jsigned', date: '2014-03-03', set: 'office', title: 'A record deal at 17', who: ['exec'], lines: ['A label that heard your songs online wants to sign you.'],
      choices: [{ t: 'Sign', fx: { score: 30, money: 30000, flag: 'signed' } }, { t: 'Stay independent', fx: { score: 5 } }],
      fact: 'She signed to Kemosabe Records and RCA in 2014 after her early songs caught attention online.' },
    { id: 'jmoo', date: '2018-08-10', set: 'film', anim: 'dance', winAnim: 'spin', costume: { top: 'hoodie', topFin: 'cow', bottom: 'slacks', botFin: 'cow', hat: 'cow', shoes: 'boots', shoeCol: '#1a1a1a' }, title: 'A joke song', lines: ['Bored on a day off, you write a silly song about being a cow and film a video in one day, in a cow costume, in front of a green screen.'],
      choices: [{ t: 'Post it', fx: { score: 50, fans: 40, hype: 25 }, then: 'It goes viral overnight. Everyone wants to know who you are.' }, { t: 'Too weird, keep it private', fx: { score: 0 } }],
      fact: 'Her homemade "Mooo!" video went viral in August 2018 and made her famous online.' },
  ],
};

const J2 = {
  n: 2, id: 'hotpink', title: 'Hot Pink', years: '2019–2020', start: '2019-06-24', end: '2020-12-21',
  intro: ['Now people are listening. Your second album mixes rap, pop and disco.', 'A short-video app is about to turn one of your songs into a dance everyone knows.'],
  projects: [{ id: 'hp', type: 'album', title: 'Hot Pink', songs: 12, release: '2019-11-07', due: '2019-10-18', real: 0, fast: 1.4 }],
  singles: [{ project: 'hp', label: 'Lead single', release: '2019-08-16', due: '2019-08-02' }, { project: 'hp', label: 'Disco single', release: '2020-01-28', due: '2020-01-14' }],
  goals: [{ id: 'jvid2', act: 'video', n: 3, by: '2020-06-30', label: 'Shoot 3 music videos' }, { id: 'jsoc2', act: 'social', n: 25, by: '2020-06-30', label: 'Post 25 times' }],
  tours: [],
  events: [
    { id: 'jsayso', date: '2020-03-02', set: 'home', anim: 'dance', title: 'A dance goes viral', lines: ['Millions of people are doing a dance to your disco song on a video app.'],
      choices: [{ t: 'Join in and post your own', fx: { score: 40, fans: 25, hype: 20 } }, { t: 'Let it happen without you', fx: { score: 20, fans: 15 } }],
      fact: '"Say So" took off through a TikTok dance in early 2020, and its remix with Nicki Minaj reached number one in May 2020.' },
    { id: 'jvma20', date: '2020-08-30', set: 'awards', title: 'VMAs · Best New Artist', award: { name: 'Best New Artist', base: .7 }, lines: ['You are nominated for Best New Artist.'], fact: 'She won Best New Artist at the 2020 MTV VMAs.' },
  ],
};

const J3 = {
  n: 3, id: 'planether', title: 'Planet Her', years: '2021–2022', start: '2021-01-04', end: '2022-12-19',
  intro: ['A concept album set on another planet, packed with features.', 'You also host the biggest music video awards show.'],
  projects: [{ id: 'ph', type: 'album', title: 'Planet Her', songs: 14, release: '2021-06-25', due: '2021-06-04', real: 0, fast: 1.3 }],
  singles: [{ project: 'ph', label: 'Duet single', release: '2021-04-09', due: '2021-03-26' }],
  goals: [{ id: 'jvid3', act: 'video', n: 3, by: '2021-12-31', label: 'Shoot 3 music videos' }, { id: 'jtv3', act: 'tv', n: 2, by: '2022-06-30', label: 'Two TV performances' }],
  tours: [],
  events: [
    { id: 'jhost', date: '2021-09-12', set: 'awards', title: 'Hosting the VMAs', lines: ['You host the whole show, with costume changes all night.'],
      choices: [{ t: 'Be funny and weird', fx: { score: 40, fans: 8 } }, { t: 'Keep it short and smooth', fx: { score: 25, fans: 5 } }],
      fact: 'She hosted the 2021 MTV Video Music Awards.' },
    { id: 'jgrammy22', date: '2022-04-03', set: 'awards', title: 'Grammys · Best Pop Duo/Group Performance', award: { name: 'Best Pop Duo/Group Performance', base: .75 }, lines: ['Your duet single is nominated.'], fact: '"Kiss Me More" featuring SZA won Best Pop Duo/Group Performance at the 2022 Grammys, her first Grammy.' },
  ],
};

const J4 = {
  n: 4, id: 'scarlet', title: 'Scarlet', years: '2023–2024', start: '2023-01-09', end: '2024-05-06',
  intro: ['You want to be taken seriously as a rapper. A darker, harder album, and a new look to match.', 'Your first arena tour and a Coachella headline slot follow.'],
  projects: [{ id: 'scarlet', type: 'album', title: 'Scarlet', songs: 17, release: '2023-09-22', due: '2023-08-25', real: 0 }],
  singles: [{ project: 'scarlet', label: 'Lead single', release: '2023-08-04', due: '2023-07-21' }],
  goals: [{ id: 'jreh4', act: 'rehearse', n: 12, by: '2023-10-28', label: 'Rehearse 12 days for The Scarlet Tour' }, { id: 'jvid4', act: 'video', n: 2, by: '2023-12-31', label: 'Shoot 2 music videos' }],
  tours: [{ id: 'scarlettour', name: 'The Scarlet Tour', kind: 'headline', open: '2023-10-31', end: '2023-12-13', cities: US.slice(0, 22), rehearse: 14, cap: 16000, price: 100, venue: 'arena' }],
  events: [
    { id: 'jptr', date: '2023-09-11', set: 'home', title: 'A rap song at number one', lines: ['Your hard-edged lead single climbs all the way to the top.'],
      choices: [{ t: 'Celebrate with fans', fx: { score: 35, fans: 8 } }, { t: 'Stay mysterious', fx: { score: 25, hype: 8 } }],
      fact: '"Paint the Town Red" reached number one on the Billboard Hot 100 in September 2023.' },
    { id: 'jcoach', date: '2024-04-14', set: 'festnight', anim: 'dance', title: 'Coachella · Headliner', lines: ['You close the festival\'s Sunday night.'],
      choices: [{ t: 'A wild, theatrical show', fx: { score: 45, fans: 10, hype: 10 } }, { t: 'Rap-focused and raw', fx: { score: 35, fans: 8 } }],
      fact: 'She headlined Coachella on Sunday nights in April 2024.' },
  ],
};

export const DOJA = {
  id: 'doja', name: 'Doja Cat', short: 'Doja', tagline: 'From a viral bedroom video to headlining Coachella', years: '2014–2024', home: 'Los Angeles',
  chapters: [J1, J2, J3, J4],
  genre: n => n === 4 ? 'hiphop' : 'pop',
  label: S => S.flags.signed || S.ch > 1 ? 'Kemosabe / RCA Records' : 'Independent',
  money: [0, 2e3, 6e5, 4e6, 1.2e7],
  curve: [['2014-01-01', 8e3], ['2014-08-05', 4e4], ['2018-03-30', 2e5], ['2018-08-10', 1.5e6], ['2019-11-07', 5e6], ['2020-05-16', 1.5e7], ['2020-12-31', 2e7],
    ['2021-06-25', 3e7], ['2022-04-03', 3.6e7], ['2023-09-22', 4.2e7], ['2024-04-21', 4.6e7], ['2024-05-31', 4.6e7]],
  looks: {
    1: { hair: 'curly', hairCol: '#1a1410', skin: '#a8704b', eyes: '#2a1a10', lips: '#a0604a', top: 'tee', topCol: '#ff7aa2', bottom: 'jeans', botCol: '#3a5a8a', shoes: 'sneakers', shoeCol: '#f0f0f0' },
    2: { hair: 'curly', hairCol: '#ff7aa2', skin: '#a8704b', eyes: '#2a1a10', lips: '#ff7aa2', top: 'crop', topCol: '#ff7aa2', topFin: 'satin', bottom: 'skirt', botCol: '#ff7aa2', shoes: 'heels', shoeCol: '#ff7aa2' },
    3: { hair: 'long', hairCol: '#e8c46a', skin: '#a8704b', eyes: '#2a1a10', lips: '#c87a6a', top: 'bodysuit', topCol: '#c8a050', topFin: 'sequin', bottom: 'none', shoes: 'heels', shoeCol: '#c8a050' },
    4: { hair: 'buzz', hairCol: '#1a1410', skin: '#a8704b', eyes: '#2a1a10', lips: '#c8102e', top: 'bodysuit', topCol: '#c8102e', topFin: 'leather', bottom: 'none', shoes: 'boots', shoeCol: '#c8102e' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'yeti', name: 'Yeti Beats', cost: 10000, q: 10, speed: 1.2, from: 1 },
    { id: 'tyson', name: 'Tyson Trax', cost: 30000, q: 12, speed: 1.25, from: 2 },
    { id: 'drluke', name: 'A pop hitmaker team', cost: 100000, q: 14, speed: 1.3, from: 2 },
    { id: 'earth', name: 'Earl on the Beat', cost: 70000, q: 13, speed: 1.25, from: 4 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'yeti', name: 'Yeti Beats', q: 6, speed: 1.2, from: 1 },
  ],
};
