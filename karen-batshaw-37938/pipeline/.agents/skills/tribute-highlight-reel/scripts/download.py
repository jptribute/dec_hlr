"""Download a reel's media into <work>/src from manifest.json, and key the videos vNN.

    python3 download.py --work DIR [--music reuse | --music library:<id>,<id> | --music none]

Videos come from the encode CDN, photos and the cover from Tribute's photo hosts, and music
from the Tribute music library host. All are public URLs listed in the manifest, so this runs
in Claude's workspace without a signed-in browser (the allowed-websites list must include
them; see references/setup.md). Music:
  reuse           the tracks the Tribute's editor schema already uses (sound overlays and
                  customMusic)
  library:<ids>   tracks from tribute/rve-embed/src/tribute-music-catalog.ts by id
  none            skip (the person attached tracks; put them in src/music yourself)
"""
import re
import subprocess
import sys
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

from hlr_common import MUSIC_CATALOG, load, save, work_dir

WORK = work_dir()
music_mode = 'none'
if '--music' in sys.argv:
    music_mode = sys.argv[sys.argv.index('--music') + 1]
M = load(WORK / 'manifest.json')


def library_tracks():
    text = MUSIC_CATALOG.read_text()
    host = re.search(r"TRIBUTE_MUSIC_HOST = '([^']+)'", text).group(1)
    tracks = {}
    for m in re.finditer(r"\{ id: '([^']+)', title: '([^']+)'.*?file: `\$\{HOST\}/([^`]+)`(?:.*?gainDb: (-?[\d.]+))?", text):
        tracks[m.group(1)] = {'id': m.group(1), 'title': m.group(2), 'url': f'{host}/{m.group(3)}',
                              'gainDb': float(m.group(4)) if m.group(4) else 0.0}
    return tracks


jobs = []
for i, v in enumerate(M['videos']):
    v['key'] = f'v{i + 1:02d}'
    v['file'] = f"videos/{v['key']}.mp4"
    jobs.append((v['video_url'], WORK / 'src' / v['file']))

photos = []
for p in M.get('photos', []):
    if p.get('url', '').startswith('http'):
        photos.append(p['url'])
for o in (M.get('schema') or {}).get('overlays', []):
    if o.get('type') == 'image' and str(o.get('src', '')).startswith('http') and o['src'] not in photos:
        photos.append(o['src'])
M['photo_files'] = []
for j, url in enumerate(photos):
    ext = (urllib.parse.urlsplit(url).path.rsplit('.', 1)[-1] or 'jpg').lower()
    name = f'p{j + 1:02d}.{ext if ext in ("jpg", "jpeg", "png", "webp", "heic") else "img"}'
    M['photo_files'].append(name)
    jobs.append((url, WORK / 'src' / 'photos' / name))
cover = (M.get('theme') or {}).get('coverImage')
if cover:
    jobs.append((cover, WORK / 'src' / 'photos' / 'cover.png'))

music = []
if music_mode == 'reuse':
    schema = M.get('schema') or {}
    for o in schema.get('overlays', []):
        if o.get('type') == 'sound' and str(o.get('src', '')).startswith('http'):
            music.append({'title': o.get('content') or o['src'].rsplit('/', 1)[-1], 'url': o['src']})
    for c in schema.get('customMusic') or []:
        url = c.get('src') or c.get('file') or c.get('url')
        if url:
            music.append({'title': c.get('title') or url.rsplit('/', 1)[-1], 'url': url})
elif music_mode.startswith('library:'):
    lib = library_tracks()
    for track_id in music_mode.split(':', 1)[1].split(','):
        if track_id not in lib:
            sys.exit(f'Unknown library track {track_id}. Known: {", ".join(sorted(lib))}')
        music.append(lib[track_id])
M['music_files'] = []
for t in music:
    name = urllib.parse.unquote(t['url'].split('?')[0].rsplit('/', 1)[-1])
    M['music_files'].append({**t, 'file': name})
    jobs.append((t['url'], WORK / 'src' / 'music' / name))


def fetch(job):
    url, dest = job
    dest.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(['curl', '-sSfL', '-m', '600', '-o', str(dest), url], capture_output=True, text=True)
    return (url, dest.name, r.returncode, r.stderr.strip()[-200:])


with ThreadPoolExecutor(6) as ex:
    results = list(ex.map(fetch, jobs))
failed = [r for r in results if r[2]]


def normalize_photos():
    """Apply EXIF rotation, cap at 2400 px, and name each photo by its real format, so
    Remotion (and anyone browsing src/photos) sees an upright, correctly typed image."""
    from PIL import Image, ImageOps
    renamed = []
    for name in M['photo_files']:
        path = WORK / 'src' / 'photos' / name
        if not path.exists():
            renamed.append(None)
            continue
        try:
            im = Image.open(path)
        except Exception:
            # A photo-page link (for example …/photos/<id>/download/) can return an HTML
            # page instead of the image. Skip it; the uploaded-picture URLs cover the photo.
            print('SKIPPED (not an image)', name)
            path.unlink()
            renamed.append(None)
            continue
        with im:
            fmt = (im.format or 'JPEG').upper()
            im = ImageOps.exif_transpose(im)
            im.thumbnail((2400, 2400))
            ext = 'png' if fmt == 'PNG' else 'jpg'
            dest = path.with_suffix('.' + ext)
            (im if ext == 'png' else im.convert('RGB')).save(dest, **({} if ext == 'png' else {'quality': 90}))
        if dest != path:
            path.unlink()
        renamed.append(dest.name)
    M['photo_files'] = [n for n in renamed if n]


normalize_photos()
save(WORK / 'manifest.json', M)
print(f'downloaded {len(results) - len(failed)} of {len(results)} files')
for url, name, code, err in failed:
    print('FAILED', name, err)
if music_mode == 'reuse' and not music:
    print('The Tribute uses no music in its schema. Pick library tracks or ask for uploads.')
sys.exit(1 if failed else 0)
