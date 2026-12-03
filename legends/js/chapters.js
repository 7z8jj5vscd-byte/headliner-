// Taylor Swift chapters 1–4. Dates are real; albums are song slots you fill.
const US = ['Nashville', 'Atlanta', 'Dallas', 'Houston', 'Chicago', 'Detroit', 'Philadelphia', 'New York', 'Boston', 'Charlotte', 'St. Louis', 'Kansas City', 'Denver', 'Phoenix', 'Los Angeles', 'San Diego', 'Oakland', 'Seattle', 'Portland', 'Minneapolis', 'Indianapolis', 'Columbus', 'Pittsburgh', 'Tampa', 'Orlando', 'Miami', 'New Orleans', 'Salt Lake City', 'Las Vegas', 'Omaha'];
const WORLD = ['London', 'Manchester', 'Dublin', 'Paris', 'Berlin', 'Amsterdam', 'Stockholm', 'Madrid', 'Milan', 'Tokyo', 'Osaka', 'Singapore', 'Manila', 'Sydney', 'Melbourne', 'Auckland', 'Toronto', 'Vancouver', 'Montreal', 'Mexico City', 'São Paulo', 'Buenos Aires', 'Rio de Janeiro', 'Lisbon', 'Warsaw', 'Vienna', 'Zurich', 'Edinburgh', 'Cardiff', 'Liverpool'];
export const CITIES = { US, WORLD };

export const CH1 = {
  n: 1, id: 'debut', title: 'Debut', years: '2006–2008', start: '2006-01-02', end: '2008-02-11',
  intro: ['Nashville, 2006. You are 16, signed to a label that has no hits yet.', 'The album comes out October 24. Everything before then is on you.'],
  start_state: { money: 8000, skills: { write: 62, vocal: 50, guitar: 48, stage: 35, media: 40, produce: 12 }, followers: 1200 },
  projects: [
    { id: 'debut', type: 'album', title: 'Taylor Swift', songs: 11, release: '2006-10-24', due: '2006-08-28', real: 39000, label: 'Big Machine' },
    { id: 'holiday', type: 'ep', title: 'Holiday EP', songs: 6, release: '2007-10-14', due: '2007-09-14', real: 0 },
  ],
  singles: [
    { project: 'debut', label: 'Debut single', release: '2006-06-19', due: '2006-06-05', real: '"Tim McGraw" went to country radio on June 19, 2006.' },
    { project: 'debut', label: 'Second single', release: '2007-02-24', due: '2007-02-10' },
    { project: 'debut', label: 'Third single', release: '2007-08-27', due: '2007-08-13' },
  ],
  goals: [
    { id: 'video1', act: 'video', n: 1, by: '2006-07-15', label: 'Shoot the debut single video' },
    { id: 'radio1', act: 'radio', n: 10, by: '2006-09-30', label: 'Radio tour: 10 station visits' },
    { id: 'space1', followers: 25000, by: '2006-10-20', label: 'Reach 25K followers before the album' },
  ],
  tours: [
    { id: 'flatts', name: 'Opening for Rascal Flatts', kind: 'opener', open: '2006-10-27', end: '2006-11-25', cities: US.slice(0, 10), rehearse: 4, cap: 15000, needEvent: 'flatts' },
    { id: 'strait', name: 'Opening for George Strait', kind: 'opener', open: '2007-01-12', end: '2007-03-10', cities: US.slice(10, 20), rehearse: 3, cap: 16000 },
    { id: 'paisley', name: 'Opening for Brad Paisley', kind: 'opener', open: '2007-04-05', end: '2007-05-26', cities: US.slice(5, 16), rehearse: 3, cap: 14000 },
    { id: 'soul2soul', name: 'Opening for Tim McGraw & Faith Hill', kind: 'opener', open: '2007-06-22', end: '2007-09-29', cities: US.slice(12, 30), rehearse: 4, cap: 18000 },
  ],
  events: [
    { id: 'bluebird', date: '2006-01-02', set: 'bar', title: 'Flashback · The Bluebird Café, 2004', who: ['scott'],
      lines: ['A writers\' round in Nashville. A label founder named Scott Borchetta is at a table near the back.', 'You get one song. How do you play it?'],
      choices: [
        { t: 'Your most personal song, just you and the guitar', fx: { score: 40, hype: 8, fans: 3 }, then: 'The room goes quiet. Scott waits by the door afterward.' },
        { t: 'The catchiest one you have', fx: { score: 25, hype: 10 }, then: 'People sing along by the second chorus.' },
        { t: 'A cover everyone knows', fx: { score: 5, hype: 3 }, then: 'It goes fine. Nobody remembers it.' },
      ], fact: 'Scott Borchetta saw her at the Bluebird and signed her to his brand-new label, Big Machine Records.' },
    { id: 'bigmachine', date: '2006-01-04', set: 'office', title: 'The Big Machine offer', who: ['scott'],
      lines: ['Scott is starting his own label. No staff, no hits, no history.', '"I want you to be the first artist on it."'],
      choices: [
        { t: 'Sign with Big Machine', fx: { score: 50, money: 25000, flag: 'signed' }, then: 'You are the label\'s first act. Everybody will be working for your record.' },
        { t: 'Push for a bigger advance first', fx: { score: 30, money: 60000, flag: 'signed', hype: -4 }, then: 'He agrees, but the budget for promo gets tighter.' },
        { t: 'Hold out for a major label', fx: { score: -60, fans: -10, flag: 'signed' }, then: 'Months pass. The majors pass too. You come back and sign anyway, behind schedule.' },
      ], fact: 'She signed with Big Machine Records in 2005 and was its first artist.' },
    { id: 'cmafest06', date: '2006-06-08', set: 'festival', title: 'CMA Music Festival', who: ['fan'],
      lines: ['Nashville in June. Thousands of country fans and a signing booth with your name on it.'],
      choices: [
        { t: 'Stay until every fan gets a hug', fx: { fans: 6, energy: -25, score: 20 }, then: 'You sign for hours. Your followers jump.' },
        { t: 'Sign for the scheduled hour', fx: { fans: 2, score: 5 } },
      ], fact: 'She was known for staying at CMA Fest signings for many hours.' },
    { id: 'flatts', date: '2006-10-16', set: 'arena', title: 'The Rascal Flatts call',
      lines: ['Rascal Flatts need a new opener. First show is in 11 days.', 'You\'ll need rehearsal time right away.'],
      choices: [
        { t: 'Say yes', fx: { score: 60, tour: 'flatts' }, then: 'You\'re on the tour. Book rehearsal days before the 27th.' },
        { t: 'Say yes, but only for half the dates', fx: { score: 15, tour: 'flatts', half: true } },
        { t: 'Turn it down to focus on the album launch', fx: { score: -45, fans: -4 } },
      ], fact: 'She joined the Rascal Flatts tour in October 2006 after another opener dropped off.' },
    { id: 'acm07', date: '2007-05-15', set: 'awards', title: 'ACM Awards',
      lines: ['Your first big award show red carpet.'],
      choices: [{ t: 'Sparkly dress, big smile', fx: { fans: 3, hype: 6 } }, { t: 'Boots and a sundress, true to the album', fx: { fans: 4, score: 10 } }],
      fact: 'She attended the 2007 ACM Awards as a new artist.' },
    { id: 'cma07', date: '2007-11-07', set: 'awards', title: 'CMA Awards · Horizon Award', award: { name: 'Horizon Award', base: .55 },
      lines: ['You\'re nominated for the Horizon Award, for the best new act in country music.'],
      fact: 'She won the CMA Horizon Award in November 2007.' },
    { id: 'grammy08', date: '2008-02-10', set: 'awards', title: 'Grammys · Best New Artist', award: { name: 'Best New Artist', base: .25 },
      lines: ['Your first Grammy nomination, up against some huge names.'],
      fact: 'She was nominated for Best New Artist at the 2008 Grammys. Amy Winehouse won.' },
  ],
};

export const CH2 = {
  n: 2, id: 'fearless', title: 'Fearless', years: '2008–2010', start: '2008-02-11', end: '2010-02-01',
  intro: ['The debut went platinum. Now the label wants a bigger second album.', 'Fearless comes out November 11, 2008. Then your first headlining tour.'],
  projects: [{ id: 'fearless', type: 'album', title: 'Fearless', songs: 13, release: '2008-11-11', due: '2008-09-16', real: 592304 }],
  singles: [{ project: 'fearless', label: 'Lead single', release: '2008-09-12', due: '2008-08-29', real: '"Love Story" was the lead single, out September 12, 2008.' },
    { project: 'fearless', label: 'Second single', release: '2009-04-20', due: '2009-04-06' }],
  goals: [{ id: 'video2', act: 'video', n: 2, by: '2008-10-15', label: 'Shoot 2 music videos' },
    { id: 'radio2', act: 'radio', n: 12, by: '2008-11-01', label: 'Radio tour: 12 station visits' },
    { id: 'tv2', act: 'tv', n: 3, by: '2008-12-15', label: '3 TV appearances for the launch' }],
  tours: [{ id: 'fearlesstour', name: 'Fearless Tour', kind: 'headline', open: '2009-04-23', end: '2010-01-30', cities: ['Evansville', ...US, ...US.slice(0, 12)], rehearse: 18, cap: 14000, price: 55, venue: 'arena' }],
  events: [
    { id: 'acm08', date: '2008-05-18', set: 'awards', title: 'ACM Awards · Top New Female Vocalist', award: { name: 'Top New Female Vocalist', base: .6 }, lines: ['The ACMs. Your category is up early in the night.'], fact: 'She won Top New Female Vocalist at the 2008 ACMs.' },
    { id: 'cmafest08', date: '2008-06-05', set: 'festival', title: 'CMA Music Festival', lines: ['Back at CMA Fest, now with a crowd that knows every word.'],
      choices: [{ t: 'Play a new song from Fearless', fx: { hype: 10, score: 15 } }, { t: 'Stick to the hits', fx: { fans: 3 } }], fact: 'She played CMA Fest in 2008.' },
    { id: 'valentine', date: '2009-05-04', set: 'film', title: 'A movie offer', who: ['director'], movie: { title: "Valentine's Day", role: 'Felicia', shoot: '2009-10-12', days: 6, release: '2010-02-12', pay: 600000 },
      lines: ['A director wants you for a small role in an ensemble romantic comedy.', 'Shooting would take about a week in October.'],
      choices: [{ t: 'Take the role', fx: { movie: true, score: 20 } }, { t: 'Pass, the tour comes first', fx: { score: -10 } }],
      fact: "She made her film debut in Valentine's Day (2010)." },
    { id: 'vma09', date: '2009-09-13', set: 'awards', title: 'VMAs · Best Female Video',
      lines: ['You win. You step up to the microphone.', 'Then someone else takes it from you, on live TV.'],
      choices: [
        { t: 'Stay gracious on stage', fx: { fans: 8, score: 30, mood: -15 }, then: 'The whole room is on your side. Later that night, Beyoncé gives you her moment back.' },
        { t: 'Say something sharp right then', fx: { fans: 2, hype: 12, score: 5 } },
      ], fact: 'At the 2009 VMAs, Kanye West interrupted her acceptance speech. Beyoncé later invited her back to finish it.' },
    { id: 'cma09', date: '2009-11-11', set: 'awards', title: 'CMA Awards · Entertainer of the Year', award: { name: 'Entertainer of the Year', base: .5 }, lines: ['The biggest CMA award of the night.'], fact: 'She won Entertainer of the Year at the 2009 CMAs, the youngest ever at the time.' },
    { id: 'grammy10', date: '2010-01-31', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .4, album: 'fearless' }, lines: ['Fearless is up for Album of the Year.'], fact: 'Fearless won Album of the Year at the 2010 Grammys.' },
  ],
};

export const CH3 = {
  n: 3, id: 'speaknow', title: 'Speak Now', years: '2010–2012', start: '2010-02-01', end: '2012-02-13',
  rule: { solo: true, text: 'Every song is written alone. No co-writers this era.' },
  intro: ['After the Grammys, critics say you can\'t write alone.', 'This album answers them. Every song is yours, start to finish.'],
  projects: [{ id: 'speaknow', type: 'album', title: 'Speak Now', songs: 14, release: '2010-10-25', due: '2010-08-30', real: 1047000 }],
  singles: [{ project: 'speaknow', label: 'Lead single', release: '2010-08-04', due: '2010-07-21' }, { project: 'speaknow', label: 'Second single', release: '2011-03-13', due: '2011-02-27' }],
  goals: [{ id: 'video3', act: 'video', n: 2, by: '2010-11-15', label: 'Shoot 2 music videos' }, { id: 'tv3', act: 'tv', n: 4, by: '2010-11-30', label: '4 TV appearances for the launch' }],
  tours: [{ id: 'snwt', name: 'Speak Now World Tour', kind: 'headline', open: '2011-02-09', end: '2011-11-22', cities: ['Singapore', 'Tokyo', 'Osaka', 'Seoul', 'Manila', 'London', 'Paris', 'Berlin', 'Madrid', 'Milan', 'Omaha', ...US], rehearse: 20, cap: 16000, price: 70, venue: 'arena' }],
  events: [
    { id: 'premiere10', date: '2010-02-08', set: 'awards', title: "Valentine's Day premiere", lines: ['Your first movie premiere.'], choices: [{ t: 'Walk the carpet with the cast', fx: { fans: 3, hype: 5 } }, { t: 'Skip it to keep writing', fx: { score: 5 } }], fact: "Valentine's Day opened in February 2010." },
    { id: 'vma10', date: '2010-09-12', set: 'arena', title: 'VMAs performance', lines: ['A year after the interruption, you\'re back on that stage with a new song.'],
      choices: [{ t: 'Sing straight to the moment, no hard feelings', fx: { fans: 5, score: 25, hype: 10 } }, { t: 'Play it safe with a hit', fx: { fans: 2 } }], fact: 'She performed a new song about forgiveness at the 2010 VMAs.' },
    { id: 'grammy12', date: '2012-02-12', set: 'awards', title: 'Grammys · Best Country Song', award: { name: 'Best Country Song', base: .55 }, lines: ['One of your Speak Now songs is up for two Grammys.'], fact: 'She won two Grammys in 2012 for a Speak Now song.' },
  ],
};

export const CH4 = {
  n: 4, id: 'red', title: 'Red', years: '2012–2014', start: '2012-02-13', end: '2014-01-27',
  intro: ['You want to try sounds country radio has never heard from you.', 'Red mixes acoustic heartbreak with big pop producers.'],
  projects: [{ id: 'red', type: 'album', title: 'Red', songs: 16, release: '2012-10-22', due: '2012-08-27', real: 1208000 }],
  singles: [{ project: 'red', label: 'Lead single', release: '2012-08-13', due: '2012-07-30' }, { project: 'red', label: 'Pop single', release: '2012-11-27', due: '2012-11-13' }],
  goals: [{ id: 'video4', act: 'video', n: 3, by: '2013-01-31', label: 'Shoot 3 music videos' }, { id: 'tv4', act: 'tv', n: 5, by: '2012-11-30', label: '5 TV appearances for the launch' }],
  tours: [{ id: 'redtour', name: 'The Red Tour', kind: 'headline', open: '2013-03-13', end: '2014-01-15', cities: ['Omaha', ...US, 'Toronto', 'London', 'Sydney', 'Melbourne', 'Auckland', 'Tokyo', 'Singapore'], rehearse: 20, cap: 18000, price: 80, venue: 'arena' }],
  events: [
    { id: 'lorax', date: '2012-03-02', set: 'film', title: 'Animated movie premiere', lines: ['An animated film you voiced is out in theaters.'], choices: [{ t: 'Do the press tour', fx: { hype: 6, energy: -20, fans: 2 } }, { t: 'Just the premiere', fx: { fans: 1 } }], fact: 'She voiced Audrey in The Lorax (2012).' },
    { id: 'producers4', date: '2012-03-19', set: 'studio', title: 'A Swedish pop producer', who: ['max'], lines: ['A pop producer famous for hits wants to work on a few songs with you.'],
      choices: [{ t: 'Book sessions with Max Martin', fx: { score: 20, unlockProducer: 'max' } }, { t: 'Keep the sound country', fx: { score: -10 } }], fact: 'She worked with Max Martin and Shellback for the first time on Red.' },
    { id: 'grammy14', date: '2014-01-26', set: 'awards', title: 'Grammys', award: { name: 'Album of the Year', base: .2, album: 'red' }, lines: ['Red is up for Album of the Year.'], fact: 'Red was nominated for Album of the Year at the 2014 Grammys but did not win.' },
  ],
};
