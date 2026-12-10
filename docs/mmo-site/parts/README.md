# parts/ — 조각과 갈래

`mmo.src.html`(셸)이 `<!--#include … -->` 로 이 조각들을 부르고, `build.ps1` 이 합쳐 `index.html` 을 만든다.
쪼갠 목적은 **갈래별 동시 작업**이다. 한 사람이 작업할 때는 신경 쓸 것이 없다.

## 갈래는 둘이다 (셋이 아니다)

| 갈래 | 조각 |
|---|---|
| **서버** — 설계 탭 + 병목 탭 + 핵심 최적화(병목 탭 아래 판) | `common.css` `bneck.css` `bneck-tail.css` `optimization.css` `panel-build.html` `panel-bneck.html` `panel-optimization.html` `scene.js` `wave.js` `bneck.js` `optimization.js` |
| **클라** — 1-2 맨 아래 결과 판 = 실행 화면 녹화(옛 클라이언트 2-1) | `client.css` `panel-client.html` `client-render.js` |
| **공통** — 단독 작업만 | 셸 `mmo.src.html` · `tabs.js` · 왼쪽 기둥(`common.css` 의 1280 블록) |
| **MO 서버** — 상위 탭 MO 서버(NOX · 슈팅 · 12-03 두 탭을 합침) | `mo.css` `panel-mo.html` `mo.js` `mo-player.js` `mo-tech.js` |
| **소개 판** — MMORPG 첫 하위 탭(목록 · 그림 · 카드) + 슈팅 서버 판 마크업 + MO 게임 소개 판 짜임(`intro.css` 끝 블록) | `intro.css` `intro.js` `panel-intro.html` `panel-shooter.html` |
| **개발이력** — 맨 위 상위 탭이자 주소 없는 첫 화면(12-07 히스토리 · 12-08 개발이력 · 처음 이름 작업 현황 · 위 = 설명 줄 + 큰 화면 + 그림 띠(창 한 장), 아래 = 날짜순 덩어리 카드) | `work.css` `panel-work.html` `work.js` |

히스토리 갈래(2026-12-07 · 처음 이름 작업 현황 — `data-tab` · 주소 `#work` · 판 `#p-work` 는 그 이름 그대로)도 `work.js` 한 IIFE 안에서 끝난다 — 카드 표 `E` · 갈래 표 `LANE`(MMORPG · MO 서버 · AI 파이프라인과 인디게임 프로토타입 셋, ServerCore 는 앞 둘 경계 위). 같은 날 맨 위 탭 · 첫 화면으로 올렸다(`tabs.js` 기본값 `top="work"` · 첫 화면은 주소를 안 쓰고, MMORPG 소개는 `#intro` 를 쓴다). 판이 다른 탭 주소로 열리면 숨은 채 로드되므로 자리 잡기는 판 폭이 생길 때(ResizeObserver) 한다. 첫 화면(`#wk-hero` · 12-08)은 머리(밑에 구분선) + 설명 줄(`.wk-inf` · 제목 · 설명 · 「자세히 보기」) + 큰 화면(`.wk-stg`) + 옆 그림 띠(`.wk-pl` · 제목은 그림 위) + 아래로 단추(`.wk-down` · 셸 `.subdown` 과 같은 움직임)로 창 한 장을 채운다(높이 = `work.js` `heroH` · 900 이하에선 띠가 아래로 가고 단추는 꺼진다). 띠의 그림을 누르면 `media/work-show-*.mp4`(8초)가 큰 화면에서 나오고 설명 줄이 따라 바뀐다 — AI 파이프라인 칸은 영상이 없는 한 판이다(`.still` · 12-08) — 12-10 부터 일 둘이 고리 하나로 들어가 저절로 도는 판(`data-fr` · `media/work-ai-board.html` · iframe · 만든 곳 `_lab_ai_add/make_site_board.py`)이다. 인디 둘은 한 칸(`data-k="indie"`)으로 묶고 큰 화면 왼쪽 위 아이콘(`.wk-sw`)으로 하나씩 고른다 — 칸의 작은 그림(img) 하나가 큰 화면 한 판이고, 판 정보는 그 img 의 `data-k/h/t/p` + 같은 순서의 `<template>`(설명). 그 전 판(12-07 카드 표 E)과 시안들은 `_lab_history_preview.html` · `_lab_stage_s_preview.html` · `_lab_design_preview.html`(작업용). 카드 · 갈래 머리의 링크는 이 페이지 안 주소(`#bneck` 등)라 `tabs.js` 의 hashchange 가 그 탭을 연다. 클래스는 `.wk-*` 만 쓴다 — 사이트의 `.card`(1-1 구조도 카드 · position:absolute)와 이름이 겹치면 그 규칙이 묻어 온다. 카드 그림은 다른 탭의 `media/` 그림을 빌려 쓰고, 새 그림은 AI 파이프라인 카드 둘의 `media/work-ai-pipeline.webp` · `media/work-ai-motions.webp`(12-08)뿐이다. 시안은 `_lab_worktab_lanes5.html`(작업용). 같은 날 그 아래 상위 탭 「링크 모음」(`#p-misc` · `.lk-*` · `media/link-*.jpg`)을 뺐다 — 거기에만 있던 나가는 문 둘은 히스토리 머리(DEV LOG)와 셸 탭 줄 끝 `.tr-home`(포트폴리오 홈 · 넓은 화면에선 `tabs.js` 가 기둥 맨 아래 `.sd-home` 으로 복제)으로 옮겼다. 옛 `#misc` 는 첫 화면으로 간다.

MO 갈래(2026-11-17)는 위 둘과 스코프를 나누지 않는다 — `mo.js` · `mo-player.js` · `mo-tech.js` 는 각자 IIFE 안에서 끝난다.
2026-12-03 NOX 서버 · 슈팅 서버 두 상위 탭을 「MO 서버」 하나로 합치며 판 여닫기 · 주소를 `tabs.js` 로 모았다 —
상태는 `top="mo"` + `proj`(nox · shooter) + `view`(intro · tech · bneck — bneck 은 녹스만), 프로젝트 줄은 셸의 `#mosel`(`data-proj`),
판 안 보기 줄은 `#mosub` · `#shsub`(`data-view`), 보기 → 판 표는 `PANES` 다. 프로젝트를 바꾸면 보기는 「게임 소개」부터.
주소 = `#mo` · `#mo-tech` · `#mo-bneck`(병목 개선 · 12-07 부터 따로 선 보기 — 그 전엔 같은 화면을 거기까지 내렸다) · `#shooter` · `#shooter-tech`. 옛 `?mo=build#mo` · `?mo=bneck#mo` 는 첫 주소에서만 읽고 `?mo=` 를 지운다.
`mo.js` 는 병목 차례(`B` 표)만, `mo-player.js` 는 두 게임 소개 판, `mo-tech.js` 는 녹스 전체 구조 입체 그림 · 구조 카드(구역 넷 `ZROWS`) · 병목 카드 머리 · 슈팅 구조도 상자 키보드를 맡는다.
12-07 녹스 전체 구조를 평면 구역도 + 흐름 핀(1~5)에서 2D 전체 구조와 같은 그리기 방식의 입체 그림으로 바꿨다 — `panel-mo.html` 은 빈 `.ms-fig` · `#ms-card` 자리만 두고 `mo-tech.js` 가 다 그린다. 카드 줄을 고르면 그림의 같은 구역 번호(`data-k` 1 클라 · 2 로비 · 3 게임 · 4 DB)만 남고, 처음 보일 때 넷을 한 번씩 비춘다. 칩은 한 사람의 여정 한 바퀴(`LEGS`)를 되풀고, 판이 안 보이면 멈춘다. 옛 상자 고르기(`mo.js` `N` 표)는 같이 걷었다.
슈팅 서버 병목 판(준비 중 `.soon`)은 그날 뺐다.
클래스 접두어는 `.mo-*` `.ms-*`(구조 · 12-07 입체 그림 `.ms-iso` · 구조 카드 `.ms-zc` `.ms-zr`) `.mb-*`(병목) `.fl-*` `.bk-*`(병목 카드 머리 · `.fl-nav` 만 남음 — 흐름 핀은 12-07 에 걷었다) · id 는 `#mosel` `#mosub` `#shsub` `#mo-*` `#sh-*` `#ms-*` `#mb-*`.
소개 판은 아래 소개 갈래의 `.gi-*` 를 쓴다(옛 `.mi-*`(소개) · `.mc-*`(컨텐츠)는 11-17 에 그리로 합쳤다).
그림은 `media/mo-*.jpg` 외부 파일이다(시험 캡처에서 창 테두리를 잘라 낸 1280×960).

소개 갈래(2026-11-17)는 세 상위 탭의 하위 줄을 소개 · 전체 구조 · 병목 개선 셋으로 맞추며 생겼다.
2026-12-09 MMORPG 게임 소개(`#p-intro` 안 `#mm-intro`)를 사진 앨범에서 녹스 짜임으로 바꿨다 — 마크업은 녹스와 같은 `.gi[data-player]` 형식이라 `mo-player.js` 가 세우고(`setupPlayer('mm',…)` · 묶음 개요 · 전투 · 컨텐츠 · 월드), 짜임 규칙은 `intro.css` 끝 블록 · `mo.css` `.mo-pts` 의 녹스 선택자를 `:is(#mo-intro …,#mm-intro …)` 로 같이 건다. 기둥에 소개 목록은 안 선다(`tabs.js` `LIST` 에서 mmo 를 뺐다). `mmo-album.css` · `mmo-album.js` 는 셸에 남아 있으나 걸 판이 없다.
소개 판의 표는 스크립트가 아니라 **마크업**이 들고 있다 — 버튼 n번째(`.gi-it`) = 카드 n번째(`.gi-card`), 그림은 버튼의 `data-img`.
짝이 어긋나면 `intro.js` 가 콘솔 오류를 남기고 그 판을 건너뛴다. 슈팅 서버 판의 보기 줄은 `tabs.js` 가 연다(12-03 · 옛 `intro.js` `nav[data-panes]` 는 걷었다).
슈팅 전체 구조의 상자 고르기는 `intro.js` 의 `.ms[data-pick]` 이 한다(상자 `.nd[data-n]` = 같은 `data-n` 의 `.mo-card`). 구조도 짜임 `.ms` · `.nd` · `.mo-card` 는 `mo.css` 것을 빌려 쓴다.
슈팅 서버 그림은 `media/sh-*.jpg`(2026-11-25 다리 판 자동 촬영 1920×1080 을 자르지 않고 줄인 1280×720 — 찍은 판 · 고른 장은 `panel-shooter.html` 머리 주석).
2026-11-26 부터 개요 · 걷기 대시 · 점프대 순간이동 · 사격 · 근접은 `media/sh-*.mp4` 영상(1280×720 30fps · 4Mbps 상한)이고, 같은 이름 jpg 는 그 영상의 첫 장면이다. 수류탄만 사진 · 준비 중 딱지.
카드 안에 `.gi-sub` 가 있으면 그 단추를 고를 때 액자 왼쪽 가운데에 둥근 판이 떠서 세부를 동그란 아이콘으로 세운다(2026-11-23 슈팅 서버) — 세부마다 `data-label` · `data-img` · `data-vid`(영상) · `data-wip`(준비 중 딱지) + 아이콘 `svg`. 글 없는 카드(`.gi-bare`)는 띄우지 않는다. 짜는 법은 `intro.js` 머리 주석. 12-03 부터 녹스 · 슈팅은 이 둥근 판 대신 아래 `mo-player.js` 의 아이콘 줄을 쓴다.
넓은 화면(1461 이상)에서 16:9 판(`.gi-over` — MMORPG)은 카드를 그림 오른쪽 위에 얹는다. 녹스 · 슈팅은 12-03 부터 `mo-player.js` 가 `.gi-over` 를 떼고 `.media-fixed`(`intro.css` 끝 블록)로 세운다.
녹스 · 슈팅 게임 소개 판(2026-12-03)은 `.gi[data-player]` 라 `intro.js` 가 건너뛰고 `mo-player.js` 가 다시 세운다 — 마크업의 목록(`.gi-it`) · 카드(`.gi-card`) · 세부(`.gi-sub`)는 표로만 읽히고, 화면에는 개요 카드 안 영상 단추 셋(`.video-groups`) · 영상 아래 세부 아이콘 줄(`.clip-picker`) · 대전 장면 띠(`.clip-steps`)가 선다.
묶음 = 개요(첫 `.gi-it`) + 둘째 카드부터 차례로 그 카드의 `.gi-sub`(`data-label` · `data-img` · `data-vid` · `data-wip` · `data-alt` · 첫 `svg`). 카드 수가 묶음 수와 다르면 콘솔 오류를 남기고 그 판을 건너뛴다. 짜임은 `intro.css` 끝 「MO 서버 게임 소개 판」 블록.
녹스 「직업」은 `#mo-job-card` 의 세부 셋(직업마다 아이콘 · 첫 장면 · 영상), 「대전」은 `#mo-vs-card` 의 세부(`.gi-sub.mo-flow`) 둘(일반 대전 · 랭크 매칭)이다. 개요 카드는 12-06 부터 「한 일」 줄(`.mo-jobs`) 대신 전→후 그림(`.mo-ba` — 원작 방장 PC 안의 서버 | 지금 따로 선 전용 서버)과 글 한 줄(`.mo-one`)이다.
대전 세부의 차례 줄(`.mo-steps button` · `data-t` = 영상 초)은 장면 띠로 옮겨진다 — 칸마다 `media/mo-{normal,ranked}-s1~6.jpg`(그 칸 시각 + 1.6초 컷 320×180 · 랭크 s3 만 36초) 위에 시각 · 화면 한 줄, 지금 칸의 서버 한 줄은 띠 아래 `.mo-dt`(860 이하는 사진 없이 세로 줄). 칸 막대(`--p`)는 영상이 도는 동안 화면 그릴 때마다 고친다(`timeupdate` 만으론 1초에 4~5번이라 뚝뚝 끊겼다). **영상을 다시 뽑으면 `data-t` · 시각 글자 · 장면 사진을 같이 고칠 것.**
녹스는 12-05 부터 구간 판(`setupPlayer` 넷째 인자 `chapters`)이다 — 세부 아이콘 줄은 영상 아래 대신 액자 오른쪽 위(`.clip-bar` · 소리 단추와 한 줄 · 영상이 둘 이상인 묶음만)에, 왼쪽 위는 딱지 `.mo-own`. 장면 띠는 개요 · 직업에도 선다(4칸 · `media/mo-{ov,warrior,wizard,conjurer}-s1~4.jpg` · 대전 둘은 6칸 그대로) — 직업 줄은 그 `.gi-sub` 안, 개요 줄은 단추 안에 못 넣어 `.gi-list` 안 id 줄(단추의 `data-steps`)이다. 지금 칸의 서버 한 줄 · 작은 글(`.mo-fine`)은 띠 아래 대신 액자 안 아래 검은 띠(`.clip-cap`)에 놓인다. 카드 단추 이름 뒤 숫자(「직업 3」)는 그 묶음의 영상 수. 액자 크기는 창 높이에서 잰다(`intro.css` 끝 블록 `--F` 주석).
12-06 녹스 장면 띠를 화면에서 걷었다(시선 분산) — `mo-player.js` 는 띠를 만들고 차례 계산도 그대로 하지만 DOM 에 붙이지 않아, 대전 아래 검은 띠의 서버 한 줄만 지금 칸을 따라 바뀐다. 칸을 눌러 건너뛰기는 같이 빠졌고 장면 사진(`media/mo-*-s*.jpg` · `loading="lazy"`)은 그려지지 않는다. 판은 [액자 | 카드] 한 줄로 높이가 같다 — 카드가 4:3 영상보다 긴 창(노트북)은 액자가 카드 높이까지 늘고, 위 딱지 · 아래 띠는 16:9 영상 밖 검은 띠 가운데로 잰다. 장면 띠 CSS(`intro.css` 의 `.clip-steps` · `mo.css` 의 `.mo-steps` 칸 규칙)는 남아 있으나 녹스에선 걸리지 않는다.
직업 영상만 되풀지 않는다(검게 끝남 · 아이콘을 다시 누르면 처음부터). 소리는 끈 채 시작하고 녹스 액자의 `.mo-snd` 로 켠다. 판이 숨으면(다른 탭 · 다른 프로젝트 · 구조·개선) 영상이 멈춘다.
11-25 ~ 12-02 판(왼쪽 목록 + 둥근 판 + `mo.js` 영상 코드 · 흐름 카드를 `:has` 로 한 칸에 내리기 · 1280 이상 창 높이 묶기 · 1461 이상 영상 옆 세로 목록)과 그 전의 「이어 보기」(`.mo-reel` · `.mo-row` · `.mo-cover` · `.mo-col`)는 걷었다. 옛 판의 CSS(`mo.css` 의 `#mo-job-card` · `#mo-vs-card` · `.gi-card .mo-dt` 규칙)는 아직 남아 있으나 카드가 DOM 에서 빠져 걸리지 않는다.
MMORPG 첫 화면이 소개가 되면서 `#p-build` 는 **숨은 채 로드된다** — `wave.js` 는 등장 지연을 로드 때가 아니라 처음 보일 때(`play`) 잰다.
포폴 홈 정지 컷을 뽑는 `docs/home/sync-scene.ps1` 도 그래서 `#build` 로 연다.

왼쪽 기둥(2026-11-18)은 넓은 화면(1280 이상)에서 상위 탭 · 하위 탭 · 소개 판 목록 세 겹을 왼쪽 한 줄기(`#side`)로 보인다.
기둥은 **대리 단추**다 — `tabs.js` 끝 IIFE 가 원래 단추(`.tabrow .tab` · `.subtab` · `.gi-it`)에서 이름을 읽어 만들고,
누르면 원래 단추를 `.click()` 한다. 판 여닫기 · 주소 · 애니는 지금까지처럼 `tabs.js` · `intro.js` · `mo-player.js` 가 하고,
기둥은 원래 단추의 `class` 를 지켜보다(MutationObserver) 켜짐 표시만 따라간다. 원래 줄은 좁은 화면에서 그대로 쓰이므로 지우지 말 것.
MO 서버는 한 겹이 더 있다(12-03) — 상위 탭 → 프로젝트(`#mosel` 단추) → 그 프로젝트의 보기 둘(`#mosub` · `#shsub` 단추 · `VIEW` 표).
안 고른 프로젝트의 보기 목록은 숨긴다(`gated`). 좁은 화면에선 같은 세 겹이 탭 줄 · 프로젝트 줄 · 보기 줄로 선다.
MMORPG 병목 개선 아래 차례 세 칸(병목 지도 · 핵심 최적화 · 실서버 화면)은 원래 단추가 없어 기둥이 직접 판(`#p-bneck` `#p-optimization` `#p-crender`)으로
내려가고, 스크롤 위치로 켜진다. 이름과 판 id 는 같은 IIFE 의 `SECT` 표에만 있다 — 1-2 에 판을 더하거나 빼면 거기도 고칠 것.
목록(소개 판 목록 · 1-2 차례)은 켜진 상위 탭 안에서 늘 펼쳐 둔다 — 하위 탭을 바꿔도 기둥 단추가 제자리에 있게.
안 보는 하위 탭의 목록은 켜짐을 칠하지 않고, 그 칸을 누르면 하위 탭부터 연다.
켜진 프로젝트(묶음이 있는 상위 탭)는 위로 높은 띠가 되고, 띠부터 묶음 끝까지 그 프로젝트의 게임 화면 한 장이 옅게 깔린다(2026-11-24 · `.sd-cover`). 그림은 `media/side-{mmo,mo,shooter}.jpg` 이고 열쇠(원래 단추의 `data-tab` · MO 서버는 켜진 프로젝트 `nox` · `shooter`) → 파일 표는 `tabs.js` 기둥 IIFE 의 `COVER` 한 곳이다 — **상위 탭을 더하면 거기도 넣을 것**(안 넣으면 그 탭만 그림 없이 띠만 선다). 그림 상자 자리는 `cover` 가 재고(`place` 끝 · 묶음이 펴지고 접히는 동안은 ResizeObserver), 모양 · 옅기 · 고른 경위는 `common.css` `.sd-t` · `.sd-cover` 주석. 하위 탭 앞 아이콘은 같은 날 뺐다 — 파란 바탕은 글자 10px 앞부터 진다.
켜진 상위 탭을 다시 누르면 그 묶음이 접힌다(`tabs.js` 기둥 IIFE `folded` — 원래 탭은 누르지 않는다). 지금 보는 칸의 파란 바탕은 칸마다 칠하지 않고 묶음마다 하나(`.sd-ind`)를 켜진 칸 자리로 옮겨 미끄러뜨린다(`place`) — `.sd-ind` 는 묶음의 첫 자식이어야 칸 글자 밑에 칠해진다.
기둥 오른쪽 경계선은 화면 위아래 끝까지 닿는다 — `.wrap` 여백만큼 margin 을 음수로 당기고 padding 으로 돌려줘서 본문 자리는 그대로다(`common.css` 기둥 블록).
셸의 `.main` 은 넓은 화면에서 기둥 옆 칸이 되는 감싸개일 뿐 판을 숨기지 않는다.

탭 전환 페이드(2026-11-20)는 `tabs.js` 맨 끝 IIFE 다. 원래 단추를 누를 때 새로 보이게 된 판 중 가장 바깥 것만 흐리게 띄운다.
걸 판 목록(`TGT`)을 거기서 들고 있다 — **판을 더하면 거기도 넣을 것**(안 넣으면 그 판만 효과 없이 바뀐다). 병목 개선 줄기는 일부러 뺐다(펴지는 장면이 따로 있다).

설계 탭과 병목 탭은 **갈래로 못 나눈다.** 병목 지도를 그리는 코드가 씬 IIFE 안에 중첩돼 바깥 스코프
(`paintZones` `PJ` `wireify` 등)를 그대로 쓰고, `#p-bneck` 안을 열고 닫는 것도 `scene.js` 다.
실험 수치(`EXPS`)와 핀 정의(`PINS`), 노션 주소 표(`NOTION_EXP`)도 `scene.js` 에 있어서,
병목 수치 한 줄을 고치려 해도 씬 파일을 연다.

`bneck-tail.css` 는 병목 규칙인데 `client.css` **뒤**에 온다. 순서가 곧 우선순위라서 그렇다 —
같은 특이도로 겹치는 짝이 앞뒤 양쪽에 있다: `.bn-stage` grid(bneck.css ↔ bneck-tail.css, 근거는
common.css 의 "여기 두면 grid 선언보다 먼저 와서 못 이긴다") · `.cl-dash.spec`(client.css 는 6열,
bneck-tail.css 는 760px 이하 3열). 위로 올리면 좁은 화면에서 규격 칸이 6열로 남는다.
그 안 `.cl-dash.spec` 한 줄만 클라 것이다.

## 병렬 중에는 못 바꾸는 것

1. **조각 순서** — 셸이 들고 있다. `__scenePlay` 가 아직 없을 때 웨이브가 스스로 재생하는 식의
   순서 의존이 있어서, 마커 순서를 바꾸면 첫 로드 애니가 조용히 깨진다.
2. **window 훅** — `__flowStart` `__flowStop` `__flowReset` `__scenePlay` `__zoneTourArm`
   `resetZone` `playBneckIntro` `__EXPS` `__PINS` `__crenderPlay` `bneckRing`.
   (`bneckRing` 은 2026-10-29 — bneck.js 가 내놓고 scene.js 가 판을 켤 때 불러 고리를 다시 칠한다.)
   이름·인자를 바꾸려면 단독 작업으로.
   (`__bnPickLoc` 은 2026-08-04 에 없앴다 — 핀에서 클릭을 걷어내면서 부를 곳이 사라졌다.)
3. **DOM id** — `#p-intro` `#p-build` `#p-bneck` `#p-optimization` `#p-crender` `#p-mo` `#p-shooter` `#p-work` `#scene`
   `#subtabs` `#mosel` `#mosub` `#shsub` `#side` · 판 안 `#mo-intro` `#mo-build` `#mo-bneck` `#sh-intro` `#sh-build`(`PANES`).
   `tabs.js` 가 전부 하드코딩한다(`#side` 는 기둥 IIFE 가 `#subtabs` `#mosel` `#mosub` `#shsub` `#devsub` 와 함께 읽는다).
   (`#builddoor` 는 2026-10-27 에 없앴다 — 1-1 의 나가는 문은 `#p-build` 안 `.stage-ctl` 로 내려가 판과 함께 숨는다.
   2026-11-20 '다시 재생' 을 빼서 wave.js 는 이 줄을 더는 안 만진다. 대신 1280 이상에서 `scene.js` 가 문(`#p-build .stage-door`)을
   `#card` 맨 끝으로 옮긴다 — 그래서 문과 `#card`(그 안 `#cardbd` 만 갈아 끼운다)는 panel-build.html ↔ scene.js 의 계약이다.)
   (2026-10-23 옛 상위 탭 '클라이언트'를 없앴다 — `#p-crender` 는 1-1 구조도 아래로 옮겼다가 10-27 에 1-2 맨 아래 결과 판으로 옮겼고,
   `#p-csafe`(2-2)·`#p-cload`(2-3)·`#subtabs2`·`client.js`·`safe-scene.js`·`mmo-safe-edit.html` 은 지웠다.)
4. **마크업 계약** — 병목 탭은 셋이 물려 있다.
   - `scene.js` 가 만들고 `bneck.js` 가 읽는다: `.pin[data-loc]` 과 그 안의 `text.pin-no`
     (배지 번호는 비어 나오고, 고른 카드의 번호를 bneck.js 가 넣는다).
   - `scene.js` 가 붙이고 `bneck.js` 가 쓴다: `EXPS[].no`(카드 번호) · `EXPS[].nt`(노션 주소).
     둘 다 `NOTION_EXP` 표가 정본 — 이 표에 있는 실험만 카드로 선다.
     `EXPS[].km`(대표 지표 · null 이면 고리 없는 카드) · `EXPS[].ms`(두 줄 설명)는 `FACE` 표가 정본이다
     (값은 bm/am·ab 를 가리키기만 한다 — `_work/verify.mjs` R8 이 둘의 관계를 본다).
   - 셸이 두고 둘이 나눠 쓴다: `#bncard[hidden]`(scene.js 가 열고 닫음) · `#bnc-b`(bneck.js 가 채움).
5. **두 파일이 함께 지켜야 하는 수치** — 둘로 나뉜다.
   - *같은 값이라 한쪽만 고치면 어긋나는 것*: `1.34s`(scene.js 초 1560 · 밀리초 1671 ↔ bneck.css 145
     — scene.js 안에서도 두 벌이다) · `160ms`(common.css `.16s` ↔ wave.js `SPAN+160+100`)
   - *크기 관계라 같이 조정해야 하는 것*: 구역순회 `TOUR_HOLD 500ms`(scene.js) **>** 페이드 `.22s`(common.css) ·
     카드 짓기 `300ms`(scene.js `fillCard`) **<** 재적용 `400ms`(bneck.js) ·
     진입 끝 `BN_TOTAL 2140ms`(scene.js) **≥** 마지막 핀이 앉는 시각 `1.34s + 5×0.08s + 0.30s = 2.04s`
     (핀 지연 간격은 scene.js `animationDelay`, 드롭 길이는 common.css `bnPinDrop`).
     계수 5 는 `PINS` 배열의 마지막 인덱스다 — 자리가 여섯이던 시절엔 2.12s 였고 그때 2140 이 정해졌다.
     작으면 마지막 핀이 공중에서 규칙을 잃고 제자리로 점프한다 — 핀을 더 꽂거나 간격을 늘리면 여기부터 볼 것.
   - *왼쪽 기둥의 폭 환산* — 1280 이상에서 기둥(220) + 틈(40)이 본문을 **260px** 줄인다(`common.css` 기둥 블록).
     그래서 화면 폭을 보는 규칙은 「옛 폭 + 260」 범위를 하나 더 가진다: `intro.css` · `mo.css` 1460(옛 1200) ·
     `client.css` · `optimization.css` 1280~1460(옛 1200) · `bneck.css` 1820(옛 1560) · 1280~1360(옛 1100) ·
     `bneck-tail.css` 1541~1580 · 1540(옛 1281~1320 · 1280). 기둥 폭이나 틈을 바꾸면 이 숫자들을 같이 옮길 것.
     폭 규칙을 새로 넣을 때도 1280 이상이면 같은 환산이 필요하다.
     12-03 시안(`mo-server/` · 옮긴 뒤 지움, 커밋 이력에 남음)에서 가져온 MO 블록(`intro.css` 끝 「MO 서버 게임 소개 판」 · `mo.css` 끝 「구조·개선」)은
     시안 본문도 화면 − 300 이라 숫자를 옮기지 않고 그대로 썼다(시안과 요소 상자 대조 다름 0).
     1-1 구조도는 폭 규칙 대신 `common.css` 의 `#scene{width:min(100%, calc((100% - 356px) / .742))}` 로 카드 자리를 비운다
     (356 = `.card` 최소 318 + 오른쪽 18 + 틈 20 · .742 = 「게임 루프」 라벨 오른쪽 끝의 그림 폭 비율, viewBox 341~1423 기준).
     카드 최소 폭이나 viewBox 를 바꾸면 이 둘을 다시 잴 것. 같은 식이 681~1279 블록에도 한 벌 있다(12-09 · 그 아래 680 이하는 카드가 그림 아래로 내려간다).
6. **클래스 접두어** — 병목 `.bn-*` `.bx-*`(오른쪽 판 안 조각은 `.bx-*` — 옛 카드 `.rc` 는 2026-10-26 에 없앴다) / 클라 `.cl-*` `.cr-*`.
   `.card .stage .hit .panel` 은 이미 공유 중이니 새로 만들지 말 것.

## 산출물은 병합 뒤 한 번만 빌드

`index.html` 과 (풀 빌드면) `portfolio.html` 은 빌드 산출물이다. 병렬 브랜치에서 각자 빌드해 커밋하면
594KB 파일이 통째로 충돌한다. 작업 중에는 `build.ps1 -Fast`(→ `_preview.html`, gitignore 됨)로 보고,
**합친 뒤 한 번만** 풀 빌드해서 커밋한다.

## 조각을 옮겼을 때 확인법

순수 이동(내용 무변경)이라면 재빌드한 `index.html` 의 sha256 이 이동 전과 **같아야 한다.**
재빌드는 `-NoSync` 로 — 풀 빌드는 `sync-scene.ps1` 까지 불러 `portfolio.html` 을 건드리는데,
그쪽은 렌더 결과라 같은 입력에도 값이 흔들린다.
폰트 서브셋은 결정적이라 이 비교가 성립한다(같은 입력 → 같은 woff2 바이트, 실측 확인).
해시가 달라졌다면 줄이 새거나 줄바꿈이 바뀐 것이다 — 조각은 BOM 없는 UTF-8 · CRLF 를 지킨다.
