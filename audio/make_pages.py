# 회차 페이지(index.html) 생성기: python3 audio/make_pages.py
# episodes.js 의 id·label·title 을 읽어 audio/index.html(전체 목록)과 audio/<id>/index.html 을 만듭니다.
import re, pathlib, html, hashlib
here = pathlib.Path(__file__).parent
# 파일이 바뀔 때마다 주소 뒤 ?v= 값이 바뀌어 휴대폰 캐시에 남은 옛 파일 대신 새 파일을 불러옴
V = hashlib.md5(b''.join((here / f).read_bytes() for f in ('episodes.js', 'player.js', 'player.css'))).hexdigest()[:8]
js = (here / 'episodes.js').read_text(encoding='utf-8')
eps = re.findall(r"id: '([^']+)', label: '([^']+)'.*?title: '([^']+)'", js, re.S)
U = 'https://akaopen28-create.github.io/hostel-guide/audio/'
TITLE = '출근길 10분, 귀로 듣는 호스텔 창업'
# 회차 목록 없이 그 회차만 나오는 단독 페이지로 만들 회차 (전체 목록 audio/ 에는 그대로 나옴)
SOLO = {'day03', 'ch02-05', 'ch01', 'ch06-12', 'ch01-types'}

LIST_HTML = '''    <div class="list-card">
      <div class="list-head"><h2>🎧 전체 회차</h2><span id="epCount"></span></div>
      <ul class="ep-list" id="epList"></ul>
      <p class="list-tip">최신 DAY가 맨 위에 있어요. 회차를 누르면 바로 재생되고, 한 회차가 끝나면 다음 DAY로 이어져요. 듣던 위치는 기억해 둬요.</p>
    </div>

'''

def page(pre, ep_id, desc, url, solo=False):
    ep_attr = f' data-ep="{ep_id}"' if ep_id else ''
    LIST = '' if solo else LIST_HTML
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>{TITLE}</title>
  <link rel="icon" type="image/png" sizes="32x32" href="{pre}../icon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="{pre}../icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="{pre}../apple-touch-icon.png">
  <meta name="description" content="{desc}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="고마운 숙박왕">
  <meta property="og:title" content="{TITLE}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{U}cover.jpg">
  <meta property="og:image:width" content="1672">
  <meta property="og:image:height" content="941">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{pre}player.css?v={V}">
</head>
<body{ep_attr}>
  <div class="wrap" id="top">
    <div class="player-card">
      <div class="cover-box">
        <img src="{pre}cover.jpg" alt="{TITLE}" />
      </div>
      <div class="body">
        <div class="badge" id="badge">🎧 고마운 숙박왕 오디오 가이드</div>
        <h1 id="epTitle">{TITLE}</h1>
        <p class="subtitle" id="subtitle">지우 &amp; 숙박왕의 1일 1학습 라디오</p>
        <audio id="audio" preload="metadata"></audio>
        <div class="seek-wrap">
          <input id="seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="재생 위치" />
          <div class="time-row"><span id="cur">00:00</span><span id="dur">00:00</span></div>
        </div>
        <div class="controls">
          <button class="btn-sec" id="back15" type="button">↺ 15초</button>
          <button class="btn-play" id="playBtn" type="button" aria-label="재생/일시정지">
            <svg id="playIcon" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            <svg id="pauseIcon" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" style="display:none"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>
          <button class="btn-sec" id="fwd15" type="button">15초 ↻</button>
        </div>
        <div class="speed-row">
          <button class="speed-btn active" data-rate="1">1.0x</button>
          <button class="speed-btn" data-rate="1.2">1.2x</button>
          <button class="speed-btn" data-rate="1.5">1.5x</button>
          <button class="speed-btn" data-rate="2">2.0x</button>
        </div>
      </div>
    </div>

{LIST}    <div class="notes-card">
      <div class="notes-title" id="notesTitle">📌 핵심 정리</div>
      <ol class="steps" id="steps"></ol>
    </div>

    <div class="footer-note">고마운 숙박왕 · {TITLE}</div>
  </div>
  <script src="{pre}episodes.js?v={V}"></script>
  <script src="{pre}player.js?v={V}"></script>
</body>
</html>
'''

(here / 'index.html').write_text(page('', None, '지우 &amp; 숙박왕의 1일 1학습 라디오 — 전체 회차 모아 듣기', U), encoding='utf-8')
for i, label, title in eps:
    d = here / i
    d.mkdir(exist_ok=True)
    desc = f'지우 &amp; 숙박왕의 1일 1학습 라디오 {label} — {html.escape(title, quote=True)}'
    (d / 'index.html').write_text(page('../', i, desc, f'{U}{i}/', i in SOLO), encoding='utf-8')
    print('ok', i, (d / f'{i}.mp3').exists())
