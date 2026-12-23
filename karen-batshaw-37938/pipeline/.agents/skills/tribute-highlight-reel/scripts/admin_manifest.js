// Collect one Tribute's HLR source data from Django admin and save it as a JSON download.
//
// Run with Claude in Chrome's javascript_tool on the Tribute's admin change page
// (…/<admin>/tribute/tribute/<id>/change/), signed in as staff. READ ONLY: it only sends GET
// requests to admin pages and never submits a form. It saves hlr_<id>_manifest.json to the
// browser's Downloads folder and returns a one-line summary (the tool truncates long results,
// so the data travels as the file, not as the return value). See references/admin-data.md.
(async () => {
  const m = location.pathname.match(/^(.*?\/)tribute\/tribute\/(\d+)\/change\/?$/);
  if (!m) return 'Open the Tribute admin change page first (…/tribute/tribute/<id>/change/).';
  const [, base, tributeId] = m;
  const page = async (path) => new DOMParser().parseFromString(await (await fetch(base + path, {credentials: 'same-origin'})).text(), 'text/html');
  const field = (doc, name) => doc.querySelector(`[name="${name}"]`);
  const value = (doc, name) => field(doc, name)?.value ?? '';
  const checked = (doc, name) => Boolean(field(doc, name)?.checked);
  const json = (text, fallback) => { try { return JSON.parse(text || ''); } catch { return fallback; } };
  const rows = (doc) => [...doc.querySelectorAll('#result_list tbody tr')];

  const t = document;
  const manifest = {
    tribute_id: Number(tributeId),
    admin_url: location.href.split('?')[0],
    occasion: value(t, 'occasion'),
    recipients_name: value(t, 'recipients_name'),
    tribute_type: field(t, 'tribute_type')?.selectedOptions?.[0]?.text || '',
    mode: field(t, 'mode')?.selectedOptions?.[0]?.text || '',
    slug: value(t, 'slug'),
    welcome_message: value(t, 'welcome_message'),
    welcome_video_url: value(t, 'welcome_video_url'),
    theme: json(value(t, 'theme'), {}),
    metadata: json(value(t, 'metadata'), {}),
    highlight_reel_video_url: value(t, 'highlight_reel_video_url'),
    // The rendered full Tribute (read-only admin field): the source for "reuse the title slide".
    final_video_url: (t.querySelector('.field-rendered_video_url .readonly')?.innerText || '').trim(),
    creator: field(t, 'creator')?.selectedOptions?.[0]?.text || value(t, 'creator'),
    collected_at: new Date().toISOString(),
  };

  // Submitted videos, with word-level captions from each Video record.
  const list = await page(`tribute/video/?tribute__id__exact=${tributeId}&all=`);
  manifest.videos = [];
  for (const tr of rows(list)) {
    const href = tr.querySelector('a[href*="/tribute/video/"]')?.getAttribute('href') || '';
    const id = href.match(/video\/(\d+)/)?.[1];
    if (!id) continue;
    const d = await page(`tribute/video/${id}/change/`);
    const meta = json(value(d, 'metadata'), {});
    manifest.videos.push({
      id, name: value(d, 'name'), accepted: checked(d, 'accepted'), active: checked(d, 'active'),
      flagged: checked(d, 'flagged'), is_intro: checked(d, 'is_intro'),
      video_url: value(d, 'video_url'), duration: value(d, 'duration'), description: value(d, 'description'),
      video_url_medium_res: value(d, 'video_url_medium_res'),
      video_url_low_res: value(d, 'video_url_low_res'),
      captions_checked: Array.isArray(meta.rve_captions?.captions),
      captions: meta.rve_captions?.captions || [],
    });
  }

  // Uploaded photos: the URL is the cell that holds one.
  const photos = await page(`tribute/uploadedpicture/?tribute__id__exact=${tributeId}&all=`);
  manifest.photos = rows(photos).map((tr) => {
    const cells = [...tr.querySelectorAll('td,th')].map((c) => c.innerText.trim());
    return {submitter: cells[2] || '', url: cells.find((c) => /^https?:\/\//.test(c)) || ''};
  });

  // Editor schema: written messages (text overlays), photos, music, title slide.
  const schemaList = await page(`tribute/tributevideoeditorschema/?tribute__id__exact=${tributeId}`);
  const schemaHref = schemaList.querySelector('#result_list tbody tr a')?.getAttribute('href');
  if (schemaHref) {
    const s = new DOMParser().parseFromString(await (await fetch(schemaHref, {credentials: 'same-origin'})).text(), 'text/html');
    manifest.schema = json(value(s, 'rve_schema'), null);
    manifest.legacy_schema = json(value(s, 'schema'), null);
  }

  // The HLR job, when there is one: status, needed-by date and the team's notes.
  try {
    const jobs = await page(`tribute/highlightreeljob/?tribute__id__exact=${tributeId}`);
    const jobHref = jobs.querySelector('#result_list tbody tr a')?.getAttribute('href');
    if (jobHref) {
      const j = new DOMParser().parseFromString(await (await fetch(jobHref, {credentials: 'same-origin'})).text(), 'text/html');
      manifest.hlr_job = {
        status: field(j, 'status')?.selectedOptions?.[0]?.text || '', needed_by: value(j, 'needed_by'),
        project_notes: value(j, 'project_notes'), internal_notes: value(j, 'internal_notes'),
        review_url: value(j, 'review_url'), final_video_url: value(j, 'final_video_url'),
      };
    }
  } catch { /* no job admin access: fine */ }

  const blob = new Blob([JSON.stringify(manifest)], {type: 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hlr_${tributeId}_manifest.json`;
  document.body.appendChild(a); a.click(); a.remove();
  const withCaptions = manifest.videos.filter((v) => v.captions.length).length;
  return `saved hlr_${tributeId}_manifest.json: ${manifest.videos.length} videos (${withCaptions} with captions), ` +
    `${manifest.photos.length} photos, schema ${manifest.schema ? 'yes' : 'no'}, job ${manifest.hlr_job ? manifest.hlr_job.status : 'none'}`;
})()
