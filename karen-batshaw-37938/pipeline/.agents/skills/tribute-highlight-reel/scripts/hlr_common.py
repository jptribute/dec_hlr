"""Shared paths for the highlight reel scripts.

Every script works inside one working folder per reel (HLR_WORK, or --work DIR):

    manifest.json   admin data saved from Chrome (see references/admin-data.md)
    src/            videos/vNN.mp4, photos/, music/   (download.py)
    probe.json      per-source size, fps, loudness, bars (probe.py)
    project.json    the editorial decisions: edit list, names, slides, music, design
    timeline.json   source of truth built from project.json (timeline.py)
    gfx/            Remotion renders: slides and name labels (remotion/render.mjs)
    work/           per-segment intermediates and mix data (segments.py, mix.py)
    out/            reel.mp4, cutlist.md, qc/ (mix.py, cutlist.py, qc.py, contact.py)
"""
import json
import os
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
REPO = SKILL.parents[2]
STINGS = REPO / 'tribute' / 'static' / 'renderer'
MUSIC_CATALOG = REPO / 'tribute' / 'rve-embed' / 'src' / 'tribute-music-catalog.ts'
FPS = 25


def work_dir() -> Path:
    if '--work' in sys.argv:
        i = sys.argv.index('--work')
        path = sys.argv[i + 1]
        del sys.argv[i:i + 2]
    else:
        path = os.environ.get('HLR_WORK')
    if not path:
        sys.exit('Set HLR_WORK or pass --work DIR (the reel\'s working folder).')
    work = Path(path).expanduser().resolve()
    work.mkdir(parents=True, exist_ok=True)
    return work


def load(path: Path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def save(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=1, ensure_ascii=False)


def tc(seconds: float) -> str:
    return f"{int(seconds // 60)}:{seconds % 60:05.2f}"


def captions_ready(video):
    """A checked empty list means no speech. Line-only captions need word timings."""
    lines = video.get('captions')
    if not lines:
        return lines == [] and video.get('captions_checked') is True
    if not isinstance(lines, list):
        return False
    for line in lines:
        words = line.get('words') if isinstance(line, dict) else None
        if not isinstance(words, list) or not words:
            return False
        for word in words:
            if not isinstance(word, dict) or not isinstance(word.get('word'), str) or not word['word'].strip():
                return False
            start, end = word.get('startMs'), word.get('endMs')
            if not isinstance(start, (int, float)) or not isinstance(end, (int, float)) or not 0 <= start <= end:
                return False
    return True


def caption_manifest(work):
    """Overlay this reel's fallback results without editing the admin export."""
    manifest = load(work / 'manifest.json')
    path = work / 'hlr-captions.json'
    cache = load(path) if path.exists() else {}
    for video in manifest['videos']:
        entry = cache.get(str(video['id']))
        if not captions_ready(video) and entry and entry['video_url'] == video['video_url']:
            video.update(captions=entry['captions'], captions_checked=True)
    return manifest, cache
