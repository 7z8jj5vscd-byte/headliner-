// Bad Bunny. Real dates and milestones; albums are song slots you fill.
const LATAM = ['San Juan', 'Mexico City', 'Monterrey', 'Guadalajara', 'Bogotá', 'Medellín', 'Lima', 'Santiago', 'Buenos Aires', 'São Paulo', 'Santo Domingo', 'San José', 'Panama City', 'Quito', 'Caracas'];
const USL = ['Miami', 'Orlando', 'Atlanta', 'Houston', 'Dallas', 'San Antonio', 'Chicago', 'New York', 'Boston', 'Philadelphia', 'Washington', 'Los Angeles', 'San Diego', 'San Francisco', 'Las Vegas', 'Phoenix', 'Denver', 'Salt Lake City', 'Seattle', 'Sacramento'];
const EU = ['Madrid', 'Barcelona', 'Lisbon', 'Paris', 'London', 'Milan', 'Amsterdam', 'Brussels', 'Düsseldorf', 'Stockholm'];

const P1 = {
  n: 1, id: 'soundcloud', title: 'Diles', years: '2016–2018', start: '2016-01-04', end: '2018-12-31',
  intro: ['Vega Baja, Puerto Rico. You bag groceries at a supermarket and make songs at night.', 'You upload them to SoundCloud. Somebody important is listening.'],
  start_state: { money: 800, skills: { write: 58, vocal: 45, guitar: 5, stage: 20, media: 30, produce: 30 }, followers: 400 },
  projects: [{ id: 'x100', type: 'album', title: 'X 100pre', songs: 15, release: '2018-12-24', due: '2018-12-10', real: 0 }],
  singles: [
    { project: 'x100', label: 'Breakout single', release: '2016-11-07', due: '2016-10-24' },
    { project: 'x100', label: 'Second single', release: '2017-06-05', due: '2017-05-22' },
    { project: 'x100', label: 'Collab single', release: '2018-10-11', due: '2018-09-27' },
  ],
  goals: [
    { id: 'bbfol1', followers: 1e6, by: '2017-06-30', label: 'Reach 1M followers' },
    { id: 'bbgig1', act: 'gig', n: 12, by: '2017-12-31', label: 'Play 12 club shows' },
    { id: 'bbvid1', act: 'video', n: 4, by: '2018-06-30', label: 'Shoot 4 music videos' },
  ],
  tours: [],
  events: [
    { id: 'bbecono', date: '2016-01-04', set: 'city', title: 'The night shift', lines: ['You pack groceries during the day and write in your bedroom at night.', 'A new song is ready. Where do you put it?'],
      choices: [{ t: 'Upload it to SoundCloud tonight', fx: { score: 30, hype: 6 } }, { t: 'Wait until it\'s perfect', fx: { score: 5, mood: -5 } }], fact: 'He worked bagging groceries at a supermarket in Vega Baja while uploading songs to SoundCloud.' },
    { id: 'bbluian', date: '2016-10-03', set: 'office', title: 'A producer calls', who: ['luian'], lines: ['A big reggaeton producer heard your songs and wants to sign you to his label.'],
      choices: [{ t: 'Sign', fx: { score: 50, money: 20000, flag: 'signed' } }, { t: 'Stay independent a little longer', fx: { score: 10, hype: 4 } }], fact: 'DJ Luian signed him to Hear This Music in 2016, after hearing his songs on SoundCloud.' },
    { id: 'bbcardi', date: '2018-05-25', set: 'studio', title: 'A three-way collab', who: ['cardi'], lines: ['A rapper from the Bronx wants you and a Colombian star on a salsa-sampling summer song.'],
      choices: [{ t: 'Sing your verse in Spanish', fx: { score: 45, fans: 10 } }, { t: 'Try a verse in English', fx: { score: 20, fans: 6 } }], fact: '"I Like It" with Cardi B and J Balvin hit No. 1 on the Billboard Hot 100 in July 2018.' },
    { id: 'bbmia', date: '2018-10-11', set: 'studio', title: 'A Canadian star sings in Spanish', lines: ['The biggest rapper in the world wants to sing on your song, in Spanish.'],
      choices: [{ t: 'Coach his Spanish yourself', fx: { score: 40, fans: 8 } }], fact: '"Mía" with Drake came out on October 11, 2018, with Drake singing in Spanish.' },
    { id: 'bbx100', date: '2018-12-23', set: 'home', title: 'A Christmas Eve surprise', lines: ['Your first album is done. Nobody knows the date.'],
      choices: [{ t: 'Drop it on Christmas Eve', fx: { score: 50, hype: 25 } }, { t: 'Wait for January', fx: { score: 10 } }], fact: 'X 100pre came out by surprise on December 24, 2018.' },
  ],
};

const P2 = {
  n: 2, id: 'oasis', title: 'X 100pre & Oasis', years: '2019', start: '2019-01-07', end: '2019-08-26',
  intro: ['Your first album is out. Now the world tour, the desert, and a joint album with a friend.', 'And then, home needs you.'],
  projects: [{ id: 'oasis', type: 'album', title: 'Oasis (with J Balvin)', songs: 8, release: '2019-06-28', due: '2019-06-07', real: 0, surprise: '2019-03-11', fast: 1.8 }],
  singles: [{ project: 'oasis', label: 'Joint single', release: '2019-06-28', due: '2019-06-14' }],
  goals: [{ id: 'bbvid2', act: 'video', n: 3, by: '2019-09-30', label: 'Shoot 3 music videos' }, { id: 'bbtv2', act: 'tv', n: 2, by: '2019-06-30', label: 'Two late-night TV performances' }],
  tours: [{ id: 'x100tour', name: 'X 100pre Tour', kind: 'headline', open: '2019-02-22', end: '2019-07-20', cities: [...USL, ...LATAM.slice(0, 8), ...EU.slice(0, 6)], rehearse: 14, cap: 15000, price: 85, venue: 'arena' }],
  events: [
    { id: 'bbcoach19', date: '2019-04-13', set: 'festival', title: 'Coachella 2019', lines: ['A Saturday set at the biggest festival in the US, in Spanish.'], choices: [{ t: 'Bring the whole energy of a San Juan party', fx: { score: 40, fans: 5 } }, { t: 'Keep it short and tight', fx: { score: 25, fans: 3 } }],
      fact: 'He played Coachella in April 2019.' },
    { id: 'bbbalvin', date: '2019-03-18', set: 'studio', title: 'A joint album', who: ['balvin'], lines: ['A Colombian star and friend wants to make a whole album together.'],
      choices: [{ t: 'Make it', fx: { score: 35, fans: 4 } }, { t: 'Just one song', fx: { score: 10 } }], fact: 'Oasis, a joint album with J Balvin, came out on June 28, 2019.' },
    { id: 'bbhome', date: '2019-07-15', set: 'street', title: 'Home needs you', lines: ['Huge protests fill the streets of San Juan. You are on tour in Europe.'],
      choices: [{ t: 'Fly home and march', fx: { score: 50, fans: 3, energy: -15 } }, { t: 'Post your support from the road', fx: { score: 15 } }], fact: 'In July 2019 he left his European tour to join the protests in San Juan.' },
  ],
};

const P3 = {
  n: 3, id: 'eutdm', title: 'El Último Tour del Mundo', years: '2019–2020', start: '2019-09-02', end: '2021-02-01',
  intro: ['A Super Bowl and three albums in one year, while nobody can leave home.', 'Your goal: an album in Spanish at No. 1 in America.'],
  projects: [
    { id: 'yhlq', type: 'album', title: 'YHLQMDLG', songs: 20, release: '2020-02-29', due: '2020-02-07', real: 179000 },
    { id: 'lqnias', type: 'rerecord', title: 'Las que no iban a salir', songs: 10, release: '2020-05-10', due: '2020-05-01', real: 0, surprise: '2020-04-13', rrName: 'Outtake', fast: 2 },
    { id: 'eutdm', type: 'album', title: 'El Último Tour del Mundo', songs: 16, release: '2020-11-27', due: '2020-11-06', real: 116000, surprise: '2020-07-06', fast: 1.6 },
  ],
  singles: [{ project: 'eutdm', label: 'Lead single', release: '2020-11-27', due: '2020-11-13' }],
  goals: [{ id: 'bbfol3', followers: 4e7, by: '2020-12-31', label: 'Reach 40M followers' }],
  tours: [{ id: 'yhlqtour', name: 'YHLQMDLG Tour', kind: 'headline', open: '2020-05-01', end: '2020-10-31', cities: [...USL, ...LATAM.slice(0, 6)], rehearse: 14, cap: 18000, price: 110, venue: 'arena', cancel: '2020-04-17' }],
  events: [
    { id: 'bbsb20', date: '2020-02-02', set: 'stadium', title: 'Super Bowl LIV halftime', lines: ['You are a guest in a halftime show headlined by two Latin superstars.'], choices: [{ t: 'Show up in a wild outfit', fx: { score: 40, fans: 6, hype: 10 } }],
      fact: 'He performed as a guest in the Super Bowl LIV halftime show headlined by Shakira and Jennifer Lopez.' },
    { id: 'bblock', date: '2020-03-16', set: 'cabin', title: 'The world shuts down', lines: ['Your tour is weeks away. Everything stops.'], choices: [{ t: 'Keep recording at home', fx: { score: 25, flag: 'lockdown' } }, { t: 'Rest first', fx: { energy: 40, mood: 15, flag: 'lockdown' } }],
      fact: 'He kept releasing music through 2020 while touring was impossible.' },
    { id: 'bbno1', date: '2020-12-07', set: 'home', title: 'The chart comes out', lines: ['If you are No. 1 this week, it\'s the first all-Spanish album ever to top the US album chart.'], choices: [{ t: 'Celebrate with the fans online', fx: { score: 40, fans: 3 } }],
      fact: 'El Último Tour del Mundo became the first all-Spanish-language album to reach No. 1 on the Billboard 200.' },
  ],
  rule: { text: 'No touring in 2020. Las que no iban a salir is made of songs you already wrote: it only needs recording and mixing.' },
};

const P4 = {
  n: 4, id: 'uvst', title: 'Un Verano Sin Ti', years: '2021–2022', start: '2021-02-08', end: '2022-12-19',
  intro: ['A wrestling ring, a beach album and the biggest tour of the year.', 'Summer, without you.'],
  projects: [{ id: 'uvst', type: 'album', title: 'Un Verano Sin Ti', songs: 23, release: '2022-05-06', due: '2022-04-08', real: 274000 }],
  singles: [{ project: 'uvst', label: 'Lead single', release: '2022-05-06', due: '2022-04-22' }],
  goals: [{ id: 'bbvid4', act: 'video', n: 5, by: '2022-09-30', label: 'Shoot 5 music videos' }, { id: 'bbreh4', act: 'rehearse', n: 16, by: '2022-08-01', label: 'Rehearse the stadium show' }],
  tours: [
    { id: 'eutdmtour', name: 'El Último Tour del Mundo 2022', kind: 'headline', open: '2022-02-09', end: '2022-04-02', cities: ['Denver', 'Phoenix', 'Los Angeles', 'Las Vegas', 'Dallas', 'Houston', 'San Antonio', 'Chicago', 'Toronto', 'New York', 'Boston', 'Atlanta', 'Orlando', 'Miami'], rehearse: 16, cap: 18000, price: 150, venue: 'arena' },
    { id: 'hottest', name: 'World\'s Hottest Tour', kind: 'headline', open: '2022-08-05', end: '2022-12-10', cities: ['Orlando', 'Miami', 'Atlanta', 'Houston', 'Chicago', 'New York', 'Boston', 'Los Angeles', 'San Diego', 'Santo Domingo', 'Guatemala City', 'San José', 'Bogotá', 'Lima', 'Santiago', 'Buenos Aires', 'São Paulo', 'Monterrey', 'Guadalajara', 'Mexico City'], rehearse: 24, cap: 55000, price: 180, venue: 'stadium' },
  ],
  events: [
    { id: 'bbgrammy21', date: '2021-03-14', set: 'awards', title: 'Grammys · Best Latin Pop or Urban Album', award: { name: 'Best Latin Pop or Urban Album', base: .65 }, lines: ['YHLQMDLG is nominated.'], fact: 'YHLQMDLG won Best Latin Pop or Urban Album at the 2021 Grammys.' },
    { id: 'bbwwe', date: '2021-04-10', set: 'arena', title: 'WrestleMania', lines: ['You trained for months. Tonight you wrestle a real tag-team match.'],
      choices: [{ t: 'Do the moves yourself', fx: { score: 40, fans: 4, energy: -30 } }, { t: 'Let your partner do the heavy work', fx: { score: 15, fans: 2 } }], fact: 'He wrestled at WrestleMania 37 in April 2021 and was widely praised for his performance.' },
    { id: 'bbbullet', date: '2021-06-07', set: 'film', title: 'An action movie', who: ['director'], movie: { title: 'Bullet Train', role: 'The Wolf', shoot: '2021-07-12', days: 5, release: '2022-08-05', pay: 1e6 },
      lines: ['A Hollywood action comedy wants you as an assassin.'], choices: [{ t: 'Take it', fx: { movie: true, score: 15 } }, { t: 'Pass', fx: {} }], fact: 'He played The Wolf in Bullet Train (2022).' },
    { id: 'bbmost', date: '2022-11-30', set: 'home', title: 'Most streamed, again', lines: ['The year-end numbers are in.'], choices: [{ t: 'Thank the fans', fx: { score: 30, fans: 2 } }], fact: 'He was the most-streamed artist in the world on Spotify in 2020, 2021 and 2022.' },
  ],
};

const P5 = {
  n: 5, id: 'nadie', title: 'Nadie Sabe', years: '2023–2024', start: '2023-01-09', end: '2024-06-24',
  intro: ['Opening the Grammys, headlining Coachella, a match in your home island.', 'And an album about what fame costs.'],
  projects: [{ id: 'nslqvapm', type: 'album', title: 'Nadie Sabe Lo Que Va a Pasar Mañana', songs: 22, release: '2023-10-13', due: '2023-09-15', real: 0, fast: 1.3 }],
  singles: [{ project: 'nslqvapm', label: 'Lead single', release: '2023-09-28', due: '2023-09-14' }],
  goals: [{ id: 'bbreh5', act: 'rehearse', n: 12, by: '2023-04-10', label: 'Rehearse the Coachella set' }],
  tours: [{ id: 'mostwanted', name: 'Most Wanted Tour', kind: 'headline', open: '2024-02-21', end: '2024-05-26', cities: ['Salt Lake City', 'Denver', 'Phoenix', 'Las Vegas', 'Los Angeles', 'San Francisco', 'Sacramento', 'Seattle', 'Portland', 'Dallas', 'Houston', 'San Antonio', 'Chicago', 'Toronto', 'Montreal', 'Boston', 'New York', 'Philadelphia', 'Washington', 'Atlanta', 'Orlando', 'Miami'], rehearse: 18, cap: 18000, price: 200, venue: 'arena' }],
  events: [
    { id: 'bbgrammy23', date: '2023-02-05', set: 'awards', title: 'Grammys · Best Música Urbana Album', award: { name: 'Best Música Urbana Album', base: .7, album: 'uvst' }, lines: ['You open the whole ceremony. Your album is also up for Album of the Year.'],
      fact: 'He opened the 2023 Grammys. Un Verano Sin Ti won Best Música Urbana Album and was the first all-Spanish album nominated for Album of the Year.' },
    { id: 'bbcoach23', date: '2023-04-14', set: 'festnight', title: 'Headlining Coachella', lines: ['The first Latin solo artist to headline Coachella.'], choices: [{ t: 'Play the whole night in Spanish', fx: { score: 55, fans: 6 } }, { t: 'Bring out surprise guests', fx: { score: 45, fans: 6, hype: 8 } }],
      fact: 'He headlined Coachella on April 14, 2023, the first Latin artist to headline as a solo act.' },
    { id: 'bbbacklash', date: '2023-05-06', set: 'arena', title: 'A match at home', lines: ['A wrestling event in San Juan. You headline a street fight in front of your island.'], choices: [{ t: 'Fight it', fx: { score: 40, fans: 3, energy: -30 } }],
      fact: 'He wrestled a San Juan Street Fight at WWE Backlash in Puerto Rico on May 6, 2023.' },
  ],
};

const P6 = {
  n: 6, id: 'dtmf', title: 'DeBÍ TiRAR MáS FOToS', years: '2024–2026', start: '2024-07-01', end: '2026-02-16',
  intro: ['An album about home, its music and what it is losing.', 'You ask the world to come to Puerto Rico. Then the biggest stage in America calls.'],
  projects: [{ id: 'dtmf', type: 'album', title: 'DeBÍ TiRAR MáS FOToS', songs: 17, release: '2025-01-05', due: '2024-12-13', real: 0 }],
  singles: [],
  goals: [{ id: 'bbreh6', act: 'rehearse', n: 14, by: '2025-07-08', label: 'Rehearse the residency' }],
  tours: [
    { id: 'residency', name: 'No Me Quiero Ir de Aquí (San Juan residency)', kind: 'headline', open: '2025-07-11', end: '2025-09-20', every: 2, cities: Array(31).fill('San Juan'), rehearse: 14, cap: 18000, price: 160, venue: 'arena' },
    { id: 'dtmftour', name: 'DeBÍ TiRAR MáS FOToS World Tour', kind: 'headline', open: '2025-11-21', end: '2026-01-31', cities: ['Santo Domingo', 'San José', 'Mexico City', 'Bogotá', 'Lima', 'Santiago', 'Buenos Aires', 'São Paulo'], rehearse: 18, cap: 60000, price: 190, venue: 'stadium' },
  ],
  events: [
    { id: 'bbdtmf', date: '2025-01-03', set: 'home', title: 'A short film and an album', lines: ['The album comes out with a short film about an old man and his memories of the island.'],
      choices: [{ t: 'Release both together', fx: { score: 40, hype: 15 } }], fact: 'DeBÍ TiRAR MáS FOToS came out on January 5, 2025, with a short film.' },
    { id: 'bbresidency', date: '2025-01-13', set: 'office', title: 'Come to us', who: ['exec'], lines: ['Instead of a US tour, you could play months of shows at home and make the world come to Puerto Rico.'],
      choices: [{ t: 'Do the residency at home', fx: { score: 50, fans: 3 } }, { t: 'A normal US arena tour', fx: { score: 10, money: 1e7 } }], fact: 'He played a 30-show residency in San Juan from July to September 2025, with the first shows reserved for Puerto Rico residents.' },
    { id: 'bbsbcall', date: '2025-09-28', set: 'home', title: 'The call', lines: ['The league announces it: you are headlining the Super Bowl halftime show.'], choices: [{ t: 'Celebrate with the island', fx: { score: 40, hype: 20 } }],
      fact: 'On September 28, 2025 he was announced as the headliner of the Super Bowl LX halftime show.' },
    { id: 'bbgrammy26', date: '2026-02-01', set: 'awards', title: 'Grammys · Album of the Year', award: { name: 'Album of the Year', base: .4, album: 'dtmf' }, lines: ['Your second all-Spanish album nominated for the biggest award.'], fact: 'DeBÍ TiRAR MáS FOToS was nominated for Album of the Year at the 2026 Grammys.' },
    { id: 'bbsb26', date: '2026-02-08', set: 'stadium', title: 'Super Bowl LX halftime', lines: ['Your show. In Spanish. How do you stage it?'],
      choices: [{ t: 'Bring Puerto Rico to the field: a casita, the music of the island', fx: { score: 60, fans: 8 } }, { t: 'A non-stop hit parade', fx: { score: 45, fans: 6 } }], fact: 'He headlined the Super Bowl LX halftime show on February 8, 2026.' },
  ],
};

export const BADBUNNY = {
  id: 'badbunny', name: 'Bad Bunny', short: 'Bad Bunny', tagline: 'From SoundCloud to the Super Bowl, in Spanish', years: '2016–2026', home: 'Vega Baja',
  chapters: [P1, P2, P3, P4, P5, P6],
  genre: () => 'latin',
  label: S => S.date >= '2018-06-01' ? 'Rimas Entertainment' : S.flags.signed ? 'Hear This Music' : 'Independent',
  money: [0, 800, 2e6, 1e7, 4e7, 1e8, 1.8e8],
  curve: [['2016-01-01', 500], ['2016-11-07', 1e5], ['2017-06-30', 2e6], ['2018-07-01', 1.2e7], ['2018-12-24', 2e7], ['2019-06-28', 3e7], ['2020-02-29', 4.5e7],
    ['2020-11-27', 6e7], ['2022-05-06', 9e7], ['2022-12-10', 1.05e8], ['2023-10-13', 1.15e8], ['2025-01-05', 1.3e8], ['2026-02-08', 1.5e8], ['2026-03-01', 1.51e8]],
  looks: {
    1: { body: 'm', hair: 'buzz', hairCol: '#1a1410', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'tee', topCol: '#4ab6ff', topFin: 'matte', bottom: 'baggy', botCol: '#2a2a2a', shoes: 'sneakers', shoeCol: '#f0f0f0', glasses: true },
    2: { body: 'm', hair: 'short', hairCol: '#e84a5f', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'jacket', topCol: '#f2c14a', topFin: 'gloss', bottom: 'baggy', botCol: '#1a1a1a', shoes: 'sneakers', shoeCol: '#f2c14a', glasses: true },
    3: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'hoodie', topCol: '#7a5aff', bottom: 'baggy', botCol: '#7a5aff', shoes: 'sneakers', shoeCol: '#fff' },
    4: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'tank', topCol: '#ff7aa2', topFin: 'matte', bottom: 'shorts', botCol: '#4ab6ff', shoes: 'sneakers', shoeCol: '#fff', glasses: true },
    5: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'suit', topCol: '#6a4a2a', topFin: 'leather', bottom: 'slacks', botCol: '#6a4a2a', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'cowboy', hatCol: '#e8d8b0' },
    6: { body: 'm', hair: 'short', hairCol: '#1a1410', skin: '#d29a72', eyes: '#3a2010', lips: '#a0604a', top: 'blouse', topCol: '#f4efe2', topFin: 'matte', bottom: 'slacks', botCol: '#f4efe2', shoes: 'boots', shoeCol: '#3a2a1a', hat: 'fedora', hatCol: '#e8d8b0' },
  },
  producers: [
    { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1, from: 1 },
    { id: 'luian', name: 'DJ Luian & Mambo Kingz', cost: 15000, q: 10, speed: 1.25, from: 1, to: 2 },
    { id: 'tainy', name: 'Tainy', cost: 60000, q: 15, speed: 1.3, from: 1 },
    { id: 'mag', name: 'MAG', cost: 70000, q: 14, speed: 1.25, from: 3 },
  ],
  cowriters: [
    { id: 'solo', name: 'Write alone', q: 0, speed: 1, from: 1 },
    { id: 'session', name: 'Studio crew', q: 5, speed: 1.25, from: 1 },
  ],
};
