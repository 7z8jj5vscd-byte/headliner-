// Taylor Swift chapters 5–9.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;

export const CH5 = {
  n: 5, id: '1989', title: '1989', years: '2014–2016', start: '2014-01-27', end: '2016-02-16',
  rule: { pop: true, text: 'A full switch to pop. Country radio is off the table this era.' },
  intro: ['New York. A new city and a new sound.', '1989 is a pure pop record. Some people think it\'s a huge risk.'],
  projects: [{ id: '1989', type: 'album', title: '1989', songs: 13, release: '2014-10-27', due: '2014-09-01', real: 1287000 }],
  singles: [{ project: '1989', label: 'Lead single', release: '2014-08-18', due: '2014-08-04' }, { project: '1989', label: 'Second single', release: '2014-11-10', due: '2014-10-27' }, { project: '1989', label: 'Third single', release: '2015-05-17', due: '2015-05-03' }],
  goals: [{ id: 'video5', act: 'video', n: 4, by: '2015-05-15', label: 'Shoot 4 music videos' }, { id: 'tv5', act: 'tv', n: 5, by: '2014-11-30', label: '5 TV appearances' }, { id: 'social5', followers: 50e6, by: '2014-10-27', label: 'Reach 50M followers by launch' }],
  tours: [{ id: '1989tour', name: 'The 1989 World Tour', kind: 'headline', open: '2015-05-05', end: '2015-12-12', cities: ['Tokyo', ...US, 'London', 'Dublin', 'Amsterdam', 'Cologne', 'Toronto', 'Vancouver', 'Sydney', 'Melbourne', 'Brisbane'], rehearse: 24, cap: 50000, price: 95, venue: 'stadium' }],
  events: [
    { id: 'giver', date: '2014-08-15', set: 'awards', title: 'Movie premiere', lines: ['A sci-fi movie with you in a small role opens this week.'], choices: [{ t: 'Do the premiere', fx: { fans: 2, hype: 4 } }, { t: 'Stay in the studio', fx: { score: 5 } }], fact: 'She appeared in The Giver (2014).' },
    { id: 'streaming', date: '2014-11-03', set: 'office', title: 'The streaming question', who: ['scott'], lines: ['A big streaming service pays artists very little for free listeners.', 'Your label asks what to do with the whole catalog.'],
      choices: [{ t: 'Pull the catalog off the service', fx: { score: 30, money: -200000, hype: 10, flag: 'nostream' }, then: 'It\'s front-page news. Sales go up.' }, { t: 'Leave it up', fx: { fans: 3 } }],
      fact: 'In November 2014 she took her catalog off Spotify. It came back in 2017.' },
    { id: 'grammy16', date: '2016-02-15', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .45, album: '1989' }, lines: ['1989 is up for Album of the Year.'], fact: '1989 won Album of the Year at the 2016 Grammys, her second.' },
  ],
};

export const CH6 = {
  n: 6, id: 'reputation', title: 'reputation', years: '2016–2018', start: '2016-02-16', end: '2018-11-21',
  rule: { blackout: ['2016-08-01', '2017-08-18'], text: 'Off social media from Aug 2016 to Aug 2017. Posting during the blackout costs points.' },
  intro: ['A rough year in the press. You disappear from public view.', 'When you come back, it\'s with a darker record and no interviews.'],
  projects: [{ id: 'rep', type: 'album', title: 'reputation', songs: 15, release: '2017-11-10', due: '2017-09-15', real: 1216000 }],
  singles: [{ project: 'rep', label: 'Comeback single', release: '2017-08-24', due: '2017-08-10' }, { project: 'rep', label: 'Second single', release: '2018-02-12', due: '2018-01-29' }],
  goals: [{ id: 'video6', act: 'video', n: 3, by: '2018-03-31', label: 'Shoot 3 music videos' }, { id: 'noint', note: true, label: 'No press interviews for this album (optional)' }],
  tours: [{ id: 'reptour', name: 'Reputation Stadium Tour', kind: 'headline', open: '2018-05-08', end: '2018-11-21', cities: ['Glendale', ...US, 'Manchester', 'Dublin', 'London', 'Perth', 'Melbourne', 'Sydney', 'Brisbane', 'Auckland', 'Tokyo'], rehearse: 25, cap: 55000, price: 110, venue: 'stadium' }],
  events: [
    { id: 'blackout', date: '2016-08-01', set: 'home', title: 'Going quiet', lines: ['You clear your social accounts and stop doing press.'], choices: [{ t: 'Go fully dark and just write', fx: { score: 20, mood: 10 } }, { t: 'Stay a little bit visible', fx: { score: -20, hype: 4 } }], fact: 'She went quiet in 2016 and wiped her social accounts in August 2017 before the comeback.' },
    { id: 'snakes', date: '2017-08-18', set: 'city', title: 'The comeback tease', lines: ['Your accounts go dark. Then a short, strange video clip appears.'], choices: [{ t: 'Lean into it fully', fx: { hype: 25, score: 25 } }, { t: 'Make it softer', fx: { hype: 10 } }], fact: 'Snake clips teased reputation in August 2017.' },
    { id: 'republic', date: '2018-11-19', set: 'office', title: 'Your contract is up', who: ['exec'], lines: ['Your Big Machine deal ends with this album.', 'A new label offers a deal where you own your future masters.'],
      choices: [{ t: 'Sign the deal and own your masters', fx: { score: 50, flag: 'ownmasters' } }, { t: 'Re-sign with your old label', fx: { score: -30, money: 2e6 } }], fact: 'In November 2018 she signed with Republic Records and owns her masters from then on.' },
  ],
};

export const CH7 = {
  n: 7, id: 'lover', title: 'Lover to evermore', years: '2019–2021', start: '2018-11-26', end: '2021-01-04',
  intro: ['A new label, and you own what you make from now on.', 'Bright pastel pop first. Then the world stops, and you write in a cabin.'],
  projects: [
    { id: 'lover', type: 'album', title: 'Lover', songs: 18, release: '2019-08-23', due: '2019-07-01', real: 867000 },
    { id: 'folklore', type: 'album', title: 'folklore', songs: 16, release: '2020-07-24', due: '2020-07-10', real: 846000, surprise: '2020-04-13' },
    { id: 'evermore', type: 'album', title: 'evermore', songs: 15, release: '2020-12-11', due: '2020-11-27', real: 329000, surprise: '2020-08-17' },
  ],
  singles: [{ project: 'lover', label: 'Lead single', release: '2019-04-26', due: '2019-04-12' }, { project: 'lover', label: 'Second single', release: '2019-06-14', due: '2019-05-31' }],
  goals: [{ id: 'video7', act: 'video', n: 3, by: '2019-09-30', label: 'Shoot 3 music videos' }],
  tours: [{ id: 'loverfest', name: 'Lover Fest', kind: 'headline', open: '2020-06-20', end: '2020-07-31', cities: ['Werchter', 'Roskilde', 'London', 'Paris', 'Los Angeles', 'Foxborough'], rehearse: 15, cap: 60000, price: 120, venue: 'festival', cancel: '2020-04-17' }],
  events: [
    { id: 'cats', date: '2018-12-03', set: 'film', title: 'A musical film role', who: ['director'], movie: { title: 'Cats', role: 'Bombalurina', shoot: '2019-01-07', days: 5, release: '2019-12-20', pay: 1000000 },
      lines: ['A big studio musical wants you for a featured number.'], choices: [{ t: 'Take the role', fx: { movie: true } }, { t: 'Pass', fx: {} }], fact: 'She played Bombalurina in Cats (2019).' },
    { id: 'masters', date: '2019-06-30', set: 'home', title: 'Your masters are sold', lines: ['Your old label is sold. Your first six albums go with it, to someone you don\'t trust.'],
      choices: [{ t: 'Plan to re-record every album', fx: { score: 40, flag: 'rerecord' }, then: 'If they own the old versions, you\'ll make new ones that you own.' }, { t: 'Try to buy them back', fx: { money: -5e6, score: 5 } }],
      fact: 'In June 2019 her old masters were sold. She announced she would re-record her first six albums.' },
    { id: 'lockdown', date: '2020-03-16', set: 'cabin', title: 'The world shuts down', lines: ['Tours are off. Studios are closed. You\'re home with a guitar and a laptop.'],
      choices: [{ t: 'Start writing with people over the internet', fx: { mood: 10, flag: 'lockdown' } }, { t: 'Take a real break first', fx: { energy: 40, mood: 15, flag: 'lockdown' } }], fact: 'In 2020 she wrote and recorded folklore remotely during lockdown.' },
    { id: 'surprise', date: '2020-07-23', set: 'cabin', title: 'Surprise announcement', lines: ['An album out at midnight. Nobody knew it existed.'], choices: [{ t: 'Announce it the morning of', fx: { hype: 30, score: 20 } }], fact: 'folklore was announced the day before release, July 23, 2020.' },
  ],
};

export const CH8 = {
  n: 8, id: 'eras', title: 'The Eras', years: '2021–2024', start: '2021-01-04', end: '2024-12-09',
  rule: { text: 'Re-records need no writing, only recording and mixing. Vault tracks are new songs you write.' },
  intro: ['You\'re remaking your old albums so you own them, with unreleased vault songs added.', 'Then the biggest tour in history.'],
  projects: [
    { id: 'fearlesstv', type: 'rerecord', title: "Fearless (Taylor's Version)", songs: 13, vault: 6, release: '2021-04-09', due: '2021-03-12', real: 291000 },
    { id: 'redtv', type: 'rerecord', title: "Red (Taylor's Version)", songs: 16, vault: 9, release: '2021-11-12', due: '2021-10-15', real: 605000 },
    { id: 'midnights', type: 'album', title: 'Midnights', songs: 13, release: '2022-10-21', due: '2022-08-26', real: 1578000 },
    { id: 'speaknowtv', type: 'rerecord', title: "Speak Now (Taylor's Version)", songs: 14, vault: 6, release: '2023-07-07', due: '2023-06-09', real: 716000 },
    { id: '1989tv', type: 'rerecord', title: "1989 (Taylor's Version)", songs: 13, vault: 5, release: '2023-10-27', due: '2023-09-29', real: 1653000 },
    { id: 'ttpd', type: 'album', title: 'The Tortured Poets Department', songs: 16, release: '2024-04-19', due: '2024-03-01', real: 2610000 },
  ],
  singles: [{ project: 'midnights', label: 'Lead single', release: '2022-10-21', due: '2022-08-26' }, { project: 'ttpd', label: 'Lead single', release: '2024-04-19', due: '2024-03-01' }],
  goals: [{ id: 'video8', act: 'video', n: 4, by: '2023-03-01', label: 'Shoot 4 music videos' }],
  tours: [{ id: 'erastour', name: 'The Eras Tour', kind: 'headline', open: '2023-03-17', end: '2024-12-08', cities: ['Glendale', ...US, 'Mexico City', 'Buenos Aires', 'Rio de Janeiro', 'São Paulo', 'Tokyo', 'Melbourne', 'Sydney', 'Singapore', 'Paris', 'Stockholm', 'Lisbon', 'Madrid', 'Lyon', 'Edinburgh', 'Liverpool', 'Cardiff', 'London', 'Dublin', 'Amsterdam', 'Zurich', 'Milan', 'Gelsenkirchen', 'Hamburg', 'Munich', 'Warsaw', 'Vienna', 'Miami', 'New Orleans', 'Indianapolis', 'Toronto', 'Vancouver'], rehearse: 32, cap: 70000, price: 150, venue: 'stadium', every: 3 }],
  events: [
    { id: 'amsterdam', date: '2021-01-18', set: 'film', title: 'A period film role', who: ['director'], movie: { title: 'Amsterdam', role: 'Liz Meekins', shoot: '2021-02-08', days: 4, release: '2022-10-07', pay: 800000 },
      lines: ['A director casting a 1930s mystery wants you in a short, memorable part.'], choices: [{ t: 'Take the role', fx: { movie: true } }, { t: 'Pass, re-records come first', fx: {} }], fact: 'She appeared in Amsterdam (2022).' },
    { id: 'tenmin', date: '2021-11-13', set: 'tv', title: 'A ten-minute song on live TV', lines: ['A late-night show offers you the whole musical slot for a vault track.'],
      choices: [{ t: 'Play the full ten minutes', fx: { hype: 20, fans: 5, score: 20 } }, { t: 'Play the radio edit', fx: { hype: 6 } }], fact: 'She performed the 10-minute version of a Red vault track on SNL in November 2021.' },
    { id: 'erasfilm', date: '2023-10-13', set: 'film', title: 'The concert film', lines: ['The tour has been filmed. You can release it straight to theaters.'],
      choices: [{ t: 'Release it in theaters yourself', fx: { money: 40e6, fans: 6, score: 30 } }, { t: 'Sell it to a streaming service', fx: { money: 25e6, score: 10 } }], fact: 'The Eras Tour film opened in theaters on October 13, 2023, distributed directly through AMC.' },
    { id: 'grammy24', date: '2024-02-04', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .45, album: 'midnights' }, lines: ['Midnights is up for Album of the Year.'], fact: 'Midnights won Album of the Year in 2024, her record fourth.' },
  ],
};

export const CH9 = {
  n: 9, id: 'showgirl', title: 'Showgirl', years: '2025', start: '2024-12-09', end: '2025-10-13',
  intro: ['The tour is over. You wrote a whole album in Sweden on the days off.', 'And there\'s one more deal you want to make.'],
  projects: [{ id: 'showgirl', type: 'album', title: 'The Life of a Showgirl', songs: 12, release: '2025-10-03', due: '2025-08-15', real: 4002000 }],
  singles: [{ project: 'showgirl', label: 'Lead single', release: '2025-10-03', due: '2025-08-15' }],
  goals: [{ id: 'video9', act: 'video', n: 2, by: '2025-10-01', label: 'Shoot 2 music videos' }, { id: 'pod9', act: 'tv', n: 2, by: '2025-09-15', label: '2 big media appearances' }],
  tours: [],
  events: [
    { id: 'buyback', date: '2025-05-30', set: 'office', title: 'Buying back your masters', who: ['exec'], lines: ['The company that owns your first six albums will sell them to you.'],
      choices: [{ t: 'Buy them back', fx: { money: -3e8, score: 80, flag: 'allmasters' }, then: 'Every album you\'ve ever made belongs to you.' }, { t: 'Walk away', fx: { score: -20 } }], fact: 'In May 2025 she bought back the masters of her first six albums.' },
    { id: 'podcast', date: '2025-08-13', set: 'tv', title: 'The announcement', lines: ['You announce the new album on a sports podcast with your partner and his brother.'],
      choices: [{ t: 'Announce it there', fx: { hype: 30, score: 20 } }, { t: 'Announce it on your own channels', fx: { hype: 12 } }], fact: 'She announced The Life of a Showgirl on the New Heights podcast on August 13, 2025.' },
  ],
};
