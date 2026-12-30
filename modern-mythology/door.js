{
  const f = document.querySelector('form.door');
  if (f) {
    const inp = f.querySelector('input'), out = f.querySelector('output');
    const want = f.dataset.h;
    const noise = ['static.', 'the line hums, then nothing.', 'wrong door. the wheel keeps turning.', 'NexCorp™ thanks you for your patience.'];
    let n = 0;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const w = inp.value.trim().toLowerCase().replace(/[^a-z]/g, '');
      if (!w) { out.textContent = 'say something.'; return; }
      let h = '';
      try {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(w));
        h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
      } catch (_) { out.textContent = 'this door needs a newer browser.'; return; }
      if (h === want) { out.textContent = 'click.'; dispatchEvent(new CustomEvent('mm-door', { detail: true })); setTimeout(() => { location.href = w + '.html'; }, 650); }
      else { out.textContent = noise[n++ % noise.length]; dispatchEvent(new CustomEvent('mm-door', { detail: false })); }
    });
  }
}
{
  const all = ['signal','shelf','hum','wheel','egretta','reader','nexcorp','feather','tower','demon','smolvud','arcadeum','pod','jaunt','club','scraps','driftwood','bbs','web','feed','puesto','parade'];
  const me = (location.pathname.split('/').pop() || '').replace('.html', '');
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('mm-seen') || '[]'); } catch (_) {}
  if (all.includes(me) && !seen.includes(me)) { seen.push(me); try { localStorage.setItem('mm-seen', JSON.stringify(seen)); } catch (_) {} }
  const el = document.querySelector('.found');
  document.querySelectorAll('[data-node]').forEach(e => e.classList.toggle('lit', seen.includes(e.dataset.node)));
  if (el && seen.length) el.textContent = 'threads pulled · ' + seen.filter(s => all.includes(s)).length + ' / ' + all.length;
}
{
  // Video vault: each reel opens once enough threads are pulled.
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('mm-seen') || '[]'); } catch (_) {}
  let opened = [];
  try { opened = JSON.parse(localStorage.getItem('mm-opened') || '[]'); } catch (_) {}
  document.querySelectorAll('.reel[data-need]').forEach(r => {
    const need = +r.dataset.need, id = r.dataset.id, p = r.querySelector('p');
    if (seen.length < need) { p.innerHTML = '<b>' + r.dataset.title + '</b>locked · pull ' + (need - seen.length) + ' more thread' + (need - seen.length === 1 ? '' : 's'); return; }
    r.classList.add('open');
    if (!opened.includes(id)) { opened.push(id); try { localStorage.setItem('mm-opened', JSON.stringify(opened)); } catch (_) {} setTimeout(() => dispatchEvent(new Event('mm-unlock')), 400); }
    p.innerHTML = '<b>' + r.dataset.title + '</b>' + (r.dataset.tease || 'transmission pending');
    if (r.dataset.src) {
      const v = document.createElement('video');
      v.controls = true; v.preload = 'none'; v.playsInline = true; v.src = r.dataset.src;
      if (r.dataset.poster) v.poster = r.dataset.poster;
      v.addEventListener('error', () => v.remove());
      r.appendChild(v);
    }
  });
}
{
  // The 87.9 board can be reached from every page.
  if (!/bbs\.html$/.test(location.pathname)) {
    const a = document.createElement('a');
    a.href = 'bbs.html'; a.textContent = '☎ dial 87.9'; a.setAttribute('aria-label', 'Dial in to the 87.9 bulletin board');
    a.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:60;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.08em;color:#7dffa0;background:#000;border:1px solid #1c3a24;padding:0 12px;min-height:36px;display:flex;align-items:center;text-decoration:none';
    document.body.appendChild(a);
  }
}
