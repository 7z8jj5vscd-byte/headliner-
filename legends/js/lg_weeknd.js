// The Weeknd. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;
const NA = ['Toronto', 'Montreal', 'Vancouver', ...US];

const W1 = {
  n: 1, id: 'trilogy', title: 'The Trilogy', years: '2010–2012', start: '2010-08-02', end: '2012-12-17',
  intro: ['Toronto, summer 2010. You make dark, slow songs at night with a producer friend.', 'Three free mixtapes in one year. Stay a mystery, or step into the light.'],
  start_state: { money: 3000, skills: { write: 55, vocal: 62, guitar: 15, stage: 20, media: 15, produce: 35 }, followers: 800 },
  projects: [
    { id: 'hob', type: 'album', title: 'House of Balloons', songs: 9, release: '2011-03-21', due: '2011-03-07', real: 0, fast: 1.6 },
    { id: 'thursday', type: 'album', title: 'Thursday', songs: 9, release: '2011-08-18', due: '2011-08-04', real: 0, fast: 1.6 },
    { id: 'echoes', type: 'album', title: 'Echoes of Silence', songs: 9, release: '2011-12-21', due: '2011-12-07', real: 0, fast: 1.6 },
    { id: 'trilogy', type: 'rerecord', title: 'Trilogy', songs: 27, vault: 3, release: '2012-11-13', due: '2012-10-30', real: 86000, rrName: 'Remastered' },
  ],
  singles: [{ project: 'trilogy', label: 'Trilogy single', release: '2012-10-02', due: '2012-09-18' }],
  goals: [
    { id: 'wkfol1', followers: 40000, by: '2011-08-01', label: 'Reach 40K followers without showing your face' },
    { id: 'wkgig1', act: 'gig', n: 6, by: '2011-11-30', label: 'Play 6 small shows' },
  ],
  tours: [{ id: 'wk2012', name: 'First headline shows', kind: 'headline', open: '2012-05-01', end: '2012-07-31', cities: ['London', 'Paris', 'Amsterdam', 'Berlin', 'New York', 'Chicago', 'Los Angeles', 'San Francisco', 'Toronto'], rehearse: 8, cap: 3000, price: 35, venue: 'arena' }],
  events: [
    { id: 'wkupload', date: '2010-12-06', set: 'bedroom', title: 'Three songs, no name', lines: ['You upload three songs to YouTube under a strange name. No photo. No bio.', 'How much do you reveal?'],
      choices: [
        { t: 'Nothing. Let the music talk', fx: { score: 40, hype: 10 }, then: 'Blogs start asking who you are. Nobody can answer.' },
        { t: 'Post a blurry photo', fx: { score: 15, hype: 4 }, then: 'A little mystery is still mystery.' },
        { t: 'Do an interview right away', fx: { score: -15, hype: -4 }, then: 'The questions get easier to answer, and less interesting.' },
      ], fact: 'In late 2010 he posted his first songs on YouTube anonymously, under the name The Weeknd.' },
    { id: 'wkdrake', date: '2011-01-03', set: 'home', title: 'A big name shares your link', who: ['drake'], lines: ['A Toronto superstar posts your songs on his blog. Your inbox explodes overnight.'],
      choices: [{ t: 'Stay quiet and keep making music', fx: { score: 30, fans: 15 } }, { t: 'Reach out and say thank you', fx: { score: 20, fans: 10, hype: 5 } }],
      fact: 'Drake shared his songs on his blog in early 2011, which brought him huge attention.' },
    { id: 'wkmod', date: '2011-07-24', set: 'theater', title: 'First show · The Mod Club', lines: ['Your first concert, in Toronto. The room is full of people who have never seen your face.'],
      choices: [{ t: 'Keep the lights low and just sing', fx: { score: 30, hype: 6 } }, { t: 'Talk to the crowd between songs', fx: { score: 20, fans: 2 } }],
      fact: 'He played his first concert at the Mod Club in Toronto on July 24, 2011.' },
    { id: 'wkcoach', date: '2012-04-15', set: 'festival', title: 'Coachella 2012', lines: ['Your first big festival. A desert crowd that mostly knows you from headphones.'],
      choices: [{ t: 'Bring a live band', fx: { score: 35, fans: 6 } }, { t: 'Keep it minimal', fx: { score: 15, fans: 3 } }],
      fact: 'He played Coachella in April 2012, one of his first big festival sets.' },
    { id: 'wkrepublic', date: '2012-09-12', set: 'office', title: 'The major label deal', who: ['exec'], lines: ['A major label wants to put the three mixtapes out as one album, remastered, with new songs.'],
      choices: [
        { t: 'Sign, but keep your own imprint', fx: { score: 50, money: 300000, flag: 'signed' }, then: 'XO stays yours. The label brings the reach.' },
        { t: 'Take the biggest check', fx: { score: 20, money: 600000, flag: 'signed', hype: -5 }, then: 'More money, less say.' },
      ], fact: 'In September 2012 he signed with Republic Records through his own XO label. Trilogy came out that November.' },
  ],
  rule: { text: 'Trilogy is a reissue: the 27 old songs only need recording and mixing again. The 3 new songs you write.' },
};

const W2 = {
  n: 2, id: 'kissland', title: 'Kiss Land', years: '2013–2014', start: '2013-01-07', end: '2014-12-15',
  intro: ['Your first real studio album. Bigger budget, bigger expectations.', 'A dark, cinematic record, and a world tour to go with it.'],
  projects: [{ id: 'kissland', type: 'album', title: 'Kiss Land', songs: 10, release: '2013-09-10', due: '2013-08-12', real: 96000 }],
  singles: [{ project: 'kissland', label: 'Lead single', release: '2013-05-21', due: '2013-05-07' }, { project: 'kissland', label: 'Second single', release: '2013-07-30', due: '2013-07-16' }],
  goals: [{ id: 'wkvid2', act: 'video', n: 2, by: '2013-10-31', label: 'Shoot 2 music videos' }, { id: 'wktv2', act: 'tv', n: 2, by: '2013-12-31', label: 'Two TV performances' }],
  tours: [
    { id: 'kltour', name: 'Kiss Land Fall Tour', kind: 'headline', open: '2013-11-04', end: '2013-12-13', cities: NA.slice(0, 24), rehearse: 12, cap: 8000, price: 55, venue: 'arena' },
    { id: 'kotf', name: 'King of the Fall Tour', kind: 'headline', open: '2014-09-03', end: '2014-09-30', cities: NA.slice(3, 16), rehearse: 8, cap: 10000, price: 60, venue: 'arena' },
  ],
  events: [
    { id: 'wkface', date: '2013-03-04', set: 'film', title: 'Showing your face', who: ['director'], lines: ['The label wants a real photo shoot. The mystery has carried you this far.'],
      choices: [{ t: 'Do the shoot, on your terms', fx: { score: 25, fans: 4 } }, { t: 'Keep hiding', fx: { score: 10, hype: 5, fans: -2 } }],
      fact: 'Around Kiss Land he started doing more photos and interviews after years of staying hidden.' },
    { id: 'wkjapan', date: '2013-04-15', set: 'city', title: 'A trip to Tokyo', lines: ['Neon, rain, a city where nobody knows you. The album starts to take shape.'], choices: [{ t: 'Write about being far from home', fx: { score: 20, mood: 15 } }, { t: 'Just take it in', fx: { mood: 20, energy: 20 } }],
      fact: 'Kiss Land was inspired in part by his first trips to Japan.' },
    { id: 'wkfifty', date: '2014-11-03', set: 'film', title: 'A movie soundtrack call', who: ['director'], lines: ['A huge film adaptation needs a slow, seductive song for its soundtrack.'],
      choices: [{ t: 'Write it', fx: { score: 40, fans: 8, flag: 'earnedit' } }, { t: 'Pass', fx: { score: -5 } }],
      fact: 'He recorded "Earned It" for the Fifty Shades of Grey soundtrack, released in December 2014.' },
  ],
};

const W3 = {
  n: 3, id: 'bbtm', title: 'Beauty Behind the Madness', years: '2015–2016', start: '2015-01-05', end: '2016-03-07',
  intro: ['Time to cross over. A pop producer wants to work with you.', 'Keep the darkness, add hooks that the whole world will sing.'],
  projects: [{ id: 'bbtm', type: 'album', title: 'Beauty Behind the Madness', songs: 14, release: '2015-08-28', due: '2015-07-31', real: 412000 }],
  singles: [{ project: 'bbtm', label: 'Pop single', release: '2015-06-08', due: '2015-05-25' }, { project: 'bbtm', label: 'Second single', release: '2015-07-13', due: '2015-06-29' }],
  goals: [{ id: 'wkradio3', act: 'radio', n: 8, by: '2015-08-25', label: 'Pop radio push: 8 station visits' }, { id: 'wkvid3', act: 'video', n: 3, by: '2015-10-31', label: 'Shoot 3 music videos' }],
  tours: [{ id: 'madness', name: 'The Madness Fall Tour', kind: 'headline', open: '2015-11-03', end: '2015-12-19', cities: NA.slice(0, 26), rehearse: 16, cap: 17000, price: 85, venue: 'arena' }],
  events: [
    { id: 'wkmax', date: '2015-01-19', set: 'studio', title: 'Session with a pop hitmaker', who: ['max'], lines: ['A Swedish producer behind years of number ones wants to try something with you.'],
      choices: [{ t: 'Say yes', fx: { score: 40, unlockProducer: 'max' }, then: 'He sends a track with a bassline you can\'t get out of your head.' }, { t: 'Stay with your team', fx: { score: 10 } }],
      fact: 'Max Martin co-wrote and produced "Can\'t Feel My Face" and other songs on the album.' },
    { id: 'wkvma15', date: '2015-08-30', set: 'awards', title: 'MTV VMAs', lines: ['Your first big award-show performance as a pop star.'], choices: [{ t: 'Go all out', fx: { score: 30, fans: 5, energy: -10 } }, { t: 'Keep it cool', fx: { score: 20, fans: 3 } }],
      fact: 'He performed "Can\'t Feel My Face" at the 2015 MTV Video Music Awards.' },
    { id: 'wkgrammy16', date: '2016-02-15', set: 'awards', title: 'Grammys · Best Urban Contemporary Album', award: { name: 'Best Urban Contemporary Album', base: .6, album: 'bbtm' },
      lines: ['Five nominations, including Album of the Year.'], fact: 'Beauty Behind the Madness won Best Urban Contemporary Album at the 2016 Grammys. He also won Best R&B Performance.' },
    { id: 'wkoscar', date: '2016-02-28', set: 'awards', title: 'The Oscars · Best Original Song', award: { name: 'Best Original Song', base: .15 },
      lines: ['Your soundtrack song is up for an Academy Award.'], fact: '"Earned It" was nominated for the Academy Award for Best Original Song.' },
  ],
};

const W4 = {
  n: 4, id: 'starboy', title: 'Starboy', years: '2016–2018', start: '2016-03-14', end: '2018-04-23',
  intro: ['You cut your famous hair. A new look and a new sound.', 'Two French robots in helmets want to make your next lead single.'],
  projects: [
    { id: 'starboy', type: 'album', title: 'Starboy', songs: 18, release: '2016-11-25', due: '2016-10-28', real: 348000 },
    { id: 'mdm', type: 'ep', title: 'My Dear Melancholy,', songs: 6, release: '2018-03-30', due: '2018-03-16', real: 169000, surprise: '2018-01-15' },
  ],
  singles: [{ project: 'starboy', label: 'Title single', release: '2016-09-22', due: '2016-09-08' }, { project: 'starboy', label: 'Second single', release: '2016-11-18', due: '2016-11-04' }],
  goals: [{ id: 'wkvid4', act: 'video', n: 3, by: '2017-03-31', label: 'Shoot 3 music videos' }, { id: 'wkfol4', followers: 2.5e7, by: '2017-12-31', label: 'Reach 25M followers' }],
  tours: [{ id: 'lotf', name: 'Legend of the Fall Tour', kind: 'headline', open: '2017-02-17', end: '2017-12-10', cities: ['Stockholm', 'Oslo', 'Copenhagen', 'Amsterdam', 'Paris', 'London', 'Berlin', ...NA, 'Sydney', 'Melbourne', 'Tokyo', 'Manila', 'Singapore'], rehearse: 22, cap: 18000, price: 95, venue: 'arena' }],
  events: [
    { id: 'wkhair', date: '2016-03-21', set: 'home', title: 'The haircut', lines: ['The hair has become as famous as the voice. Cut it?'],
      choices: [{ t: 'Cut it. New era', fx: { score: 30, hype: 15, flag: 'newlook' } }, { t: 'Keep it', fx: { score: 5 } }], fact: 'He cut his signature hair in 2016, ahead of Starboy.' },
    { id: 'wkdaft', date: '2016-04-18', set: 'studio', title: 'Two helmets in Paris', lines: ['A legendary French duo invites you to their studio. They never take the helmets off.'],
      choices: [{ t: 'Fly to Paris tomorrow', fx: { score: 40, hype: 10 } }, { t: 'Send them a demo instead', fx: { score: 15 } }], fact: 'Daft Punk co-produced "Starboy" and "I Feel It Coming".' },
    { id: 'wkgrammy18', date: '2018-01-28', set: 'awards', title: 'Grammys · Best Urban Contemporary Album', award: { name: 'Best Urban Contemporary Album', base: .6, album: 'starboy' },
      lines: ['The same award you won two years ago. Can you do it again?'], fact: 'Starboy won Best Urban Contemporary Album at the 2018 Grammys.' },
    { id: 'wkcoach18', date: '2018-04-13', set: 'festnight', title: 'Headlining Coachella', lines: ['Six years after a late-afternoon slot, you close the main stage.'],
      choices: [{ t: 'Play the dark new EP songs', fx: { score: 30, fans: 4 } }, { t: 'Play the hits', fx: { score: 35, fans: 6 } }], fact: 'He headlined Coachella in April 2018.' },
  ],
};

const W5 = {
  n: 5, id: 'afterhours', title: 'After Hours', years: '2019–2021', start: '2019-01-07', end: '2021-02-15',
  intro: ['A red suit, a bandaged face and an 80s synth sound.', 'Your biggest song is coming. So is a year when nobody can tour.'],
  projects: [{ id: 'afterhours', type: 'album', title: 'After Hours', songs: 14, release: '2020-03-20', due: '2020-02-21', real: 444000 }],
  singles: [{ project: 'afterhours', label: 'Double single, part one', release: '2019-11-27', due: '2019-11-13' }, { project: 'afterhours', label: 'Double single, part two', release: '2019-11-29', due: '2019-11-15', real: '"Blinding Lights" came out on November 29, 2019.' }],
  goals: [{ id: 'wkvid5', act: 'video', n: 4, by: '2020-06-30', label: 'Shoot 4 chapters of the red-suit story' }, { id: 'wktv5', act: 'tv', n: 3, by: '2020-04-30', label: 'Three TV performances in character' }],
  tours: [{ id: 'ahtour', name: 'After Hours Tour', kind: 'headline', open: '2020-06-11', end: '2020-11-30', cities: NA.slice(0, 30), rehearse: 20, cap: 18000, price: 110, venue: 'arena', cancel: '2020-04-17' }],
  events: [
    { id: 'wkgems', date: '2019-01-08', set: 'film', title: 'Playing yourself in a movie', who: ['director'], movie: { title: 'Uncut Gems', role: 'Himself', shoot: '2019-02-04', days: 3, release: '2019-12-13', pay: 250000 },
      lines: ['A crime thriller set in New York wants you to play yourself, in a flashback to 2012.'], choices: [{ t: 'Do it', fx: { score: 20, fans: 2 } }, { t: 'Pass', fx: {} }],
      fact: 'He played himself in Uncut Gems (2019).' },
    { id: 'wkredsuit', date: '2020-01-20', set: 'tv', title: 'The red suit', lines: ['Every TV appearance is a scene from one story: a man in a red suit, getting more hurt every time.'],
      choices: [{ t: 'Commit to the character', fx: { score: 40, hype: 15 } }, { t: 'Just perform the songs', fx: { score: 10 } }], fact: 'Through 2020 he appeared in character in a red suit, often with a bloodied or bandaged face.' },
    { id: 'wklockdown', date: '2020-03-16', set: 'cabin', title: 'The world shuts down', lines: ['Your album comes out in four days. Every venue is closing.'],
      choices: [{ t: 'Release it on time', fx: { score: 30, flag: 'lockdown' } }, { t: 'Release it and stream a virtual show later', fx: { score: 35, fans: 3, flag: 'lockdown' } }],
      fact: 'After Hours came out on March 20, 2020, the week much of the world went into lockdown.' },
    { id: 'wksnub', date: '2020-11-24', set: 'home', title: 'The nominations', lines: ['The biggest song of the year, and zero nominations.'],
      choices: [{ t: 'Speak up about it', fx: { score: 20, hype: 10 } }, { t: 'Say nothing and focus on the Super Bowl', fx: { score: 25, mood: -5 } }],
      fact: 'He received no nominations for the 2021 Grammys, which he publicly criticized.' },
    { id: 'wksb', date: '2021-02-07', set: 'stadium', title: 'Super Bowl LV halftime', lines: ['Fourteen minutes, a stadium and a hundred million people at home.', 'How do you stage it?'],
      choices: [{ t: 'A hall of mirrors and an army of bandaged dancers', fx: { score: 60, fans: 10, money: -7e6 }, then: 'You paid for part of the show yourself. Worth it.' }, { t: 'Keep the budget the league gives you', fx: { score: 40, fans: 7 } }],
      fact: 'He headlined the Super Bowl LV halftime show on February 7, 2021, and put millions of his own money into it.' },
  ],
};

const W6 = {
  n: 6, id: 'dawnfm', title: 'Dawn FM', years: '2021–2023', start: '2021-03-01', end: '2023-12-18',
  intro: ['A radio station for people stuck between life and what comes after.', 'And finally, the stadium tour you never got to play.'],
  projects: [{ id: 'dawnfm', type: 'album', title: 'Dawn FM', songs: 16, release: '2022-01-07', due: '2021-12-10', real: 148000 }],
  singles: [{ project: 'dawnfm', label: 'Lead single', release: '2021-08-06', due: '2021-07-23' }],
  goals: [{ id: 'wkreh6', act: 'rehearse', n: 10, by: '2022-07-10', label: 'Rehearse the stadium show' }],
  tours: [{ id: 'ahtd', name: 'After Hours til Dawn Tour', kind: 'headline', open: '2022-07-14', end: '2023-10-28', cities: ['Philadelphia', 'Toronto', 'New York', 'Chicago', 'Atlanta', 'Houston', 'Los Angeles', 'Las Vegas', 'Seattle', 'Vancouver', 'London', 'Paris', 'Amsterdam', 'Stockholm', 'Madrid', 'Lisbon', 'Mexico City', 'São Paulo', 'Buenos Aires', 'Sydney', 'Melbourne', 'Tokyo', 'Manila'], rehearse: 26, cap: 55000, price: 150, venue: 'stadium' }],
  events: [
    { id: 'wkcoach22', date: '2022-04-17', set: 'festnight', title: 'A last-minute Coachella', lines: ['A headliner pulls out two weeks before the festival. They call you.'],
      choices: [{ t: 'Say yes and team up with old friends', fx: { score: 40, fans: 5 } }, { t: 'Say no, you need to prepare the tour', fx: { energy: 20 } }],
      fact: 'He co-headlined Coachella 2022 with Swedish House Mafia, replacing a headliner who withdrew.' },
    { id: 'wkvoice', date: '2022-09-03', set: 'stadium', title: 'Your voice goes', lines: ['Three songs into a sold-out stadium show, your voice cracks and won\'t come back.'],
      choices: [{ t: 'Stop the show and promise a make-up date', fx: { score: 20, fans: 1, energy: 10 } }, { t: 'Push through', fx: { score: -20, energy: -30, mood: -10 } }],
      fact: 'In September 2022 he lost his voice mid-show in Los Angeles and stopped the concert, rescheduling it.' },
    { id: 'wkidol', date: '2023-01-16', set: 'film', title: 'A TV series', who: ['director'], movie: { title: 'The Idol', role: 'Tedros', shoot: '2023-02-06', days: 10, release: '2023-06-04', pay: 3e6 },
      lines: ['You co-created a drama series and want to act in it too.'], choices: [{ t: 'Star in it', fx: { movie: true, score: 10 } }, { t: 'Stay behind the camera', fx: {} }],
      fact: 'He co-created and starred in the HBO series The Idol (2023).' },
  ],
};

const W7 = {
  n: 7, id: 'hut', title: 'Hurry Up Tomorrow', years: '2024–2025', start: '2024-01-08', end: '2025-06-02',
  intro: ['You want to end The Weeknd as a character. One last album, one last story.', 'An album and a film, released months apart.'],
  projects: [{ id: 'hut', type: 'album', title: 'Hurry Up Tomorrow', songs: 22, release: '2025-01-31', due: '2025-01-03', real: 490000 }],
  singles: [{ project: 'hut', label: 'Lead single', release: '2024-09-27', due: '2024-09-13' }],
  goals: [{ id: 'wkvid7', act: 'video', n: 2, by: '2025-03-31', label: 'Shoot 2 music videos' }],
  tours: [],
  events: [
    { id: 'wksp', date: '2024-09-07', set: 'stadium', title: 'A one-night show in São Paulo', lines: ['One concert, streamed worldwide. You can premiere the new album here.'],
      choices: [{ t: 'Play the new songs live for the first time', fx: { score: 40, hype: 15 } }, { t: 'Play the hits', fx: { score: 25, fans: 4 } }],
      fact: 'On September 7, 2024 he played a one-night show in São Paulo and previewed songs from Hurry Up Tomorrow.' },
    { id: 'wkfilm', date: '2024-02-05', set: 'film', title: 'The film', who: ['director'], movie: { title: 'Hurry Up Tomorrow', role: 'Abel', shoot: '2024-03-04', days: 12, release: '2025-05-16', pay: 0 },
      lines: ['A psychological thriller built around the album. You co-write it and star.'], choices: [{ t: 'Make the film', fx: { movie: true, score: 25 } }, { t: 'Just the album', fx: {} }],
      fact: 'The film Hurry Up Tomorrow, which he co-wrote and starred in, came out on May 16, 2025.' },
  ],
};

export const WEEKND = {
  id: 'weeknd', name: 'The Weeknd', short: 'Weeknd', tagline: 'From anonymous uploads to the Super Bowl', years: '2010–2025', home: 'Toronto',
  chapters: [W1, W2, W3, W4, W5, W6, W7],
  genre: n => n >= 3 ? 'pop' : 'rnb',
  label: S => S.flags.signed || S.ch > 1 ? 'XO / Republic Records' : 'XO',
  money: [0, 3e3, 8e5, 4e6, 1.5e7, 4e7, 9e7, 1.5e8],
  curve: [['2010-12-01', 1e3], ['2011-03-21', 6e4], ['2011-12-21', 4e5], ['2012-11-13', 1.5e6], ['2013-09-10', 3e6], ['2015-08-28', 2e7], ['2016-11-25', 4e7],
    ['2018-04-13', 5e7], ['2020-03-20', 8e7], ['2021-02-07', 1e8], ['2022-07-14', 1.15e8], ['2025-01-31', 1.3e8], ['2025-06-30', 1.32e8]],
  looks: {
    1: { body: 'm', hair: 'afro', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'hoodie', topCol: '#1a1a1a', topFin: 'matte', bottom: 'jeans', botCol: '#1a1a22', shoes: 'boots', shoeCol: '#111' },
    2: { body: 'm', hair: 'afro', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'jeans', botCol: '#1a1a22', shoes: 'boots', shoeCol: '#111' },
    3: { body: 'm', hair: 'afro', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'jacket', topCol: '#2a2a2a', topFin: 'leather', bottom: 'slacks', botCol: '#111', botFin: 'matte', shoes: 'boots', shoeCol: '#111' },
    4: { body: 'm', hair: 'short', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'jacket', topCol: '#1a1a1a', topFin: 'leather', bottom: 'slacks', botCol: '#111', botFin: 'matte', shoes: 'boots', shoeCol: '#111' },
    5: { body: 'm', hair: 'short', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'suit', topCol: '#c8102e', topFin: 'satin', bottom: 'slacks', botCol: '#c8102e', botFin: 'satin', shoes: 'boots', shoeCol: '#111', glasses: true },
    6: { body: 'm', hair: 'short', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'suit', topCol: '#e8e4dc', topFin: 'satin', bottom: 'slacks', botCol: '#e8e4dc', botFin: 'matte', shoes: 'boots', shoeCol: '#e8e4dc' },
    7: { body: 'm', hair: 'short', hairCol: '#140e0a', skin: '#8a5536', eyes: '#2a1a10', lips: '#7a4038', top: 'suit', topCol: '#1a1a1a', topFin: 'satin', bottom: 'slacks', botCol: '#1a1a1a', botFin: 'matte', shoes: 'boots', shoeCol: '#111' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'illangelo', name: 'Illangelo & Doc McKinney', cost: 10000, q: 9, speed: 1.2, from: 1, to: 4 },
    { id: 'max', name: 'Max Martin', cost: 150000, q: 16, speed: 1.35, from: 3 },
    { id: 'daft', name: 'Daft Punk', cost: 200000, q: 15, speed: 1.2, from: 4, to: 4 },
    { id: 'metro', name: 'Metro Boomin', cost: 120000, q: 13, speed: 1.3, from: 5 },
    { id: 'opn', name: 'Oneohtrix Point Never', cost: 90000, q: 14, speed: 1.2, from: 6 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'belly', name: 'Belly', q: 6, speed: 1.3, from: 3 },
    { id: 'max', name: 'Max Martin', q: 9, speed: 1.3, from: 3, to: 6 },
    { id: 'opn', name: 'Oneohtrix Point Never', q: 7, speed: 1.2, from: 6 },
  ],
};
