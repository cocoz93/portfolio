# parts/ — 조각과 갈래

`mmo.src.html`(셸)이 `<!--#include … -->` 로 이 조각들을 부르고, `build.ps1` 이 합쳐 `index.html` 을 만든다.
쪼갠 목적은 **갈래별 동시 작업**이다. 한 사람이 작업할 때는 신경 쓸 것이 없다.

## 갈래는 둘이다 (셋이 아니다)

| 갈래 | 조각 |
|---|---|
| **서버** — 설계 탭 + 병목 탭 + 핵심 최적화(병목 탭 아래 판) + 무점검 업데이트 | `common.css` `bneck.css` `bneck-tail.css` `optimization.css` `panel-build.html` `panel-bneck.html` `panel-optimization.html` `scene.js` `wave.js` `bneck.js` `optimization.js` `panel-rollout.html` `rollout.js` `rollout.css` |
| **클라** — 2D MMO 소개 아래 「실서버 화면」 = 실행 화면 녹화(옛 클라이언트 2-1 · 12-18 까지 1-2 맨 아래) | `client.css` `panel-client.html` `client-render.js` |
| **공통** — 단독 작업만 | 셸 `mmo.src.html` · `tabs.js` · 상단 탭과 왼쪽 목차(`common.css` 의 1280 블록) |
| **MO 서버** — 상위 탭 「MO 게임」(12-18 전 이름 「MO」 · NOX · 슈팅 · 12-03 두 탭을 합침) | `mo.css` `panel-mo.html` `mo.js` `mo-player.js` `mo-tech.js` |
| **소개 판** — MMORPG 첫 하위 탭(목록 · 그림 · 카드) + 슈팅 서버 판 마크업 + MO 게임 소개 판 짜임(`intro.css` 끝 블록) | `intro.css` `intro.js` `panel-intro.html` `panel-shooter.html` |
| **프로젝트와 개발 이력** — 첫 화면의 게임 영상과 오른쪽 필름, 단추로 여는 개발 이력 | `work.css` `work-film.css` `panel-work.html` `work.js` |

개발 이력(#p-history)은 프로젝트 소개 버튼과 재생 버튼 사이의 단추로 연다. 프로젝트를 바꾸면 이력과 재생 단추가 함께 이동한다. work.js에서 E는 전체 작업, PICK은 대표 작업이고 LANE은 MMORPG · MO 게임 · AI 파이프라인 · 인디와 R&D 네 갈래다. 처음엔 대표 작업만 보이고 맨 아래 단추로 전체를 편다. 연표는 분야별로 묶고 목록은 최신순으로 표시하며 월은 그 달의 첫 줄에만 보인다. 두 보기의 상세는 같은 함수로 만든다.

기본 화면은 프로젝트(#work)다. panel-work.html에서 .cx-pick과 .cx-copy, work.js의 영상 목록을 data-k로 연결한다. 첫 프로젝트는 2D MMO이며 키보드, 휠, 터치로 다른 프로젝트를 고른다. 화면이 숨으면 재생을 멈춘다. 표지와 전용 영상은 media/work-loop에 둔다.

영상 둘을 번갈아 쓴다. 다음 편의 첫 장면이 준비되면 영상과 설명을 함께 바꾸고, 한 편이 끝나면 다음 편으로 간다. 화면에 보일 때만 소리 없이 재생하고, 움직임 줄이기 설정이면 멈춘 채 둔다. 영상 주소는 단추의 `data-src`에 적는다. 2D MMO · NOX · AI 파이프라인은 이 화면용으로 만든 `media/work-loop/`를, 나머지는 다른 화면의 영상을 함께 쓴다. AI 영상은 설명 위에 원본 비율로 놓는다.

세부 화면의 링크는 이 페이지 안 주소(`#bneck` 등)라 `tabs.js` 의 hashchange 가 그 탭을 연다. 클래스는 `.wk-*` 만 쓴다 — 사이트의 `.card`(1-1 구조도 카드 · position:absolute)와 이름이 겹치면 그 규칙이 묻어 온다. 카드 그림은 다른 탭의 `media/` 그림을 빌려 쓰고, 새 그림은 AI 파이프라인 카드 둘의 `media/work-ai-pipeline.webp` · `media/work-ai-motions.webp`(12-08)와 당시 게임 화면 `media/hist-*.jpg` 12장(12-20)이다. 보여 줄 화면이 없는 일은 `work.js` 의 `FIG`(큰 숫자 + 도형)로 그리고, 카드 표의 그림 칸에 그 이름을 적는다. 날짜는 월까지만 표시한다. 이전 시안은 `_lab_worktab_lanes5.html`(작업용). 같은 날 그 아래 상위 탭 「링크 모음」(`#p-misc` · `.lk-*` · `media/link-*.jpg`)을 뺐다 — DEV LOG와 포트폴리오 홈은 12-15부터 상단 메뉴 오른쪽에 한 번씩만 둔다. 옛 `#misc` 는 첫 화면으로 간다.

밖으로 나가는 링크(12-23)는 「↗」 대신 가는 곳의 로고를 앞에 단다. 로고는 `mmo.src.html` 맨 위의 `#lg-notion` · `#lg-github` · `#lg-home`, 모양은 `common.css` 의 `.lnk`(둥근 단추 · 크기 셋)와 `.lnk-in`(문장 속 로고)이다. 한 화면에 둘이면 노션(설명)이 먼저, GitHub(코드)가 다음이다. 이 페이지 안에서 옮겨 가는 링크에는 쓰지 않는다.

MO 갈래(2026-11-17)는 위 둘과 스코프를 나누지 않는다 — `mo.js` · `mo-player.js` · `mo-tech.js` 는 각자 IIFE 안에서 끝난다.
2026-12-03 NOX 서버 · 슈팅 서버 두 상위 탭을 「MO 서버」 하나로 합치며 판 여닫기 · 주소를 `tabs.js` 로 모았다 —
상태는 `top="mo"` + `moPage`(`mo` · `shooter` · `mo-tech` · `shooter-tech` · `mo-bneck` — 보기 이름이 곧 주소). 묶음 줄은 셸의 `#mosel`(NOX · 슈팅 · 서버 · `data-mo`),
서버 묶음의 보기 줄은 셸의 `#mosub`(전체 구조 · 병목 개선)다. 전체 구조 안의 NOX · 슈팅 전환은 두 판에 같은 단추(`.sv-sw`)를 둔다(12-18 — 그 전엔 게임마다 판 안 줄 `#mosub` · `#shsub` 에 전체 구조 · 병목 개선이 있었다). 판 이름은 `tabs.js` 의 `moPages` 표.
주소 = `#mo` · `#mo-tech` · `#mo-bneck`(병목 개선 · 12-07 부터 따로 선 보기 — 그 전엔 같은 화면을 거기까지 내렸다) · `#shooter` · `#shooter-tech`. 옛 `?mo=build#mo` · `?mo=bneck#mo` 는 첫 주소에서만 읽고 `?mo=` 를 지운다.
`mo.js` 는 녹스 병목 개선 판 전부(12-18 — 측정 값 `D` · 구간 블록과 방 416칸 입체 그림 · 「그림으로 보기 · 표로 보기」 · 오른쪽 카드. 카드 짜임은 병목 지도의 `.bx-*` 를 빌려 쓰고 나머지는 `.mbk-*`), `mo-player.js` 는 두 게임 소개 판, `mo-tech.js` 는 녹스 전체 구조 입체 그림 · 구조 카드(구역 넷 `ZROWS`) · 슈팅 구조도 상자 키보드를 맡는다.
12-07 녹스 전체 구조를 평면 구역도 + 흐름 핀(1~5)에서 2D 전체 구조와 같은 그리기 방식의 입체 그림으로 바꿨다 — `panel-mo.html` 은 빈 `.ms-fig` · `#ms-card` 자리만 두고 `mo-tech.js` 가 다 그린다. 카드 줄을 고르면 그림의 같은 구역 번호(`data-k` 1 클라 · 2 로비 · 3 게임 · 4 DB)만 남고, 처음 보일 때 넷을 한 번씩 비춘다. 칩은 한 사람의 여정 한 바퀴(`LEGS`)를 되풀고, 판이 안 보이면 멈춘다. 옛 상자 고르기(`mo.js` `N` 표)는 같이 걷었다.
슈팅 서버 병목 판(준비 중 `.soon`)은 그날 뺐다.
클래스 접두어는 `.mo-*` `.ms-*`(구조 · 12-07 입체 그림 `.ms-iso` · 구조 카드 `.ms-zc` `.ms-zr`) `.mb-*`(병목) `.fl-*` `.bk-*`(병목 카드 머리 · `.fl-nav` 만 남음 — 흐름 핀은 12-07 에 걷었다) · id 는 `#mosel` `#mosub` `#mo-*` `#sh-*` `#ms-*` `#mb-*`.
소개 판은 아래 소개 갈래의 `.gi-*` 를 쓴다(옛 `.mi-*`(소개) · `.mc-*`(컨텐츠)는 11-17 에 그리로 합쳤다).
그림은 `media/mo-*.jpg` 외부 파일이다(시험 캡처에서 창 테두리를 잘라 낸 1280×960).

소개 갈래(2026-11-17)는 세 상위 탭의 하위 줄을 소개 · 전체 구조 · 병목 개선 셋으로 맞추며 생겼다.
2026-12-09 MMORPG 게임 소개(`#p-intro` 안 `#mm-intro`)를 사진 앨범에서 녹스 짜임으로 바꿨다 — 마크업은 녹스와 같은 `.gi[data-player]` 형식이라 `mo-player.js` 가 세우고(`setupPlayer('mm',…)` · 묶음 개요 · 전투 · 컨텐츠 · 월드), 짜임 규칙은 `intro.css` 끝 블록 · `mo.css` `.mo-pts` 의 녹스 선택자를 `:is(#mo-intro …,#mm-intro …)` 로 같이 건다. 기둥에 소개 목록은 안 선다(`tabs.js` `LIST` 에서 mmo 를 뺐다). `mmo-album.css` · `mmo-album.js` 는 셸에 남아 있으나 걸 판이 없다.

2026-12-29 2D MMORPG 게임 소개를 영상 한 편(55초 · 장면 15개) + 장면 단추로 바꿨다 — 위 12-09 줄의 구간 판(영상 11편)을 갈음한다. 세우는 일은 `mo-player.js` `setupScenes('mm','mmo')`, 짜임은 `intro.css` 끝 `#mm-intro .sc` 블록이다. 카드 단추 넷(전투 · 보스 · 컨텐츠 · 월드)이 그 묶음 첫 장면으로 건너뛰고, 세부 이름은 영상 아래 빈 띠에 진행 막대와 함께 선다(폭 840 이하는 카드 맨 위). 시작 초는 `panel-intro.html` `.sc` 단추의 `data-t` — 영상을 다시 뽑으면 `data-t` · `data-end` · `?v=`(파일 해시 앞 10자)를 같이 고친다. 「거래」를 직접 누르면 카드가 거래 저장 글로 바뀐다. 옛 영상(`media/mmo-{field-hunt,field-boss,room-fight,party,trade,mail,quest,kiln}.mp4` 등)은 이제 부르는 곳이 없지만 파일은 남겼다.
소개 판의 표는 스크립트가 아니라 **마크업**이 들고 있다 — 버튼 n번째(`.gi-it`) = 카드 n번째(`.gi-card`), 그림은 버튼의 `data-img`.
짝이 어긋나면 `intro.js` 가 콘솔 오류를 남기고 그 판을 건너뛴다. 슈팅 서버 판의 보기 줄은 `tabs.js` 가 연다(12-03 · 옛 `intro.js` `nav[data-panes]` 는 걷었다).
슈팅 전체 구조의 상자 고르기는 `intro.js` 의 `.ms[data-pick]` 이 한다(상자 `.nd[data-n]` = 같은 `data-n` 의 `.mo-card`). 구조도 짜임 `.ms` · `.nd` · `.mo-card` 는 `mo.css` 것을 빌려 쓴다.
슈팅 서버 그림은 `media/sh-*.jpg`(2026-11-25 다리 판 자동 촬영 1920×1080 을 자르지 않고 줄인 1280×720 — 찍은 판 · 고른 장은 `panel-shooter.html` 머리 주석).
2026-11-26 부터 개요 · 걷기 대시 · 점프대 순간이동 · 사격 · 근접은 `media/sh-*.mp4` 영상(1280×720 30fps · 4Mbps 상한)이고, 같은 이름 jpg 는 그 영상의 첫 장면이다. 수류탄도 12-29 에 영상으로 바꿨다.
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

상단 탭은 프로젝트 · MMORPG · MO · AI 파이프라인 · 프로토타입 순서로 고정한다. 1280px 이상에서는 프로젝트 첫 화면을 제외하고 왼쪽에 목차를 둔다(목차 맨 위의 상단 탭 이름은 상단 파란 밑줄과 같은 말이라 12-18 에 뺐다). 상단 탭은 파란 밑줄로, 왼쪽 목차는 파란 배경과 왼쪽 세로선으로 선택을 표시한다. 목차 제목은 고정하고 하위 항목만 누를 수 있다. 좁은 화면의 탭과 이름이 다르면 탭의 `data-chapter`에 목차 문구를 둔다.
MMORPG는 게임 소개(2D MMO · 3D MMO)와 서버(전체 구조 · 병목 지도 · 핵심 최적화 · 무점검 업데이트) 두 묶음을 펼친다. 실서버 화면은 2D MMO 소개 바로 아래에 이어진다(12-29). 수치는 2D MMO의 측정값이다. 좁은 화면에서는 `#mmosel`로 묶음을 고르고, `#subtabs`에는 그 묶음의 단추(`data-in` = 묶음의 `data-mmo`)만 보인다.
두 묶음 모두 `top="mmo"`를 쓰며 3D 게임 소개는 `sub="projecth"`로 기존 `#projecth` 주소를 유지한다.
스크롤 위치와 목차의 높이는 상단 탭 한 줄의 높이인 `--nav-h`를 기준으로 계산한다.
`tabs.js`의 `addGroup`이 원래 단추를 읽어 목차를 구성하고 `syncChapters`가 선택 항목의 `aria-current`를 맞춘다.
AI 파이프라인(`panel-ai.html` · `ai.css`)의 왼쪽 목차는 파이프라인 소개(전체 흐름)와 자동화(성능 최적화 · 구현 및 검증 · 스프라이트 · 맵 / 스킬)로 나뉜다. 스킬(`#ai-skill`)은 하위 탭에 `data-with="ai-map"` 을 달아 목차에서 빼고, 두 화면 제목 옆 `.sv-sw` 단추로 오간다. 개요 화면은 판 `#ov-case` · `ai-overview.css` · `ai-overview.js` · 그림 `media/ai-overview/{l1~l3,r0~r3}.webp` 이고, 줄 누르기도 `ai-overview.js` 가 맡는다. 인사이트 · 한계 숫자는 `ai-overview.js` 의 `INSIGHT_REAL` · `LIMIT_COUNT` 와 `panel-ai.html` 의 같은 숫자 · 기준 날짜를 함께 고친다. 제작 화면들은 `ai-content.html` · `ai-content.css` · `ai-content.js`, 그림은 `media/ai-content/` 에 있고, `panel-ai.html` 이 연 `#p-ai` 를 `ai-content.html` 이 닫으니 셸에서 둘을 붙여 둔다. 첫 화면 아래에 전체 목록(`.all`)이 있는 칸은 맨 위에서만 아래 화살표(`#dn`)가 뜬다 — 스킬은 전부 첫 화면에 있어 목록도 화살표도 없다. 보스방과 폐가마 굴 2층은 바닥이 외부 임시 그림이라 맵 목록에서 뺐다. NOX 회차별 기록은 MO 서버의 병목 개선(`#mo-bneck`)에만 둔다.
무점검 업데이트(`#rollout`)는 `panel-rollout.html`, `rollout.css`, `rollout.js`에서 관리한다. 두 그림의 투영과 회로는 `circuit-board.js`가 그린다. 128명 시험 수치는 MMO_Zone의 `Tools/Rollout/LIVE_PLAN.md`에 기록된 단일 PC 결과다.

MMO 성능 공정의 입체 그림과 단계 넘기기는 `ai-mmo.js`, 색과 짜임은 `ai-mmo.css`(접두어 `.amc-*`)가 맡는다. 단계 글과 실측 회차는 `panel-ai.html`의 `.amc-step` · `.amc-res`에 있다. `data-on`은 켜지는 단계, `data-show`는 그 단계에만 보이는 것이다. 개선에 들어올 때마다 다음 소스 파일이 솟고, 개선 다음은 실측으로 돌아간다. 그림 비율(1.8167)은 `ai-mmo.css`에도 적혀 있어 구역 크기를 바꾸면 함께 고친다.
무점검 업데이트 · MO 전체 구조(NOX · 슈팅) · NOX 병목 개선 · AI 성능 최적화 · AI 구현 및 검증은 들어올 때마다 바닥 → 회로 → 서버 → 이름표 차례로 선다. 차례와 시간은 `enter.js`의 표 하나에 있고, 블록 높이가 값인 NOX 병목 개선만 `mo.js`의 `play`가 맡는다.
서버의 병목 지도와 핵심 최적화는 `sections`에서 하나씩 만들고 `data-bn`으로 판을 바꾼다. 좁은 화면은 병목 개선 탭에 두 판을 이어 둔다. 실서버 화면(`#p-crender`)은 2D MMO 소개(`#p-intro`)와 함께 열리고, 옛 주소 `#crender`는 그 자리까지 내려 준다(12-29 — 그 전엔 따로 선 보기였다).
MO는 게임 소개(NOX · 슈팅)와 서버(전체 구조 · NOX 병목 개선)로 나뉜다. 프로토타입은 게임 소개(전체 영상 · 인디게임)와 아트 R&D(FPS · 2D Belt)로 나뉜다. 첫 화면은 전체 영상(`#development` · 판 `#dev-overview` · 영상과 그림 `media/overview-loop/` · 규칙은 `development.css` 끝 · 재생은 `development.js` 끝)이다. 소개는 큰 화면 하나에 아홉 편을 차례로 틀고 아래 그림 줄에서 고른다. 게임을 더하면 이 줄에도 이름 · 기획 한 줄 · 5초 안팎 영상 · 첫 그림을 같이 넣는다.
R&D 는 두 화면이다(12-27) — FPS(`#fps` · `#dev-fps`)와 벨트스크롤(`#belt` · `#dev-belt`). 왼쪽 목차는 `game` 값으로 둘 중 한 항목만 강조한다. 좁은 화면에서도 `#devsub`에 FPS와 2D Belt를 따로 둔다(12-29 — 그 전엔 R&D 한 줄로 묶고 제목 옆 단추로 바꿨다). 벨트스크롤은 영상 판(`.bb-theatre`)의 공용 재생 코드를 쓰되 분위기 칸 넷(`.bw-sc`)을 `development.js` 가 영상 안 재생 줄로 옮긴다. 공개 배포에는 영상과 포스터만 넣는다. 배경 재료에 Poly Haven(CC0) 모델이 있어 「모델 파일 없이」라고 쓰지 않는다.
인디게임(`#indie` · 판 `#dev-indie`)은 게임 다섯을 한 줄에 셋씩 같이 튼다. 칸의 영상은 소개 영상에서 플레이 구간만 잘라 소리 없이 줄인 `media/indie-loop/`이고, 누르면 소개 영상 전체(`data-full`)가 네모 창으로 뜬다. 창 밖 · ✕ · Esc 로 닫는다. 게임별 주소(`#burrowbound` · `#snow-derby` · `#over-the-fence` · `#wintergame` · `#zoo-break` = 칸의 `data-key`)는 홈과 히스토리에서 걸어 둔 것이라 살려 두었고, 열면 그 게임 창이 바로 뜬다.
FPS는 media/fps-rnd의 fps.mp4 한 편으로 시작한다. 네 편 비교를 누르면 sub, zen, toy, bot을 함께 재생한다. 구간 버튼의 data-sec는 합본의 시작 시각이다. 전환은 development.js, 배치는 fps.css에서 맡는다. 영상을 바꾸면 해당 파일의 ?v= 값도 갱신한다. 지하철 걸음은 100STYLE(CC BY 4.0)을 편집했으므로 출처를 유지한다.
MO는 화면 폭과 관계없이 `paintMo`가 `moPage`에 맞는 본문 하나만 연다. 보기를 추가할 때는 `#mosub`의 단추와 `moPages` 표를 함께 고친다(주소는 표에서 저절로 열린다).
기둥 오른쪽 경계선은 상단 메뉴 아래부터 화면 아래끝까지 닿는다 — `.wrap` 여백만큼 margin 을 음수로 당기고 padding 으로 돌려줘서 본문 자리는 그대로다(`common.css` 기둥 블록).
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
3. **DOM id** — `#p-intro` `#p-build` `#p-bneck` `#p-optimization` `#p-crender` `#p-mo` `#p-shooter` `#p-ai` `#p-work` `#scene`
   `#mmosel` `#subtabs` `#mosel` `#mosub` `#chapters` · 판 안 `#mo-intro` `#mo-build` `#mo-bneck` `#sh-intro` `#sh-build`.
   `tabs.js`의 `addGroup`이 기존 프로젝트와 보기 단추를 읽어 `#chapters`를 구성한다.
   (`#builddoor` 는 2026-10-27 에 없앴다 — 1-1 의 나가는 문은 `#p-build` 안 `.stage-ctl` 로 내려가 판과 함께 숨는다.
   2026-11-20 '다시 재생' 을 빼서 wave.js 는 이 줄을 더는 안 만진다. 대신 1280 이상에서 `scene.js` 가 문(`#p-build .stage-door`)을
   `#card` 맨 끝으로 옮긴다 — 2026-12-16부터는 모든 폭에서 `panel-build.html`이 `#card` 안에 링크를 두고, `scene.js`는 `#cardbd`에 네 구역의 목록과 상세 설명을 한 번 만든다. 이후 구역 선택은 그림 강조와 설명 표시만 바꾼다.)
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
   - *본문 폭* — PC에서 목차가 열리면 본문은 왼쪽 목차와 간격, 오른쪽 `--page-inset`을 제외한 폭을 쓴다. 목차가 없는 페이지는 양쪽에 `--page-inset`을 적용한다.
     일부 판의 CSS에는 과거 왼쪽 기둥에 맞춘 1280~1460 분기가 남아 있다. 새 규칙은 실제 본문 폭을 기준으로 정한다.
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
