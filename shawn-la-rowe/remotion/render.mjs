// Render the reel's designed graphics from timeline.json with Remotion.
//
//   node render.mjs <work-dir>            render every slide and name label
//   ONLY=title,s1 node render.mjs <work>  render just those (slide ids, label_<video key>)
//   FRAMES=20,60,-12 node render.mjs <work> stills   PNG stills for a design check
//
// Reads <work>/timeline.json, serves <work>/src/photos as the public dir (slides name their
// photos by filename), writes <work>/gfx/<id>.mp4 for slides and <work>/gfx/label_<key>.mov
// (ProRes 4444 with alpha) for name labels, and gfx/subs_<clip id>.mov for subtitled clips. A slide whose props carry `src` (a Canva export
// or a title cut from the full Tribute) is not rendered here; segments.py uses that file.
//
// REMOTION_BROWSER: path to a Chrome/Chromium binary (otherwise Remotion downloads one).
// REMOTION_CONCURRENCY: frames rendered in parallel (default 2).
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [work, mode] = process.argv.slice(2);
if (!work) throw new Error('usage: node render.mjs <work-dir> [stills]');
const tl = JSON.parse(fs.readFileSync(path.join(work, 'timeline.json'), 'utf8'));
const out = path.join(work, mode === 'stills' ? 'qc/stills' : 'gfx');
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.REMOTION_BROWSER || null;
const concurrency = Number(process.env.REMOTION_CONCURRENCY || 2);

const COMPOSITION_FOR_KIND = {title: 'Title', section: 'SectionCard', message: 'MessageSlide', end: 'EndCard', note: 'NoteSlide', memorial_end: 'MemorialEnd', montage: 'Montage'};
const jobs = [];
for (const it of tl.items) {
  if (it.type !== 'slide' || it.props?.src) continue;
  const id = COMPOSITION_FOR_KIND[it.props?.kind];
  if (!id) throw new Error(`slide ${it.id}: unknown kind ${it.props?.kind}`);
  jobs.push({key: it.id, id, props: {...it.props, design: tl.design, durationInFrames: Math.round(it.duration * tl.fps)}, alpha: false});
}
const seen = new Set();
for (const it of tl.items) {
  if (it.type === 'clip' && it.showNameLabel && !seen.has(it.video)) {
    seen.add(it.video);
    const n = Math.max(1, Math.min(Math.round(4.0 * tl.fps), Math.round(it.duration * tl.fps) - 4));
    jobs.push({key: `label_${it.video}`, id: 'NameLabel', props: {name: it.label, design: tl.design, durationInFrames: n}, alpha: true});
  }
}

// Burned-in subtitles: one alpha overlay per clip that carries cues (subs_<clip id>).
for (const it of tl.items) {
  if (it.type === 'clip' && it.subtitles?.length) {
    jobs.push({key: `subs_${it.id}`, id: 'Subtitles', props: {cues: it.subtitles, design: tl.design, durationInFrames: Math.round(it.duration * tl.fps)}, alpha: true});
  }
}

const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.ts'), publicDir: path.resolve(work, 'src/photos')});
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const j of jobs) {
  if (only && !only.includes(j.key)) continue;
  const composition = await selectComposition({serveUrl, id: j.id, inputProps: j.props, browserExecutable});
  if (mode === 'stills') {
    for (const fr of (process.env.FRAMES || '20,-12').split(',').filter(Boolean).map(Number)) {
      const frame = Math.min(fr < 0 ? composition.durationInFrames + fr : fr, composition.durationInFrames - 1);
      await renderStill({composition, serveUrl, inputProps: j.props, frame, output: path.join(out, `${j.key}_${frame}.png`), browserExecutable});
    }
    continue;
  }
  const t0 = Date.now();
  await renderMedia({
    composition, serveUrl, inputProps: j.props, browserExecutable, concurrency,
    ...(j.alpha
      ? {codec: 'prores', proResProfile: '4444', imageFormat: 'png', pixelFormat: 'yuva444p10le'}
      : {codec: 'h264', crf: 14, pixelFormat: 'yuv420p', muted: true}),
    outputLocation: path.join(out, `${j.key}.${j.alpha ? 'mov' : 'mp4'}`),
  });
  console.log('rendered', j.key, composition.durationInFrames, `${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
