# 오디오 가이드 (audio/)

- `episodes.js` — 회차 목록(제목·쪽수·핵심 정리). 여기에 추가하면 모든 페이지 목록에 나타남.
- `player.js`, `player.css` — 모든 회차가 함께 쓰는 플레이어.
- `<id>/<id>.mp3` — 회차 음성, `<id>/index.html` — 회차별 공유 주소(미리보기용).
- 새 회차: mp3를 `<id>/` 에 넣고, `episodes.js` 에 항목 추가 → `python3 audio/make_pages.py` 실행.
