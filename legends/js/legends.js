// Registry of playable Legends. Each entry holds the artist's chapters, era looks,
// fan curve, label and collaborators, so the engine can run any of them.
import { CH1, CH2, CH3, CH4 } from './chapters.js';
import { CH5, CH6, CH7, CH8, CH9 } from './chapters2.js';
import { FAN_CURVE, ERA_LOOKS, PRODUCERS, COWRITERS } from './data.js';
import { WEEKND } from './lg_weeknd.js';
import { BEYONCE } from './lg_beyonce.js';
import { BADBUNNY } from './lg_badbunny.js';
import { KENDRICK } from './lg_kendrick.js';
import { ADELE } from './lg_adele.js';
import { MJ } from './lg_mj.js';
import { DOLLY } from './lg_dolly.js';
import { ARIANA } from './lg_ariana.js';
import { DOJA } from './lg_doja.js';
import { DRAKE } from './lg_drake.js';

export const TAYLOR = {
  id: 'taylor', name: 'Taylor Swift', short: 'Taylor', tagline: 'From a Nashville writers\' round to The Eras Tour', years: '2006–2025', home: 'Nashville',
  chapters: [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9],
  genre: n => n >= 5 ? 'pop' : 'country',
  label: S => S.ch >= 6 && S.date >= '2018-11-19' ? 'Republic Records' : 'Big Machine Records',
  money: [0, 8e3, 2e6, 8e6, 2e7, 5e7, 8e7, 1.2e8, 2e8, 6e8],
  curve: FAN_CURVE, looks: ERA_LOOKS, producers: PRODUCERS, cowriters: COWRITERS,
};
export const LEGENDS = { taylor: TAYLOR, weeknd: WEEKND, beyonce: BEYONCE, badbunny: BADBUNNY, kendrick: KENDRICK, adele: ADELE, mj: MJ, dolly: DOLLY, ariana: ARIANA, doja: DOJA, drake: DRAKE };
export const LEGEND_ORDER = ['taylor', 'weeknd', 'beyonce', 'badbunny', 'kendrick', 'adele', 'mj', 'dolly', 'ariana', 'doja', 'drake'];
