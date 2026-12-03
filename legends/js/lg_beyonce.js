// Beyoncé. Real dates and milestones; albums are song slots you fill.
import { CITIES } from './chapters.js';
const { US, WORLD } = CITIES;
const EU = ['London', 'Manchester', 'Dublin', 'Paris', 'Amsterdam', 'Berlin', 'Stockholm', 'Copenhagen', 'Milan', 'Madrid', 'Lisbon', 'Zurich', 'Vienna', 'Warsaw', 'Brussels', 'Cardiff', 'Glasgow'];

const B1 = {
  n: 1, id: 'dil', title: 'Dangerously in Love', years: '2002–2005', start: '2002-10-07', end: '2005-06-27',
  intro: ['Houston to the world. You are already famous as the lead singer of a girl group.', 'Now you step out alone. The label wants a hit before it trusts the album.'],
  start_state: { money: 2e6, skills: { write: 58, vocal: 80, guitar: 10, stage: 72, media: 60, produce: 30 }, followers: 3e6 },
  projects: [{ id: 'dil', type: 'album', title: 'Dangerously in Love', songs: 15, release: '2003-06-24', due: '2003-05-26', real: 317000 }],
  singles: [
    { project: 'dil', label: 'Lead single', release: '2003-05-18', due: '2003-05-04', real: '"Crazy in Love" came out in May 2003.' },
    { project: 'dil', label: 'Second single', release: '2003-08-04', due: '2003-07-21' },
    { project: 'dil', label: 'Third single', release: '2003-10-27', due: '2003-10-13' },
  ],
  goals: [{ id: 'bvid1', act: 'video', n: 3, by: '2003-11-30', label: 'Shoot 3 music videos' }, { id: 'btv1', act: 'tv', n: 4, by: '2003-07-15', label: 'Four TV performances around release' }],
  tours: [
    { id: 'diltour', name: 'Dangerously in Love Tour', kind: 'headline', open: '2003-11-02', end: '2003-11-25', cities: ['Amsterdam', 'Paris', 'Berlin', 'Manchester', 'Glasgow', 'Birmingham', 'London', 'Dublin', 'Cardiff'], rehearse: 12, cap: 12000, price: 60, venue: 'arena' },
    { id: 'ladies', name: 'Verizon Ladies First Tour', kind: 'headline', open: '2004-03-22', end: '2004-04-30', cities: US.slice(0, 22), rehearse: 10, cap: 16000, price: 75, venue: 'arena' },
    { id: 'dftour', name: 'Destiny Fulfilled… and Lovin\' It (with your group)', kind: 'opener', open: '2005-04-09', end: '2005-06-26', cities: ['Hiroshima', 'Tokyo', 'Osaka', 'Sydney', 'Melbourne', ...EU.slice(0, 10), ...US.slice(0, 12)], rehearse: 10, cap: 18000, needEvent: 'df' },
  ],
  events: [
    { id: 'bbonnie', date: '2002-10-07', set: 'studio', title: 'A duet with a rapper', who: ['jay'], lines: ['A Brooklyn rapper wants you on his next single. It would be your first big step outside the group.'],
      choices: [{ t: 'Do it', fx: { score: 35, fans: 4 }, then: 'People can\'t stop talking about the two of you.' }, { t: 'Save yourself for your own album', fx: { score: 10 } }],
      fact: 'She featured on Jay-Z\'s "\'03 Bonnie & Clyde" in October 2002.' },
    { id: 'bcrazy', date: '2003-03-03', set: 'studio', title: 'The horns', lines: ['A producer plays you a loop built on an old horn sample. The label isn\'t sure it\'s a single.'],
      choices: [{ t: 'Fight for it as the lead single', fx: { score: 45, hype: 15 } }, { t: 'Go with the label\'s pick', fx: { score: 10 } }], fact: 'Rich Harrison produced "Crazy in Love", built on a horn sample from the Chi-Lites.' },
    { id: 'banthem', date: '2004-02-01', set: 'stadium', title: 'The national anthem at the Super Bowl', lines: ['Super Bowl XXXVIII, in your hometown of Houston.'],
      choices: [{ t: 'Sing it straight and powerful', fx: { score: 35, fans: 4 } }, { t: 'Add your own runs', fx: { score: 25, fans: 3, hype: 5 } }], fact: 'She sang the national anthem at Super Bowl XXXVIII in Houston on February 1, 2004.' },
    { id: 'bgrammy04', date: '2004-02-08', set: 'awards', title: 'Grammys · Best Contemporary R&B Album', award: { name: 'Best Contemporary R&B Album', base: .65, album: 'dil' },
      lines: ['Your first Grammys as a solo artist. Six nominations.'], fact: 'She won five Grammys in 2004, including Best Contemporary R&B Album, tying the record for a woman at the time.' },
    { id: 'df', date: '2004-06-14', set: 'office', title: 'The group comes back together', who: ['kelly'], lines: ['Your old group wants one more album and a world tour.'],
      choices: [{ t: 'Go back for one last run', fx: { score: 40, fans: 6, tour: 'dftour' } }, { t: 'Stay solo', fx: { score: 5 } }], fact: 'Destiny\'s Child released Destiny Fulfilled in 2004 and toured the world in 2005 before splitting up.' },
  ],
};

const B2 = {
  n: 2, id: 'sasha', title: 'B\'Day & Sasha Fierce', years: '2005–2010', start: '2005-07-04', end: '2010-02-08',
  intro: ['Movies, a fast second album, and an alter ego for the stage.', 'Everything is bigger now, and so is the pressure.'],
  projects: [
    { id: 'bday', type: 'album', title: 'B\'Day', songs: 10, release: '2006-09-04', due: '2006-08-07', real: 541000 },
    { id: 'sasha', type: 'album', title: 'I Am... Sasha Fierce', songs: 11, release: '2008-11-18', due: '2008-10-20', real: 482000 },
  ],
  singles: [
    { project: 'bday', label: 'Lead single', release: '2006-06-26', due: '2006-06-12' },
    { project: 'bday', label: 'Second single', release: '2006-10-23', due: '2006-10-09' },
    { project: 'sasha', label: 'Double A-side', release: '2008-10-08', due: '2008-09-24' },
  ],
  goals: [{ id: 'bvid2', act: 'video', n: 4, by: '2006-09-30', label: 'Shoot videos for the B\'Day songs' }, { id: 'breh2', act: 'rehearse', n: 12, by: '2009-03-20', label: 'Rehearse the I Am... show' }],
  tours: [
    { id: 'bexp', name: 'The Beyoncé Experience', kind: 'headline', open: '2007-04-10', end: '2007-11-11', cities: ['Tokyo', 'Osaka', 'Sydney', 'Melbourne', ...EU.slice(0, 10), ...US.slice(0, 20)], rehearse: 18, cap: 16000, price: 90, venue: 'arena' },
    { id: 'iam', name: 'I Am... World Tour', kind: 'headline', open: '2009-03-26', end: '2010-02-18', cities: ['Edmonton', 'Vancouver', ...US.slice(0, 24), ...EU, 'Tokyo', 'Seoul', 'Sydney', 'Melbourne', 'Dubai', 'Rio de Janeiro', 'São Paulo'], rehearse: 22, cap: 17000, price: 110, venue: 'arena' },
  ],
  events: [
    { id: 'bpink', date: '2005-07-11', set: 'film', title: 'A comedy role', who: ['director'], movie: { title: 'The Pink Panther', role: 'Xania', shoot: '2005-08-08', days: 6, release: '2006-02-10', pay: 1.5e6 },
      lines: ['A comedy remake wants you as a pop star caught up in a mystery.'], choices: [{ t: 'Take it', fx: { movie: true } }, { t: 'Pass', fx: {} }], fact: 'She played Xania in The Pink Panther (2006).' },
    { id: 'bdream', date: '2005-11-28', set: 'film', title: 'A Broadway musical on film', who: ['director'], movie: { title: 'Dreamgirls', role: 'Deena Jones', shoot: '2006-01-09', days: 14, release: '2006-12-15', pay: 3e6 },
      lines: ['The lead in a big musical about a 1960s girl group. It hits close to home.'], choices: [{ t: 'Take the role', fx: { movie: true, score: 30 } }, { t: 'Pass', fx: { score: -10 } }],
      fact: 'She starred as Deena Jones in Dreamgirls (2006).' },
    { id: 'bbdaypace', date: '2006-04-10', set: 'studio', title: 'Two weeks after filming', lines: ['You recorded songs in secret while filming. You could finish the whole album in a few weeks.'],
      choices: [{ t: 'Book every room in the studio at once', fx: { score: 30, energy: -15 } }, { t: 'Take the normal route', fx: { energy: 15 } }], fact: 'B\'Day was recorded in about three weeks, after Dreamgirls wrapped.' },
    { id: 'bgrammy07', date: '2007-02-11', set: 'awards', title: 'Grammys · Best Contemporary R&B Album', award: { name: 'Best Contemporary R&B Album', base: .6, album: 'bday' }, lines: ['B\'Day is up for the R&B album award.'], fact: 'B\'Day won Best Contemporary R&B Album at the 2007 Grammys.' },
    { id: 'bsasha', date: '2008-05-05', set: 'home', title: 'An alter ego', lines: ['On stage you become someone else: fearless, sharper, louder. Give her a name?'],
      choices: [{ t: 'Name her and make it a double album', fx: { score: 40, hype: 12, flag: 'sasha' } }, { t: 'Keep it as one album', fx: { score: 15 } }], fact: 'I Am... Sasha Fierce was a double album: ballads on one disc, her stage alter ego on the other.' },
    { id: 'binaug', date: '2009-01-20', set: 'theater', title: 'The inaugural ball', lines: ['A new president\'s first dance. They want you to sing the song.'], choices: [{ t: 'Sing it', fx: { score: 40, fans: 3 } }],
      fact: 'She sang "At Last" for the first dance at the Neighborhood Inaugural Ball on January 20, 2009.' },
    { id: 'bvma09', date: '2009-09-13', set: 'awards', title: 'VMAs · Video of the Year', award: { name: 'Video of the Year', base: .6 }, lines: ['The video with three dancers in leotards is everywhere.'], fact: '"Single Ladies (Put a Ring on It)" won Video of the Year at the 2009 VMAs.' },
    { id: 'bgrammy10', date: '2010-01-31', set: 'awards', title: 'Grammys · Song of the Year', award: { name: 'Song of the Year', base: .55, album: 'sasha' }, lines: ['Ten nominations, the most of any artist this year.'], fact: 'She won six Grammys in 2010, including Song of the Year for "Single Ladies", a record for a woman in one night.' },
  ],
};

const B3 = {
  n: 3, id: 'four', title: '4 & BEYONCÉ', years: '2010–2015', start: '2010-02-15', end: '2015-02-09',
  intro: ['You take a break, part ways with your manager and run your own company.', 'Then you break every rule about how an album comes out.'],
  projects: [
    { id: 'four', type: 'album', title: '4', songs: 12, release: '2011-06-28', due: '2011-05-30', real: 310000 },
    { id: 'beyonce', type: 'album', title: 'BEYONCÉ', songs: 14, release: '2013-12-13', due: '2013-11-15', real: 617000, surprise: '2012-09-03', fast: 1.4 },
  ],
  singles: [{ project: 'four', label: 'Lead single', release: '2011-04-21', due: '2011-04-07' }],
  goals: [{ id: 'bvid3', act: 'video', n: 14, by: '2013-12-10', label: 'A video for every song on the visual album (14)' }, { id: 'bfol3', followers: 4e7, by: '2013-12-31', label: 'Reach 40M followers' }],
  tours: [
    { id: 'mrscarter', name: 'The Mrs. Carter Show World Tour', kind: 'headline', open: '2013-04-15', end: '2014-03-27', cities: ['Belgrade', 'Zagreb', 'Copenhagen', 'Stockholm', 'Oslo', ...EU, ...US, 'Rio de Janeiro', 'São Paulo', 'Sydney', 'Melbourne', 'Auckland', 'Lisbon'], rehearse: 24, cap: 18000, price: 125, venue: 'arena' },
    { id: 'otr', name: 'On the Run Tour (with Jay-Z)', kind: 'headline', open: '2014-06-25', end: '2014-09-13', cities: ['Miami', 'Atlanta', 'Philadelphia', 'New York', 'Toronto', 'Chicago', 'Houston', 'Dallas', 'Los Angeles', 'San Francisco', 'Seattle', 'Paris'], rehearse: 18, cap: 50000, price: 150, venue: 'stadium' },
  ],
  events: [
    { id: 'bcompany', date: '2010-03-01', set: 'office', title: 'Your own company', who: ['exec'], lines: ['Time to manage yourself. You start a company that controls everything you make.'],
      choices: [{ t: 'Start it and hire your own team', fx: { score: 40, money: -5e5 } }, { t: 'Hire an outside manager', fx: { score: 10 } }], fact: 'In 2010 she started managing herself through her company, Parkwood Entertainment.' },
    { id: 'bglasto', date: '2011-06-26', set: 'festnight', title: 'Headlining Glastonbury', lines: ['The Sunday headline slot on the Pyramid Stage. A rock crowd, mostly.'],
      choices: [{ t: 'Open with your biggest song', fx: { score: 40, fans: 4 } }, { t: 'Cover a rock classic', fx: { score: 35, fans: 3, hype: 5 } }], fact: 'She headlined the Pyramid Stage at Glastonbury on June 26, 2011.' },
    { id: 'bvma11', date: '2011-08-28', set: 'awards', title: 'A reveal at the VMAs', lines: ['You finish your performance and unbutton your jacket. The audience realizes you are expecting.'],
      choices: [{ t: 'Rub your belly and smile', fx: { score: 30, hype: 20 } }], fact: 'She revealed her first pregnancy on stage at the 2011 MTV VMAs.' },
    { id: 'bsb13', date: '2013-02-03', set: 'stadium', title: 'Super Bowl XLVII halftime', lines: ['Your first halftime show as the headliner. You could bring a surprise.'],
      choices: [{ t: 'Reunite your old group on stage', fx: { score: 50, fans: 6 } }, { t: 'Do it all alone', fx: { score: 40, fans: 5 } }], fact: 'She headlined the Super Bowl XLVII halftime show in New Orleans, with a Destiny\'s Child reunion.' },
    { id: 'bsurprise', date: '2013-12-12', set: 'home', title: 'No announcement', lines: ['A finished album, a video for every song, and nobody outside your team knows.', 'Midnight. Do you press the button?'],
      choices: [{ t: 'Drop it with no warning', fx: { score: 60, hype: 30, fans: 6 } }, { t: 'Give a week\'s notice', fx: { score: 20, hype: 10 } }], fact: 'BEYONCÉ came out at midnight on December 13, 2013 with no announcement, and sold 617,000 copies in three days.' },
    { id: 'bvanguard', date: '2014-08-24', set: 'awards', title: 'The Video Vanguard Award', lines: ['A sixteen-minute medley, then a lifetime award.'], choices: [{ t: 'Perform the whole visual album', fx: { score: 40, fans: 4, energy: -15 } }],
      fact: 'She received the Michael Jackson Video Vanguard Award at the 2014 VMAs.' },
    { id: 'bgrammy15', date: '2015-02-08', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .3, album: 'beyonce' }, lines: ['The surprise album is up for the big one.'], fact: 'BEYONCÉ won three Grammys in 2015. Album of the Year went to Beck\'s Morning Phase.' },
  ],
};

const B4 = {
  n: 4, id: 'lemonade', title: 'Lemonade', years: '2015–2018', start: '2015-03-02', end: '2018-10-08',
  intro: ['A visual album about a marriage in trouble, and about the women who came before you.', 'Then the desert, and a show people will call Beychella.'],
  projects: [
    { id: 'lemonade', type: 'album', title: 'Lemonade', songs: 12, release: '2016-04-23', due: '2016-03-25', real: 653000 },
    { id: 'eil', type: 'album', title: 'Everything Is Love (The Carters)', songs: 9, release: '2018-06-16', due: '2018-06-01', real: 123000, surprise: '2018-01-08', fast: 1.7 },
  ],
  singles: [{ project: 'lemonade', label: 'Surprise single', release: '2016-02-06', due: '2016-01-23', real: '"Formation" came out on February 6, 2016, the day before the Super Bowl.' }],
  goals: [{ id: 'bvid4', act: 'video', n: 12, by: '2016-04-15', label: 'Shoot the film for Lemonade (12 chapters)' }, { id: 'breh4', act: 'rehearse', n: 20, by: '2018-04-10', label: 'Rehearse the festival show for months' }],
  tours: [
    { id: 'formation', name: 'The Formation World Tour', kind: 'headline', open: '2016-04-27', end: '2016-10-07', cities: ['Miami', 'Houston', 'Dallas', 'Atlanta', 'Nashville', 'Chicago', 'Toronto', 'Philadelphia', 'New York', 'Boston', 'Los Angeles', 'San Francisco', 'Seattle', 'Denver', 'Minneapolis', 'Detroit', 'Sunderland', 'London', 'Paris', 'Amsterdam', 'Stockholm', 'Copenhagen', 'Dublin', 'Glasgow', 'Cardiff', 'Milan', 'Zurich'], rehearse: 26, cap: 50000, price: 160, venue: 'stadium' },
    { id: 'otr2', name: 'On the Run II Tour (with Jay-Z)', kind: 'headline', open: '2018-06-06', end: '2018-10-04', cities: ['Cardiff', 'Glasgow', 'Manchester', 'London', 'Paris', 'Amsterdam', 'Berlin', 'Stockholm', 'Warsaw', 'Milan', 'Cleveland', 'Philadelphia', 'New York', 'Atlanta', 'Miami', 'Houston', 'Los Angeles', 'Seattle', 'Vancouver'], rehearse: 18, cap: 52000, price: 170, venue: 'stadium' },
  ],
  events: [
    { id: 'bsb16', date: '2016-02-07', set: 'stadium', title: 'Super Bowl 50 halftime', lines: ['You are a guest in someone else\'s show, with a song that came out yesterday.'],
      choices: [{ t: 'March out in formation', fx: { score: 45, hype: 20, fans: 4 } }, { t: 'Play it safe', fx: { score: 15 } }], fact: 'She performed "Formation" as a guest at the Super Bowl 50 halftime show.' },
    { id: 'blemon', date: '2016-04-23', set: 'film', title: 'A film on TV first', lines: ['The album premieres as an hour-long film on TV, then on one streaming service only.'],
      choices: [{ t: 'Keep it exclusive at first', fx: { score: 40, hype: 15 } }, { t: 'Put it everywhere', fx: { score: 20, fans: 4 } }], fact: 'Lemonade premiered as a film on HBO on April 23, 2016.' },
    { id: 'bgrammy17', date: '2017-02-12', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .35, album: 'lemonade' }, lines: ['Nine nominations. You perform pregnant with twins.'], fact: 'Lemonade won Best Urban Contemporary Album. Album of the Year went to Adele, who said Lemonade should have won.' },
    { id: 'bcoach', date: '2018-04-14', set: 'festnight', title: 'Headlining Coachella', lines: ['A marching band, a pyramid of bleachers, and a celebration of Black college culture.', 'Two hours. The first Black woman to headline.'],
      choices: [{ t: 'The full homecoming show, with a marching band', fx: { score: 70, fans: 8, energy: -25 } }, { t: 'A greatest-hits set', fx: { score: 35, fans: 4 } }], fact: 'She became the first Black woman to headline Coachella, on April 14, 2018. The show was later released as Homecoming.' },
  ],
};

const B5 = {
  n: 5, id: 'renaissance', title: 'Renaissance', years: '2018–2023', start: '2018-10-15', end: '2023-10-02',
  intro: ['Films, a lion, and then the dance floor.', 'A house album for everyone who needed to feel free again.'],
  projects: [
    { id: 'gift', type: 'album', title: 'The Lion King: The Gift', songs: 14, release: '2019-07-19', due: '2019-06-21', real: 0 },
    { id: 'ren', type: 'album', title: 'Renaissance', songs: 16, release: '2022-07-29', due: '2022-06-24', real: 332000 },
  ],
  singles: [{ project: 'ren', label: 'Lead single', release: '2022-06-20', due: '2022-06-06' }],
  goals: [{ id: 'breh5', act: 'rehearse', n: 20, by: '2023-05-05', label: 'Rehearse the stadium show' }],
  tours: [{ id: 'rwt', name: 'Renaissance World Tour', kind: 'headline', open: '2023-05-10', end: '2023-10-01', cities: ['Stockholm', 'Brussels', 'Cardiff', 'Sunderland', 'Edinburgh', 'London', 'Paris', 'Marseille', 'Barcelona', 'Amsterdam', 'Cologne', 'Warsaw', 'Hamburg', 'Frankfurt', 'Toronto', 'Philadelphia', 'Nashville', 'Louisville', 'Minneapolis', 'Chicago', 'Detroit', 'New York', 'Boston', 'Pittsburgh', 'Washington', 'Charlotte', 'Atlanta', 'Tampa', 'Phoenix', 'Las Vegas', 'Inglewood', 'Seattle', 'Vancouver', 'Houston', 'New Orleans', 'Kansas City'], rehearse: 30, cap: 55000, price: 220, venue: 'stadium' }],
  events: [
    { id: 'bhome', date: '2019-04-17', set: 'film', title: 'Homecoming', lines: ['The film of your Coachella show comes out, with a live album.'], choices: [{ t: 'Release both on the same day', fx: { score: 30, fans: 3 } }], fact: 'Homecoming, the film of her Coachella show, came out on Netflix on April 17, 2019.' },
    { id: 'blion', date: '2018-11-05', set: 'film', title: 'A voice role', who: ['director'], movie: { title: 'The Lion King', role: 'Nala (voice)', shoot: '2018-11-26', days: 6, release: '2019-07-19', pay: 5e6 },
      lines: ['A remake of an animated classic wants you as the voice of the lioness Nala.'], choices: [{ t: 'Take the role', fx: { movie: true, score: 20 } }, { t: 'Pass', fx: {} }], fact: 'She voiced Nala in The Lion King (2019) and curated the album The Lion King: The Gift.' },
    { id: 'bblackking', date: '2020-07-31', set: 'film', title: 'Black Is King', lines: ['A visual album, filmed across continents during a hard year.'], choices: [{ t: 'Release it', fx: { score: 35, fans: 3, flag: 'lockdown' } }], fact: 'Black Is King came out on Disney+ on July 31, 2020.' },
    { id: 'bgrammy21', date: '2021-03-14', set: 'awards', title: 'Grammys · Best R&B Performance', award: { name: 'Best R&B Performance', base: .7 }, lines: ['One more win and you hold the record for the most Grammys won by a woman.'], fact: 'At the 2021 Grammys she won her 28th Grammy, the most ever by a woman at the time.' },
    { id: 'bgrammy23', date: '2023-02-05', set: 'awards', title: 'Grammys · Best Dance/Electronic Album', award: { name: 'Best Dance/Electronic Album', base: .7, album: 'ren' }, lines: ['Win this and you become the most awarded artist in Grammy history.'], fact: 'On February 5, 2023 she won her 32nd Grammy, the most by any artist ever.' },
    { id: 'bchrome', date: '2023-08-01', set: 'stadium', title: 'Wear silver', lines: ['Fans ask what to wear to your show. You could set a theme.'], choices: [{ t: 'Ask everyone to wear silver', fx: { score: 30, hype: 15, fans: 2 } }, { t: 'Let them wear what they want', fx: { score: 5 } }],
      fact: 'In 2023 she asked fans to wear silver and chrome to her shows in late August and September.' },
  ],
};

const B6 = {
  n: 6, id: 'cowboy', title: 'Cowboy Carter', years: '2023–2025', start: '2023-10-09', end: '2025-08-04',
  intro: ['Act II. A country album from a Texas girl, with country\'s own history in it.', 'Two singles drop during the biggest football game of the year.'],
  projects: [{ id: 'cc', type: 'album', title: 'Cowboy Carter', songs: 27, release: '2024-03-29', due: '2024-03-01', real: 407000, fast: 1.5 }],
  singles: [{ project: 'cc', label: 'Two singles at once', release: '2024-02-11', due: '2024-01-28', real: 'Two singles came out during the Super Bowl on February 11, 2024.' }],
  goals: [{ id: 'bradio6', act: 'radio', n: 10, by: '2024-03-15', label: 'Country radio push: 10 station visits' }],
  tours: [{ id: 'cct', name: 'Cowboy Carter Tour', kind: 'headline', open: '2025-04-28', end: '2025-07-26', cities: ['Inglewood', 'Chicago', 'New York', 'London', 'Paris', 'Houston', 'Washington', 'Atlanta', 'Las Vegas'], rehearse: 30, cap: 60000, price: 250, venue: 'stadium' }],
  events: [
    { id: 'bsbad', date: '2024-02-11', set: 'tv', title: 'An ad, and an announcement', lines: ['A TV ad during the Super Bowl. At the end: "Okay, they ready. Drop the new music."'],
      choices: [{ t: 'Drop two songs that night', fx: { score: 45, hype: 25 } }, { t: 'Just announce a date', fx: { score: 15, hype: 10 } }], fact: 'She announced Cowboy Carter in a Super Bowl ad on February 11, 2024 and released two singles that night.' },
    { id: 'bradiofight', date: '2024-02-20', set: 'radio', title: 'A country station won\'t play you', lines: ['A station refuses a request for your song. "We don\'t play her. She\'s not country."'],
      choices: [{ t: 'Let the fans answer for you', fx: { score: 30, fans: 2 } }, { t: 'Answer it yourself', fx: { score: 15, hype: 8 } }], fact: 'Some country stations initially declined to play her new singles. "Texas Hold \'Em" went on to top the country chart.' },
    { id: 'bxmas', date: '2024-12-25', set: 'stadium', title: 'A Christmas Day halftime', lines: ['A football game on Christmas Day in Houston, streamed worldwide. Your first live show of the album.'],
      choices: [{ t: 'Bring your guests and a rodeo', fx: { score: 50, fans: 5 } }], fact: 'She performed a halftime show at the Christmas Day NFL game in Houston on December 25, 2024.' },
    { id: 'bgrammy25', date: '2025-02-02', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .45, album: 'cc' }, lines: ['Eleven nominations. Album of the Year has never gone your way.'], fact: 'Cowboy Carter won Album of the Year and Best Country Album at the 2025 Grammys.' },
  ],
};

export const BEYONCE = {
  id: 'beyonce', name: 'Beyoncé', short: 'Beyoncé', tagline: 'From a girl group to the most awarded artist ever', years: '2002–2025', home: 'Houston',
  chapters: [B1, B2, B3, B4, B5, B6],
  genre: n => n >= 6 ? 'country' : 'rnb',
  label: S => S.date >= '2010-03-01' ? 'Parkwood / Columbia' : 'Columbia Records',
  money: [0, 2e6, 1.5e7, 4e7, 1e8, 2e8, 3e8],
  curve: [['2002-10-01', 1.5e7], ['2003-06-24', 2.6e7], ['2004-02-08', 3.2e7], ['2006-09-04', 4e7], ['2008-11-18', 5e7], ['2010-01-31', 6e7], ['2011-06-28', 6.5e7],
    ['2013-12-13', 8e7], ['2016-04-23', 1e8], ['2018-04-14', 1.1e8], ['2022-07-29', 1.25e8], ['2023-10-01', 1.35e8], ['2025-02-02', 1.45e8], ['2025-08-31', 1.47e8]],
  looks: {
    1: { hair: 'waves', hairCol: '#b07a3a', skin: '#a8704b', eyes: '#3a2010', lips: '#b0505a', top: 'crop', topCol: '#f0f0f0', topFin: 'satin', bottom: 'jeans', botCol: '#3a5a8a', shoes: 'heels', shoeCol: '#c8a050' },
    2: { hair: 'long', hairCol: '#c89048', skin: '#a8704b', eyes: '#3a2010', lips: '#b0505a', top: 'bodysuit', topCol: '#1a1a1a', topFin: 'leather', bottom: 'none', shoes: 'heels', shoeCol: '#1a1a1a' },
    3: { hair: 'waves', hairCol: '#c89048', skin: '#a8704b', eyes: '#3a2010', lips: '#c01a2a', top: 'bodysuit', topCol: '#e8c46a', topFin: 'sequin', bottom: 'none', shoes: 'boots', shoeCol: '#e8c46a' },
    4: { hair: 'braids', hairCol: '#d8b070', skin: '#a8704b', eyes: '#3a2010', lips: '#a04050', top: 'dress', topCol: '#f2c14a', topFin: 'satin', shoes: 'heels', shoeCol: '#f2c14a' },
    5: { hair: 'long', hairCol: '#e0c080', skin: '#a8704b', eyes: '#3a2010', lips: '#a04050', top: 'bodysuit', topCol: '#d8d8e0', topFin: 'metal', bottom: 'none', shoes: 'boots', shoeCol: '#d8d8e0' },
    6: { hair: 'waves', hairCol: '#f0e0b0', skin: '#a8704b', eyes: '#3a2010', lips: '#b03040', top: 'bodysuit', topCol: '#c8102e', topFin: 'sequin', bottom: 'none', shoes: 'cowboy', shoeCol: '#f0f0f0', hat: 'cowboy', hatCol: '#f0f0f0' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 2, speed: 1, from: 1 },
    { id: 'rich', name: 'Rich Harrison', cost: 60000, q: 12, speed: 1.25, from: 1, to: 1 },
    { id: 'swizz', name: 'Swizz Beatz', cost: 90000, q: 12, speed: 1.3, from: 2, to: 2 },
    { id: 'dream', name: 'The-Dream & Tricky Stewart', cost: 120000, q: 15, speed: 1.3, from: 2 },
    { id: 'boots', name: 'Boots', cost: 80000, q: 14, speed: 1.2, from: 3, to: 4 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'neyo', name: 'Ne-Yo', q: 7, speed: 1.3, from: 2, to: 2 },
    { id: 'dream', name: 'The-Dream', q: 9, speed: 1.3, from: 2 },
  ],
};
