// Kendrick Lamar. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;

const K1 = {
  n: 1, id: 'section80', title: 'Section.80', years: '2010–2011', start: '2010-01-04', end: '2011-12-19',
  intro: ['Compton, 2010. You rap under your real name now, signed to a small independent label run out of a home studio.', 'Two projects in two years. Make Los Angeles listen.'],
  start_state: { money: 2000, skills: { write: 66, vocal: 48, guitar: 5, stage: 30, media: 15, produce: 25 }, followers: 1500 },
  projects: [
    { id: 'od', type: 'album', title: 'Overly Dedicated', songs: 14, release: '2010-09-14', due: '2010-08-31', real: 0, fast: 1.3 },
    { id: 's80', type: 'album', title: 'Section.80', songs: 16, release: '2011-07-02', due: '2011-06-15', real: 5000 },
  ],
  singles: [{ project: 's80', label: 'First single', release: '2011-04-26', due: '2011-04-12' }],
  goals: [
    { id: 'kgig1', act: 'gig', n: 8, by: '2010-12-31', label: 'Play 8 local shows' },
    { id: 'kfol1', followers: 60000, by: '2011-08-31', label: 'Reach 60K followers' },
  ],
  tours: [],
  events: [
    { id: 'kname', date: '2010-02-01', set: 'bedroom', title: 'Your own name', lines: ['You have been rapping under a nickname since you were a teenager.', 'Your next project could carry your real name.'],
      choices: [{ t: 'Use your real name', fx: { score: 30, hype: 6 }, then: 'It feels like you are finally telling your own story.' }, { t: 'Keep the nickname', fx: { score: 5 } }],
      fact: 'Around 2009–2010 he dropped the name K.Dot and started releasing music as Kendrick Lamar.' },
    { id: 'kcrown', date: '2011-08-22', set: 'arena', anim: 'point', title: 'Passing the torch', who: ['dre'], lines: ['On stage at a big Los Angeles show, West Coast legends call you up and name you the new voice of the West Coast.'],
      choices: [{ t: 'Thank them and promise to carry it', fx: { score: 40, fans: 12, hype: 10 } }, { t: 'Stay humble and let the music answer', fx: { score: 30, fans: 8 } }],
      fact: 'In August 2011, at a concert in Los Angeles, Dr. Dre, Snoop Dogg and The Game brought him on stage and called him the new king of the West Coast.' },
  ],
};

const K2 = {
  n: 2, id: 'gkmc', title: 'good kid, m.A.A.d city', years: '2012–2013', start: '2012-01-02', end: '2013-12-30',
  intro: ['A major label partnership with a hip-hop legend. Your first studio album.', 'You want it to tell one story, start to finish: a day in your neighborhood as a teenager.'],
  projects: [{ id: 'gkmc', type: 'album', title: 'good kid, m.A.A.d city', songs: 12, release: '2012-10-22', due: '2012-09-24', real: 242000 }],
  singles: [{ project: 'gkmc', label: 'Lead single', release: '2012-07-31', due: '2012-07-17' }, { project: 'gkmc', label: 'Second single', release: '2012-10-02', due: '2012-09-18' }],
  goals: [{ id: 'kvid2', act: 'video', n: 2, by: '2013-03-31', label: 'Shoot 2 music videos' }, { id: 'kradio2', act: 'radio', n: 4, by: '2012-12-31', label: 'Four radio visits' }],
  tours: [
    { id: 'clubparadise', name: 'Opening on the Club Paradise Tour', kind: 'opener', open: '2012-02-17', end: '2012-04-27', cities: US.slice(0, 20), rehearse: 4, cap: 15000 },
    { id: 'gkmctour', name: 'good kid, m.A.A.d city World Tour', kind: 'headline', open: '2013-05-01', end: '2013-07-31', cities: [...US.slice(0, 16), ...WORLD.slice(0, 8)], rehearse: 12, cap: 6000, price: 45, venue: 'arena' },
  ],
  events: [
    { id: 'kaftermath', date: '2012-03-08', set: 'office', title: 'The big deal', who: ['dre'], lines: ['Aftermath and Interscope want you. Your indie label stays as your partner.'],
      choices: [{ t: 'Sign as a team, with your label', fx: { score: 45, money: 250000, flag: 'signed' }, then: 'Your crew stays your crew.' }, { t: 'Push for a bigger advance', fx: { score: 25, money: 500000, flag: 'signed', hype: -4 } }],
      fact: 'In March 2012 he signed with Aftermath and Interscope in a joint deal with Top Dawg Entertainment.' },
    { id: 'kstory', date: '2012-06-04', set: 'studio', title: 'A short film for the ears', lines: ['Your album has skits and voicemails tying the songs together, like a movie.'],
      choices: [{ t: 'Keep every skit. It is the story', fx: { score: 35 } }, { t: 'Cut them for radio', fx: { score: 10, fans: 2 } }],
      fact: 'good kid, m.A.A.d city was billed as "a short film by Kendrick Lamar" and is tied together with skits and voicemails.' },
  ],
};

const K3 = {
  n: 3, id: 'tpab', title: 'To Pimp a Butterfly', years: '2014–2016', start: '2014-01-06', end: '2016-03-28',
  intro: ['You lose Best Rap Album at your first Grammys. Then you go somewhere no one expects: jazz, funk and spoken word.', 'Make the album you need to make, not the one they want.'],
  projects: [
    { id: 'tpab', type: 'album', title: 'To Pimp a Butterfly', songs: 16, release: '2015-03-15', due: '2015-02-16', real: 324000 },
    { id: 'untitled', type: 'rerecord', rrName: 'Demo', title: 'untitled unmastered.', songs: 8, release: '2016-03-04', due: '2016-02-19', real: 178000, surprise: '2016-01-11' },
  ],
  singles: [{ project: 'tpab', label: 'Lead single', release: '2014-09-23', due: '2014-09-09' }, { project: 'tpab', label: 'Second single', release: '2015-03-31', due: '2015-03-17' }],
  goals: [{ id: 'kgig3', act: 'gig', n: 6, by: '2015-12-31', label: 'Play 6 intimate shows' }, { id: 'ktv3', act: 'tv', n: 2, by: '2016-02-28', label: 'Two TV performances' }],
  tours: [{ id: 'kunta', name: 'Kunta\'s Groove Sessions', kind: 'headline', open: '2015-10-16', end: '2015-11-07', cities: ['San Francisco', 'Los Angeles', 'Chicago', 'Detroit', 'Washington', 'New York', 'Philadelphia', 'Atlanta'], rehearse: 10, cap: 2500, price: 60, venue: 'theater' }],
  events: [
    { id: 'kgrammy14', date: '2014-01-26', set: 'awards', title: 'Grammys · Best Rap Album', award: { name: 'Best Rap Album', base: .25, album: 'gkmc' }, lines: ['Seven nominations at your first Grammys.'], fact: 'good kid, m.A.A.d city was nominated for Best Rap Album at the 2014 Grammys but did not win.' },
    { id: 'kjazz', date: '2014-04-07', set: 'studio', title: 'A live band in the studio', lines: ['Jazz players, a bass virtuoso and a funk pioneer want to play on your record.'],
      choices: [{ t: 'Build the album around live players', fx: { score: 45, hype: 6 }, then: 'It sounds like nothing else in rap right now.' }, { t: 'Stick to beats', fx: { score: 15 } }],
      fact: 'To Pimp a Butterfly featured jazz musicians including Kamasi Washington and Thundercat, plus George Clinton.' },
    { id: 'kgrammy15', date: '2015-02-08', set: 'awards', title: 'Grammys · Best Rap Performance', award: { name: 'Best Rap Performance', base: .55 }, lines: ['Your new single is nominated.'], fact: 'His single "i" won Best Rap Performance and Best Rap Song at the 2015 Grammys.' },
    { id: 'kgrammy16', date: '2016-02-15', set: 'awards', title: 'Grammys · Best Rap Album', award: { name: 'Best Rap Album', base: .7, album: 'tpab' }, lines: ['Eleven nominations. You also perform, and you want it to be unforgettable.'], fact: 'At the 2016 Grammys he won five awards including Best Rap Album, and gave a celebrated live performance.' },
  ],
};

const K4 = {
  n: 4, id: 'damn', title: 'DAMN.', years: '2016–2018', start: '2016-04-04', end: '2018-12-17',
  intro: ['After an album that critics studied like a book, you want something direct and hard-hitting.', 'Then a film soundtrack, a stadium tour and a prize no rapper has ever won.'],
  projects: [
    { id: 'damn', type: 'album', title: 'DAMN.', songs: 14, release: '2017-04-14', due: '2017-03-17', real: 603000 },
    { id: 'bp', type: 'album', title: 'Black Panther: The Album', songs: 14, release: '2018-02-09', due: '2018-01-19', real: 154000, fast: 1.3 },
  ],
  singles: [{ project: 'damn', label: 'Lead single', release: '2017-03-30', due: '2017-03-16' }, { project: 'bp', label: 'Soundtrack single', release: '2018-01-04', due: '2017-12-21' }],
  goals: [{ id: 'kvid4', act: 'video', n: 3, by: '2017-12-31', label: 'Shoot 3 music videos' }, { id: 'kreh4', act: 'rehearse', n: 10, by: '2017-07-10', label: 'Rehearse 10 days for the arena tour' }],
  tours: [
    { id: 'damntour', name: 'The DAMN. Tour', kind: 'headline', open: '2017-07-12', end: '2018-03-27', cities: [...US.slice(0, 30), ...WORLD.slice(0, 12)], rehearse: 18, cap: 16000, price: 90, venue: 'arena' },
    { id: 'champ', name: 'The Championship Tour', kind: 'headline', open: '2018-05-10', end: '2018-06-28', cities: US.slice(0, 24), rehearse: 10, cap: 18000, price: 85, venue: 'arena' },
  ],
  events: [
    { id: 'kcoach17', date: '2017-04-23', set: 'festnight', title: 'Coachella · Headliner', lines: ['You close the festival on Sunday, days after the new album came out.'],
      choices: [{ t: 'Play the new album', fx: { score: 40, hype: 12 } }, { t: 'Lean on the classics', fx: { score: 30, fans: 6 } }],
      fact: 'He headlined Coachella in April 2017, the weekend after DAMN. was released.' },
    { id: 'kgrammy18', date: '2018-01-28', set: 'awards', title: 'Grammys · Best Rap Album', award: { name: 'Best Rap Album', base: .75, album: 'damn' }, lines: ['DAMN. is up for Best Rap Album and Album of the Year. You open the show.'], fact: 'He won five Grammys in 2018, including Best Rap Album for DAMN., and opened the ceremony.' },
    { id: 'kpulitzer', date: '2018-04-16', set: 'office', title: 'The Pulitzer Prize', lines: ['A phone call from Columbia University. Your album has won the Pulitzer Prize for Music.'],
      choices: [{ t: 'Accept it for hip-hop', fx: { score: 60, fans: 6, hype: 10 } }, { t: 'Accept quietly', fx: { score: 50 } }],
      fact: 'DAMN. won the 2018 Pulitzer Prize for Music, the first non-classical, non-jazz work to win it.' },
  ],
};

const K5 = {
  n: 5, id: 'mrmorale', title: 'Mr. Morale & The Big Steppers', years: '2019–2023', start: '2019-01-07', end: '2023-12-18',
  intro: ['Five years between albums. You start a new creative company, step back, and look inward.', 'A Super Bowl stage, a double album about therapy and family, and a world tour that feels like theater.'],
  projects: [{ id: 'mmbs', type: 'album', title: 'Mr. Morale & The Big Steppers', songs: 18, release: '2022-05-13', due: '2022-04-15', real: 295000 }],
  singles: [{ project: 'mmbs', label: 'Lead single', release: '2022-05-08', due: '2022-04-24' }],
  goals: [{ id: 'kreh5', act: 'rehearse', n: 12, by: '2022-07-15', label: 'Rehearse 12 days for The Big Steppers Tour' }, { id: 'kvid5', act: 'video', n: 2, by: '2022-12-31', label: 'Shoot 2 short films' }],
  tours: [{ id: 'bigsteppers', name: 'The Big Steppers Tour', kind: 'headline', open: '2022-07-19', end: '2023-07-08', cities: [...US.slice(0, 28), ...WORLD.slice(0, 18)], rehearse: 20, cap: 17000, price: 120, venue: 'arena' }],
  events: [
    { id: 'kpglang', date: '2020-03-05', set: 'office', title: 'Your own company', lines: ['You and a longtime collaborator start a creative company for music, film and design.'],
      choices: [{ t: 'Build it', fx: { score: 35, money: -200000 } }, { t: 'Stay focused on music', fx: { score: 10 } }],
      fact: 'In 2020 he and Dave Free launched pgLang, a creative company.' },
    { id: 'ksb56', date: '2022-02-13', set: 'stadium', anim: 'point', title: 'Super Bowl LVI halftime', who: ['dre'], lines: ['A halftime show with West Coast legends, in Los Angeles. Your part is short. Make it count.'],
      choices: [{ t: 'A sharp, tight verse with dancers', fx: { score: 45, fans: 10, hype: 10 } }, { t: 'Something theatrical', fx: { score: 35, fans: 8 } }],
      fact: 'He performed at the Super Bowl LVI halftime show in February 2022 with Dr. Dre, Snoop Dogg, Eminem, Mary J. Blige and 50 Cent.' },
    { id: 'kglasto', date: '2022-06-26', set: 'festnight', title: 'Glastonbury · Headliner', lines: ['You close the Pyramid Stage on Sunday night.'],
      choices: [{ t: 'Play the new album in full theater mode', fx: { score: 40, fans: 6 } }, { t: 'Play the hits', fx: { score: 30, fans: 8 } }],
      fact: 'He headlined the Pyramid Stage at Glastonbury on June 26, 2022.' },
  ],
};

const K6 = {
  n: 6, id: 'gnx', title: 'GNX', years: '2024–2025', start: '2024-01-08', end: '2025-08-18',
  intro: ['A summer single becomes the biggest song of your life. Then a surprise album.', 'And the biggest stage in the world: the Super Bowl halftime show, as the headliner.'],
  projects: [
    { id: 'summer', type: 'single', title: 'The summer single', songs: 1, release: '2024-05-04', due: '2024-04-27', real: 0 },
    { id: 'gnx', type: 'album', title: 'GNX', songs: 12, release: '2024-11-22', due: '2024-11-08', real: 319000, surprise: '2024-06-03' },
  ],
  singles: [],
  goals: [{ id: 'kreh6', act: 'rehearse', n: 14, by: '2025-02-05', label: 'Rehearse 14 days for the halftime show' }, { id: 'kvid6', act: 'video', n: 2, by: '2024-12-31', label: 'Shoot 2 music videos' }],
  tours: [{ id: 'grandnational', name: 'Grand National Tour', kind: 'headline', open: '2025-04-19', end: '2025-08-09', cities: [...US.slice(0, 20), ...WORLD.slice(0, 12)], rehearse: 22, cap: 55000, price: 160, venue: 'stadium' }],
  events: [
    { id: 'kpopout', date: '2024-06-19', set: 'arena', anim: 'point', title: 'The Pop Out', lines: ['A one-night concert in Los Angeles on Juneteenth, with artists from all over the city.'],
      choices: [{ t: 'Play the summer single again and again', fx: { score: 45, hype: 15 } }, { t: 'Spotlight the city\'s artists', fx: { score: 40, fans: 6 } }],
      fact: 'On June 19, 2024 he headlined The Pop Out: Ken & Friends at the Kia Forum in Inglewood, and played "Not Like Us" five times.' },
    { id: 'ksb59', date: '2025-02-09', set: 'stadium', anim: 'point', title: 'Super Bowl LIX halftime', lines: ['New Orleans. More than 100 million people watching. Your show, your concept.'],
      choices: [{ t: 'A game-themed show with a story', fx: { score: 60, fans: 15, hype: 15 } }, { t: 'Just the hits, back to back', fx: { score: 45, fans: 14 } }],
      fact: 'He headlined the Super Bowl LIX halftime show in New Orleans on February 9, 2025, the first solo rapper to do so.' },
    { id: 'kgrammy25', date: '2025-02-02', set: 'awards', title: 'Grammys · Record of the Year', award: { name: 'Record of the Year', base: .7 }, lines: ['Your summer single is up for the biggest awards of the night.'], fact: '"Not Like Us" won five Grammys in 2025, including Record of the Year and Song of the Year.' },
  ],
};

export const KENDRICK = {
  id: 'kendrick', name: 'Kendrick Lamar', short: 'Kendrick', tagline: 'From Compton mixtapes to a Pulitzer and the Super Bowl', years: '2010–2025', home: 'Los Angeles',
  chapters: [K1, K2, K3, K4, K5, K6],
  genre: () => 'hiphop',
  label: S => S.flags.signed || S.ch > 1 ? 'TDE / Aftermath / Interscope' : 'Top Dawg Entertainment',
  money: [0, 2e3, 5e5, 4e6, 1.5e7, 4e7, 8e7],
  curve: [['2010-01-01', 2e3], ['2010-09-14', 3e4], ['2011-07-02', 2e5], ['2011-08-22', 4e5], ['2012-10-22', 3e6], ['2014-01-26', 6e6], ['2015-03-15', 1.2e7],
    ['2016-02-15', 1.8e7], ['2017-04-14', 3.5e7], ['2018-04-16', 4.5e7], ['2020-01-01', 5e7], ['2022-02-13', 6e7], ['2022-05-13', 6.8e7], ['2024-05-04', 8.5e7], ['2025-02-09', 1.1e8], ['2025-08-31', 1.15e8]],
  looks: {
    1: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'tee', topCol: '#1a1a1a', topFin: 'matte', bottom: 'jeans', botCol: '#2a3a5a', shoes: 'sneakers', shoeCol: '#f0f0f0', hat: 'cap', hatCol: '#1a1a1a' },
    2: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'hoodie', topCol: '#2a2a2a', topFin: 'matte', bottom: 'jeans', botCol: '#1a1a22', shoes: 'sneakers', shoeCol: '#1a1a1a' },
    3: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'jeans', botCol: '#1a1a22', shoes: 'boots', shoeCol: '#1a1a1a' },
    4: { body: 'm', hair: 'braids', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'jacket', topCol: '#c8102e', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'sneakers', shoeCol: '#f0f0f0' },
    5: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'suit', topCol: '#f0ece2', topFin: 'satin', bottom: 'slacks', botCol: '#f0ece2', botFin: 'matte', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'fedora', hatCol: '#1a1a1a' },
    6: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#7a4a30', eyes: '#2a1a10', lips: '#6a3a30', top: 'jacket', topCol: '#3a5a8a', topFin: 'matte', bottom: 'baggy', botCol: '#3a5a8a', shoes: 'sneakers', shoeCol: '#f0f0f0' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'digi', name: 'Sounwave & the in-house team', cost: 8000, q: 9, speed: 1.2, from: 1 },
    { id: 'dre', name: 'Dr. Dre', cost: 150000, q: 15, speed: 1.1, from: 2 },
    { id: 'terrace', name: 'Terrace Martin', cost: 40000, q: 13, speed: 1.2, from: 3 },
    { id: 'mike', name: 'Mike WiLL Made-It', cost: 90000, q: 13, speed: 1.35, from: 4 },
    { id: 'antonoff', name: 'Jack Antonoff', cost: 120000, q: 14, speed: 1.3, from: 6 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'tde', name: 'Your label crew', q: 5, speed: 1.25, from: 1 },
    { id: 'free', name: 'Dave Free', q: 6, speed: 1.2, from: 5 },
  ],
};
