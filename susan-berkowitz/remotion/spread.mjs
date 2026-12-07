// Render one settled still per title variant for the design spread.
//   node spread.mjs <work-dir> [frame]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [work, frameArg] = process.argv.slice(2);
const frame = Number(frameArg || 105);
const out = path.join(work, 'qc/spread');
fs.mkdirSync(out, {recursive: true});
const gold = {bg: '#0b0906', bgDeep: '#000000', text: '#f3d27a', accent: '#d4af37', highlight: '#f3d27a', muted: '#f2e6c8'};
const V = {
  marquee: {design: {mode: 'dark', palette: gold, fonts: {display: 'Playfair Display', body: 'Montserrat'}},
    kicker: 'Celebrating the 80th birthday of', name_lines: ['Susan', 'Berkowitz'], subline: "You're the star of the show"},
  velvet: {design: {mode: 'dark', palette: {...gold, bg: '#13235c', bgDeep: '#070d26'}, fonts: {display: 'Playfair Display', body: 'Montserrat'}},
    kicker: 'Happy 80th birthday', name_lines: ['Susan'], subline: "You're the star of the show"},
  deco: {design: {mode: 'dark', palette: gold, fonts: {display: 'Cormorant Garamond', body: 'Montserrat'}},
    kicker: 'An 80th birthday celebration', name_lines: ['Susan Berkowitz'], subline: 'With love from all of us'},
  champagne: {design: {mode: 'light', palette: {bg: '#f6eedc', bgDeep: '#eadcbd', text: '#1b2a4a', accent: '#c9a24a', highlight: '#a8812f', muted: '#5a6478'}, fonts: {display: 'Playfair Display', body: 'Montserrat'}},
    kicker: 'Happy 80th birthday', name_lines: ['Susan', 'Berkowitz'], subline: "You're the star of the show"},
};
const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.ts'), publicDir: path.resolve(work, 'src/photos')});
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(V);
for (const variant of only) {
  const props = {variant, photo: 'p134.jpg', durationInFrames: 125, ...V[variant]};
  const composition = await selectComposition({serveUrl, id: 'StageTitle', inputProps: props, browserExecutable: process.env.REMOTION_BROWSER || null});
  await renderStill({composition, serveUrl, inputProps: props, frame, output: path.join(out, `${variant}.png`), browserExecutable: process.env.REMOTION_BROWSER || null});
  console.log('still', variant);
}
