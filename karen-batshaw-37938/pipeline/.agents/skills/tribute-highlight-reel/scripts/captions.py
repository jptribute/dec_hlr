"""Prepare word timings: python3 captions.py --work DIR (after download.py).

RVE's checked captions win. Older manifests did not distinguish missing captions
from a completed empty result. Only missing or unusable timings go to Deepgram.
"""

import fcntl
import os
import sys

from hlr_common import REPO, caption_manifest, captions_ready, save, work_dir


# Load the same provider file as RVE, without initializing Django or Celery.
sys.path.insert(0, str(REPO / 'tribute'))


def prepare(work):
    # Re-read the cache under the lock: overlapping revisions must not bill twice.
    manifest, cache = caption_manifest(work)
    for video in manifest['videos']:
        if captions_ready(video):
            continue

        # Cached-only runs do not need provider dependencies.
        from deepgram_captions import (
            DEFAULT_MODEL, TranscriptionError, TranscriptionUnavailable, transcribe_to_captions,
        )

        urls = [video.get(field) for field in ('video_url_medium_res', 'video_url', 'video_url_low_res')]
        try:
            captions, _ = transcribe_to_captions(
                urls, api_key=os.environ.get('DEEPGRAM_API_KEY'),
                model=os.environ.get('DEEPGRAM_MODEL', DEFAULT_MODEL),
            )
        except (TranscriptionError, TranscriptionUnavailable) as exc:
            raise SystemExit(f"{video['key']}: {exc} Retry captions.py after correcting the problem.") from exc

        cache[str(video['id'])] = {'video_url': video['video_url'], 'captions': captions}
        path = work / 'hlr-captions.json'
        temporary = path.with_suffix('.tmp')
        save(temporary, cache)
        temporary.replace(path)
        print(f"{video['key']}: {'transcribed' if captions else 'no words found; review the video'}")


if __name__ == '__main__':
    work = work_dir()
    with (work / '.hlr-captions.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        prepare(work)
