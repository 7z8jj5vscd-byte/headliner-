// The game's version. Bump VERSION, add a line to NOTES and update version.json together;
// tests/version.mjs checks that they match. The running game compares itself with version.json
// on the server to tell players when a newer version is out.
export const VERSION = '1.13.0';
export const NOTES = [
  ['1.13.0', 'Dec 4, 2026', ['Charts: a new Charts screen with the Billboard Hot 100, Billboard 200, genre charts, radio airplay, Spotify, Apple Music and iTunes, each opening in the year it really started', 'Rival artists release songs and albums every week and compete with you on every chart. Big rival albums are announced ahead, and you get a warning if one lands on your release week', 'Chart day: a countdown of the top 10 when you hit No. 1 or debut big (can be turned off in Settings)', 'Award shows: Grammys, VMAs, AMAs, CMAs, ACMs, BBMAs, BET Awards, Latin Grammys and iHeartRadio, with nominations from your releases, charts, videos and tours', 'Award nights: pick a red carpet look, perform live, and find out who wins each category', 'Streaming services have their real names for each era: iTunes, Spotify, Pandora, Apple Music, Tidal, Amazon Music and YouTube']],
  ['1.12.0', 'Dec 4, 2026', ['Holiday songs: mark any song as a holiday song (🎄) and it comes back every November and December, however old it is', 'Genres change with each era: pick from 20 genres that rise and fall over the decades. In Legends, the real album\'s genre is marked', 'Forecasts before release: first-week sales range, revenue, costs, profit and new fans, on every project in the Studio', 'Fan projections: see where your fanbase is heading in 3, 6 and 12 months (Career → Fans)', 'Rollout meetings: plan each album\'s singles, campaign and video with your team in the office or in a group chat, and see how your plan ranks against every option. Find the best one for a bonus']],
  ['1.11.0', 'Dec 4, 2026', ['Play every show yourself: see the venue and the crowd, tap along to each song, and watch the crowd meter rise', 'Costume changes styled after what the Legends wore on their real tours, with color variants. Pick tonight\'s variant for every act before the show', 'Two surprise songs each night. Fans go wild for songs you haven\'t played on the tour yet', 'Clubs, theaters, arenas and stadiums each have their own stage, with a sign naming the city. Turn show nights off in Live if you\'d rather simulate them']],
  ['1.10.0', 'Dec 4, 2026', ['Era outfits: every album starts a new era with its own look, styled for its decade. Find them all in You → Look → Era wardrobe', 'Tours are planned step by step in Live: book a venue in each city, design the stage (theme, catwalk, pyro, lifts and more), pick choreography, crew and costume changes, build the setlist in order, book rehearsal days and choose an opening act', 'Show nights include costume changes into your era looks, and pyro if you bought it']],
  ['1.9.0', 'Dec 4, 2026', ['Release events: pre-orders, a promo push the week before, release day, a music video premiere and a first-week report', 'Copies sold, streams on each service and video views for every song, with Gold, Platinum and Diamond certifications and stream milestones', 'Studio → Catalog shows your career numbers; tap a song for its stats on every platform']],
  ['1.8.0', 'Dec 4, 2026', ['Each album has a tracklist in Studio: choose which song you write next', 'Name any song before you write it, and type whatever title you like']],
  ['1.7.0', 'Dec 4, 2026', ['Fans now swing every week: viral moments that grow bigger each week, big and small gains, and big and small losses', 'Opportunities between deadlines: features, pop-up shows, interviews, livestreams, rival call-outs, leaked demos and more (Week → Opportunities)', 'The fan counter shows this week\'s change, and Career → Fans charts your last six months']],
  ['1.6.1', 'Dec 3, 2026', ['Phones always load the newest game files instead of a saved old copy', 'Tidier layout when you hold your phone sideways']],
  ['1.6.0', 'Dec 3, 2026', ['Version number on the title screen and in Settings', 'A note when a new version is out, and a "What\'s new" list after you update']],
  ['1.5.0', 'Dec 3, 2026', ['Cleaner phone layout: a compact menu that no longer overlaps', 'In-game pop-ups for retiring, restarting, replacing saves and renaming songs']],
  ['1.4.0', 'Dec 3, 2026', ['New app icon and logo with all 11 Legends', 'TV studios that match the decade: 70s wood panels, 80s neon', 'A cow costume for the viral-video scene']],
  ['1.3.0', 'Dec 3, 2026', ['Cinematic event scenes: spotlights, crowds, confetti and signature moves', 'Era looks: film grain and color for older decades']],
  ['1.2.0', 'Dec 3, 2026', ['Seven new Legends: Kendrick Lamar, Adele, Michael Jackson, Dolly Parton, Ariana Grande, Doja Cat and Drake']],
  ['1.1.0', 'Dec 3, 2026', ['The Weeknd, Beyoncé and Bad Bunny', 'Encore mode, achievements, legacy and the Hall of Legends']],
  ['1.0.0', 'Dec 3, 2026', ['Legends launches with Taylor Swift, plus Rise mode']],
];
// -1, 0 or 1, comparing "1.10.0"-style versions number by number.
export function cmpVer(a, b) {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
