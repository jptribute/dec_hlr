// Render one settled still per title direction for the design spread.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const work = process.argv[2];
const out = path.join(work, 'qc/spread'); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve(work, 'src/photos')});
const V = {
  park: {fonts: {display: 'Oswald', body: 'Oswald'}},
  groovy: {fonts: {display: 'Shrikhand', body: 'Poppins'}},
  campfire: {fonts: {display: 'Oswald', body: 'Caveat'}},
  trail: {fonts: {display: 'Poppins', body: 'Poppins'}},
};
for (const [variant, design] of Object.entries(V)) {
  const props = {variant, kicker: 'Congratulations, Quitter', name_lines: ['Bert', 'Stewart'], subline: 'Let the next adventure begin', photo: 'bert_round.png', design, durationInFrames: 150};
  const composition = await selectComposition({serveUrl, id: 'BertTitle', inputProps: props});
  await renderStill({composition, serveUrl, inputProps: props, frame: 120, output: path.join(out, `${variant}.png`)});
  console.log('still', variant);
}
