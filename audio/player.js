{
  const dayNo = e => parseInt((e.id.match(/\d+/) || [0])[0], 10);
  const SOLO = !document.getElementById('epList'); // 목록 없는 단독 페이지: 그 회차만 재생
  let EPS = (window.EPISODES || []).slice().sort((a, b) => dayNo(b) - dayNo(a)); // 최신 DAY가 맨 위
  EPS = SOLO ? EPS.filter(e => e.id === document.body.dataset.ep) : EPS.filter(e => !e.hidden);
  const base = new URL('./', document.currentScript.src).href; // .../audio/
  const $ = id => document.getElementById(id);
  const audio = $('audio'), seek = $('seek'), cur = $('cur'), dur = $('dur');
  const playIcon = $('playIcon'), pauseIcon = $('pauseIcon');
  const speedBtns = document.querySelectorAll('.speed-btn');
  const store = {
    get(k) { try { return localStorage.getItem('hga:' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('hga:' + k, v); } catch (e) {} }
  };

  const fmt = sec => {
    if (!isFinite(sec)) return '00:00';
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  };

  let idx = EPS.findIndex(e => e.id === document.body.dataset.ep);
  if (idx < 0) idx = EPS.findIndex(e => e.id === location.hash.slice(1));
  if (idx < 0) idx = 0;
  let rate = parseFloat(store.get('rate')) || 1;
  let lastSave = 0;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderInfo() {
    const ep = EPS[idx];
    $('badge').textContent = '🎧 고마운 숙박왕 오디오 가이드 · ' + ep.label;
    $('epTitle').textContent = ep.title;
    $('subtitle').textContent = '지우 & 숙박왕의 1일 1학습 라디오' + (ep.pages ? ' · ' + ep.pages : '');
    $('notesTitle').textContent = '📌 ' + ep.notesTitle;
    $('steps').closest('.notes-card').hidden = !ep.notes.length; // 핵심 정리가 없으면 칸 숨김
    const ol = $('steps');
    ol.replaceChildren(...ep.notes.map(([b, t], i) => {
      const li = el('li');
      li.append(el('span', 'num', i + 1));
      const d = el('div');
      d.append(el('strong', '', b), ' — ' + t);
      li.append(d);
      return li;
    }));
    dur.textContent = ep.dur;
    cur.textContent = '00:00';
    seek.value = 0;
    document.title = ep.label + ' · ' + ep.title + ' | 출근길 10분, 귀로 듣는 호스텔 창업';
  }

  function renderList() {
    const ul = $('epList');
    if (!ul) return;
    ul.replaceChildren(...EPS.map((ep, i) => {
      const li = el('li');
      const b = el('button', 'ep-item' + (i === idx ? ' on' : ''));
      b.type = 'button';
      b.dataset.i = i;
      const done = store.get('done:' + ep.id) === '1';
      b.append(el('span', 'ep-label', ep.label));
      const mid = el('span', 'ep-mid');
      mid.append(el('span', 'ep-title', ep.title), el('span', 'ep-meta', ep.dur + (done ? ' · 들음 ✓' : '')));
      b.append(mid);
      b.append(el('span', 'ep-state', i === idx ? (audio.paused ? '▶' : '♪') : '▶'));
      if (i === idx) b.setAttribute('aria-current', 'true');
      li.append(b);
      return li;
    }));
    $('epCount').textContent = EPS.length + '개 회차';
  }

  function load(i, autoplay) {
    idx = i;
    const ep = EPS[idx];
    audio.src = base + ep.id + '/' + ep.id + '.mp3' + (ep.v ? '?v=' + ep.v : '');
    audio.playbackRate = rate;
    store.set('last', ep.id);
    renderInfo();
    renderList();
    if (document.body.dataset.ep !== undefined && !SOLO) {
      try { history.replaceState(null, '', base + ep.id + '/'); } catch (e) {}
    }
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: ep.label + ' · ' + ep.title,
        artist: '고마운 숙박왕',
        album: '출근길 10분, 귀로 듣는 호스텔 창업',
        artwork: [{ src: base + 'cover.jpg', sizes: '1672x941', type: 'image/jpeg' }]
      });
    }
    if (autoplay) audio.play().catch(() => {});
  }

  function syncBtn() {
    const playing = !audio.paused && !audio.ended;
    playIcon.style.display = playing ? 'none' : 'block';
    pauseIcon.style.display = playing ? 'block' : 'none';
    const s = document.querySelector('.ep-item.on .ep-state');
    if (s) s.textContent = playing ? '♪' : '▶';
  }

  audio.addEventListener('loadedmetadata', () => {
    dur.textContent = fmt(audio.duration);
    const pos = parseFloat(store.get('pos:' + EPS[idx].id)) || 0;
    if (pos > 5 && pos < audio.duration - 10) audio.currentTime = pos;
  });
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
    cur.textContent = fmt(audio.currentTime);
    const now = Date.now();
    if (now - lastSave > 4000) { lastSave = now; store.set('pos:' + EPS[idx].id, audio.currentTime); }
  });
  audio.addEventListener('play', syncBtn);
  audio.addEventListener('pause', syncBtn);
  audio.addEventListener('ended', () => {
    const ep = EPS[idx];
    store.set('done:' + ep.id, '1');
    store.set('pos:' + ep.id, 0);
    if (idx > 0) load(idx - 1, true); // 다음 DAY(바로 위 회차)로 이어 듣기
    else { syncBtn(); renderList(); }
  });

  $('playBtn').addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });
  const skip = d => { audio.currentTime = Math.min(Math.max(0, audio.currentTime + d), audio.duration || 0); };
  $('back15').addEventListener('click', () => skip(-15));
  $('fwd15').addEventListener('click', () => skip(15));
  seek.addEventListener('input', () => {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
  });

  function setRate(r) {
    rate = r;
    audio.playbackRate = r;
    store.set('rate', r);
    speedBtns.forEach(b => b.classList.toggle('active', parseFloat(b.dataset.rate) === r));
  }
  speedBtns.forEach(btn => btn.addEventListener('click', () => setRate(parseFloat(btn.dataset.rate))));

  if (!SOLO) $('epList').addEventListener('click', e => {
    const b = e.target.closest('.ep-item');
    if (!b) return;
    const i = +b.dataset.i;
    if (i === idx) { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); return; }
    load(i, true);
    $('top').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    const h = (a, f) => { try { ms.setActionHandler(a, f); } catch (e) {} };
    h('previoustrack', () => { if (idx < EPS.length - 1) load(idx + 1, true); });
    h('nexttrack', () => { if (idx > 0) load(idx - 1, true); });
    h('seekbackward', () => skip(-15));
    h('seekforward', () => skip(15));
  }

  setRate(rate);
  load(idx, false);
}
