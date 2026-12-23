(function(){
  /* 작업 현황(12-07) — 상위 탭 「작업 현황」(#p-work). 덩어리 카드를 세 갈래에 날짜 높이로 세운다.
     판이 숨은 채 로드될 수 있으므로(주소가 다른 탭을 가리키면 · 12-07 부터 주소 없는 첫 화면은 히스토리) 자리 잡기는 판 폭이 생길 때 한다 — 아래 ResizeObserver.
     카드 = 그 덩어리가 끝난 날 높이 · 날짜는 각 리포 git 기록(2026-12-07) · 칩 = 그 덩어리에서 한 일 넷(17px — work.css 주석)
     [끝난 날, 프로젝트, 이름, 한 줄, 그림(null = 준비 중), 갈 곳(이 페이지 안 주소 · 빈 값 = 갈 곳 없음), 진행 중, [[날짜, 칩]]] · 그림 칸에 FIG 이름을 적으면 설명 그림 */
  const board=document.getElementById("wk-board"), lh=document.getElementById("wk-lh"), pjs=document.getElementById("wk-pjs"), hero=document.getElementById("wk-hero");
  if(!board||!lh) return;
  const E=[
   ['2026.12.19','도치의 울타리','첫 여행','작은 고슴도치의 여행 이야기','media/over-the-fence/poster.webp?v=e2da945a50','#over-the-fence',0,[['12.19','울타리 밖 여행 영상']]],
   ['2026.12.18','2D MMORPG','무점검 업데이트','접속을 끊지 않고 존 서버 교체','rollout','#rollout',0,[['12.15','캐릭터를 새 존 서버로 이전'],['12.15','이전 중 장애 · 복구 시험'],['12.18','버프 · 재사용 시간 그대로 유지'],['12.18','DB 연결이 끊겨도 저장 재시도']]],
   ['2026.12.18','2D MMORPG','창고 · 강화 · 결투 · 장비','귓속말 · 친구 목록까지 새 컨텐츠 추가','media/ai-content/8-2-start.webp','#intro',0,[['12.11','귓속말 · 창고 20칸'],['12.16','장비 강화 · 친구 목록'],['12.17','1:1 결투'],['12.18','장비 칸 다섯 · 장비창']]],
   ['2026.12.17','AI 파이프라인','MMO 제작 공정','설계 · 구현 · 시험을 단계마다 승인','media/ai-content/3-map35-end.webp','#ai-content',0,[['12.10','봇 테스트를 명령 하나로 실행'],['12.14','거짓 통과 차단'],['12.15','단계별 사람 · 자동 승인'],['12.17','세 판 반복으로 흔들림 검사']]],
   ['2026.12.17','3D MMORPG','온라인 월드 · 1~4인 탑','언리얼 클라와 온라인 서버 통합','media/hist-online.jpg','#projecth',0,[['11.26','개인 탑 서버 전환 계획'],['12.15','서버 · 언리얼 통합 · 1~4인 탑'],['12.16','인증 대기열 분리'],['12.16','탑 층 전환 안정화']]],
   ['2026.12.16','AI 파이프라인','MMO 성능 공정','느린 곳 찾기 · 수정 · 비교 측정 자동화','perf','#ai',0,[['12.15','측정 환경 검사 · 판정기'],['12.15','원인 찾기 · 수정기'],['12.16','동시성 검사 · 장시간 판'],['12.16','MMO 서버에 연결']]],
   ['2026.12.15','Snow Derby','눈덩이 레이스','꼴찌일수록 큰 눈덩이 · 대표 코스 5개','media/snow-derby-poster.webp','#snow-derby',0,[['12.03','꼴찌일수록 큰 눈덩이'],['12.15','대표 경기 맵 5개'],['12.15','코스 이벤트 · 상호작용']]],
   ['2026.12.13','NOX 서버','게임 스레드 최적화','틱마다 되풀이하던 찾기 제거','noxperf','#mo-bneck',0,[['12.12','이동 충돌 후보를 틱에 한 번만'],['12.12','바닥 물건 · 문 전체 훑기 제거'],['12.13','볼 것이 있는 방만 처리'],['12.13','패킷마다 참가자 찾기 제거']]],
   ['2026.12.11','3D MMORPG','영웅 다듬기 · 로비','네 영웅 스킬 · 로비 · 전투 HUD','media/projecth/archer.webp','#projecth',0,[['11.30','로비 전투 영상 · 전투 HUD'],['12.03','로비 시작 화면 연출'],['12.10','시험의 탑 보스 전투 개편'],['12.11','궁수 불꽃 변신 · 성기사 은빛 효과']]],
   ['2026.12.08','AI 파이프라인','쓰러짐 · 주문 · 공격 원화','캐릭터 3 · 동작 7벌 · 4방향 시트 28장','media/work-ai-motions.webp','#ai-item',0,[['12.06','도사 · 도깨비 쓰러짐 4방향'],['12.07','주문 색 번쩍임 → 원화 색에 맞춤'],['12.07','쓰러짐 끝 자세를 원화로 정해 생성'],['12.08','공격 원화 색을 기준 팔레트로 고정']]],
   ['2026.12.07','NOX 서버','서버 코드 구조 정리','동기화 함수 · 방 코드를 라이브러리로 분리','media/mo-match.jpg','#mo-tech',0,[['12.03','동기화 함수 101개 분리'],['12.04','방 코드를 라이브러리로 분리'],['12.07','시험용 중계 함수 정리']]],
   ['2026.12.06','AI 파이프라인','AI 도트 동작 파이프라인','유료 도구 없이 내 PC 에서 도트 동작 생성','media/work-ai-pipeline.webp','#ai-item',0,[['12.05','자세 인식 실패 → 뼈대 손으로 찍음'],['12.06','세 방법 비교 · 그림→영상 채택'],['12.06','원화 3장 → 게임 시트 명령 하나로'],['12.06','자동 판정 · 사람과 26/27 일치']]],
   ['2026.12.03','Burrow Bound','땅굴 생존 시제품','Godot 생존 시제품 · 굴 탐험 · 협동 방어','media/burrowbound-poster.webp','#burrowbound',0,[['11.29','Godot 생존 시제품 시작'],['11.29','벽 재료 · 곤충 공격 · 방어'],['12.03','세 맵 · 친구 초대'],['12.03','열 명이 한 굴에서 출발']]],
   ['2026.11.29','NOX 서버','원작 컨텐츠 추가 이식','흡혈 · 연쇄 번개 · 무너지는 바닥 · 더미 봇','media/mo-job-warrior.jpg','#mo',0,[['11.20','흡혈 · 독 · 마나 흡수 이식'],['11.21','연쇄 번개 이식'],['11.28','더미 봇이 상대를 골라 추격'],['11.29','무너지는 바닥 · 화약통']]],
   ['2026.11.27','2D MMORPG','도트 · 사냥터 · 퀘스트','88px 도트 · 사냥터 13장 · 퀘스트 · 필드 보스','media/mmo-field-boss.jpg','#intro',0,[['11.18','전사 · 살수 88px 도트'],['11.23','사냥터 13장 · 몬스터 33종'],['11.24','퀘스트 · NPC 대화창'],['11.27','필드 보스 이무기']]],
   ['2026.11.25','3D MMORPG','영웅 · 탑','영웅 넷 · 막기 반격 · 탑 보상','media/projecth/tower.webp','#projecth',0,[['11.22','영웅 넷 · 막기 반격'],['11.23','탑 보상 상자'],['11.24','시연용 빌드 · GM 모드'],['11.25','타격감 · 스킬 아이콘']]],
   ['2026.11.25','슈팅 서버','대시 · 수류탄 · 점프대','움직임과 무기를 늘리고 대전 영상 5편 촬영','media/sh-dash.jpg','#shooter',0,[['11.19','무기 줍기'],['11.21','대시 · 수류탄'],['11.24','점프대 · 순간이동'],['11.25','대전 영상 5편 촬영']]],
   ['2026.11.18','NOX 서버','부하 한계 측정','게임 스레드 1개로 416방 · 운영 기준은 그 60%','rooms','#mo-bneck',0,[['11.10','부하 시험용 더미 클라 제작'],['11.15','시야 격자 색인으로 주변만 검사'],['11.17','통신을 ServerCore UDP 로 교체'],['11.18','게임 스레드 1개로 416방 처리']]],
   ['2026.11.18','2D MMORPG','언리얼 골격 · 웹 HUD','픽셀 글꼴 HUD · 화면 확대','media/hist-client.jpg','#crender',0,[['09.17','언리얼 클라 골격'],['10.29','웹 HUD · 픽셀 글꼴'],['11.18','화면 24칸 · 캐릭터 1.25배 확대']]],
   ['2026.11.17','슈팅 서버','몸 자세 판정 · Lyra 컨텐츠','서버가 몸 자세로 명중 판정 · 앉기 · 근접 공격','media/sh-crouch.jpg','#shooter',0,[['11.11','서버가 몸 자세로 명중 판정'],['11.13','봇 이동 경로 데이터'],['11.16','조준 동작'],['11.17','앉기 · 근접 공격 · 몸끼리 충돌']]],
   ['2026.11.17','ServerCore','서버 토대 라이브러리','2D MMORPG 에서 떼어 NOX · 슈팅과 공유',null,'#build',0,[['09.17','서버 토대를 라이브러리로 분리'],['11.03','다중 게임 스레드용 송신 묶음'],['11.05','서버 간 접속'],['11.17','UDP · 큰 버퍼 풀 · 유휴 접속 끊기']]],
   ['2026.11.16','2D MMORPG','월드 서버 · 우편','서버 간 접속 · 우편과 첨부 아이템','media/hist-mail.jpg','#intro',0,[['11.05','서버 간 접속 · 캐릭터 번호 정리'],['11.11','월드 서버 · 아이템 첨부 우편'],['11.16','빈 채널 자동 정리']]],
   ['2026.11.07','NOX 서버','로그인 · 랭크 · 운영','랭크 매칭 · 런처 · 계정 정지','media/mo-rank.jpg','#mo',0,[['10.30','랭크 매칭 · 팀 점수 ±10'],['11.01','자동 로그인 런처'],['11.03','중요 메시지 재전송'],['11.06','계정 정지 · 즉시 차단']]],
   ['2026.11.06','슈팅 서버','슈팅 서버 시작 · 되감기 판정','서버는 ServerCore, 클라는 Lyra','media/sh-walk.jpg','#shooter',0,[['11.03','이동 · 충돌 · 무기 · 경기 규칙'],['11.04','쏜 사람 시점으로 되감아 판정'],['11.04','되감기 재현 시험 도구'],['11.06','자세 표 방식 실측 후 기각']]],
   ['2026.11.03','2D MMORPG','겉모습 · 직업','무기 외형 방송 · 버프 표 · 직업','media/hist-job.jpg','#intro',0,[['10.30','무기 외형을 주변에 방송'],['11.02','버프를 표로 정의'],['11.03','직업 표 · 직업 선택 창']]],
   ['2026.10.31','2D MMORPG','DB 저장','가방 · 체력 · 위치를 한 묶음으로 저장','dbbundle','#build',0,[['09.24','가방 칸 바뀌면 곧바로 저장'],['10.13','체력 · 마력 주기적 저장'],['10.20','저장을 묶음 하나로 전환'],['10.31','안 바뀐 캐릭터는 저장에서 뺌']]],
   ['2026.10.31','3D MMORPG','3D MMORPG 시작','언리얼 전투 캐릭터 · 스킬 · HUD','media/projecth/poster.webp','#projecth',0,[['10.30','전투 캐릭터 · 스킬 · HUD'],['10.31','탑 5층 몬스터 구성']]],
   ['2026.10.27','2D MMORPG','게임 서버 모듈 분리','전투 · 스탯 · 맵 규칙을 모듈로 떼어 냄','modules','#build',0,[['10.01','전투 규칙을 모듈로 분리'],['10.08','스탯 · 레벨 규칙 분리'],['10.19','게임 서버를 13개 모듈로'],['10.27','빈 존은 갱신 건너뜀']]],
   ['2026.10.26','2D MMORPG','마을 · 파티 · 보스 · 거래','최대 8명 파티 · 방 보스 뱀왕 · 1:1 거래','media/hist-party.jpg','#intro',0,[['10.12','마을 맵 · 시작 구역'],['10.17','최대 8명 파티'],['10.18','방 보스 뱀왕 · 격노 패턴'],['10.26','아이템 · 돈을 잠그는 1:1 거래']]],
   ['2026.10.21','NOX 서버','판 결과 · 계정 DB','판 결과를 계정 DB 에 기록','media/hist-nox-record.jpg','#mo-tech',0,[['10.19','판 결과를 방에서 기록'],['10.20','로비 ↔ 게임 연결 규약'],['10.21','계정 DB 테이블 설계']]],
   ['2026.10.16','2D MMORPG','스킬','스킬 표 · 쿨타임 · 범위 판정','media/hist-skill.jpg','#intro',0,[['10.11','스킬 시전 · 쿨타임'],['10.12','스킬 표로 범위 모양 정의'],['10.14','공격력 비례 피해'],['10.16','덩치 큰 몬스터 범위 판정']]],
   ['2026.10.16','NOX 서버','로비 · 입장 토큰','로비가 토큰을 발급하고 클라 DLL 이 실어 보낸다','media/hist-nox-rooms.jpg','#mo-tech',0,[['10.10','입장 토큰 서명 · 검증'],['10.10','게임 서버 입장을 토큰 방식으로'],['10.10','클라 DLL 에 토큰 싣기'],['10.14','로비 찾기 라우터 분리']]],
   ['2026.10.02','NOX 서버','원작 규칙 이식','판 흐름 · 주문 · 길찾기 · 몬스터','media/hist-nox-rule.jpg','#mo',0,[['09.11','판 흐름 · 팀 배정'],['09.14','조준 주문 · 지속 주문'],['09.15','길찾기 구현'],['09.29','몬스터 추격 · 벽 부수기']]],
   ['2026.09.30','2D MMORPG','전투 · 성장','몬스터 · 경험치 · 바닥 아이템 · 스탯','media/hist-combat.jpg','#intro',0,[['09.20','몬스터 AI 추가'],['09.23','경험치 · 레벨업 · DB 저장'],['09.28','바닥 아이템 줍기'],['09.30','스탯 · 장착 · 피해 계산']]],
   ['2026.09.10','NOX 서버','정품 클라 둘 동시 접속','내 서버에 정품 클라 둘이 같이 들어온다','media/hist-nox-two.jpg','#mo',0,[['09.07','죽음 · 부활 패킷 해석 정정'],['09.08','정품 클라 둘 동시 입장'],['09.08','방향 바이트 결함 고침'],['09.10','소환수 · 몬스터 표시']]],
   ['2026.09.06','NOX 서버','프로토콜 해독','공개 메시지 표 242종 이식 · 실제 통신과 대조','media/mo-job-logo.jpg','#mo',0,[['09.02','공개 메시지 표 242종 이식'],['09.03','덤프 XOR 키 자동 추출'],['09.05','OpenNox 서버를 계측 도구로 활용'],['09.06','클라 없이 바이트 단위 대조']]],
   ['2026.08.23','2D MMORPG','리눅스 포팅','같은 서버를 epoll 로 리눅스에서 구동','linux','#build',0,[['07.23','플랫폼 층 분리 · epoll 에코 서버'],['08.03','리눅스에서 접속 · 이동 · 채팅 왕복'],['08.04','문자 폭을 char16_t 로 고정'],['08.23','epoll 송수신 결함 고침']]],
   ['2026.08.20','2D MMORPG','동접 6,600','시야 통보 묶기 · 좌표 14 → 9바이트','ceiling','#bneck',0,[['08.06','시야 통보를 섹터마다 한 번만'],['08.13','좌표를 정수 눈금으로 압축'],['08.19','과부하 때 새 접속 차단'],['08.20','동접 6,600 다시 측정']]],
   ['2026.07.31','2D MMORPG','전송 방식 비교 실험','RIO 구현 비교 · 이득 없는 셋은 기각','rejects','#bneck',0,[['07.20','RIO 송수신 구현'],['07.22','게임 스레드 코어 격리 기각'],['07.24','IOCP · RIO 무인 비교 도구'],['07.31','통지 묶기 · 겹쳐 보내기 기각']]],
   ['2026.07.30','2D MMORPG','웹 클라이언트 · 결함 감사','브라우저로 실서버 접속 · 결함 12건 수정','media/client-web.jpg','#crender',0,[['07.25','결함 감사 · 12건 수정'],['07.26','시야 오염 5% → 0'],['07.27','이동 연타 · 재입장 순간이동 막기'],['07.28','웹소켓 중계로 실서버 접속']]],
   ['2026.07.18','2D MMORPG','주변 방송 묶기 · DB 분리','받는 섹터마다 한 번 복사 · DB 저장은 틱 밖에서','bundle','#bneck',0,[['07.06','위치 저장을 비동기 워커로'],['07.06','DB 재연결 처리'],['07.16','받는 섹터별로 묶어 복사'],['07.18','송신 워커 쏠림 90% 고침']]],
   ['2026.06.28','2D MMORPG','송신 최적화','송신 묶기 · 스레드 분리 · 섹터 묶음 패킷','coalesce','#bneck',0,[['06.09','송신을 틱 끝 세션당 1번으로'],['06.15','송신 전용 스레드'],['06.23','섹터별 마지막 상태만 묶어 송신'],['06.28','송신 스레드 1개 → 워커 K개']]],
   ['2026.05.26','2D MMORPG','월드 나누기','섹터 · 존 · 채널로 맵을 나눈다','media/hist-world.jpg','#build',0,[['05.12','섹터 · 존으로 맵 나누기'],['05.14','모니터 서버로 지표 모으기'],['05.21','채널 이동 · 운영자 모드'],['05.26','맵 관리자를 2단 구조로 재설계']]],
   ['2026.05.11','2D MMORPG','네트워크 토대','락프리 큐 · 세션 수명 · 직렬화 버퍼','wheel','#build',0,[['04.21','락프리 스택 · 큐 구현'],['05.04','IO 개수로 세션 수명 관리'],['05.06','타이밍 휠로 무응답 끊기'],['05.11','직렬화 버퍼']]],
   ['2026.05.01','2D MMORPG','서버 골격','IOCP 서버와 게임 서버를 나눈 골격','media/client-console.jpg','#build',0,[['12.25','IOCP 서버와 게임 서버를 나눔'],['12.27','세션과 플레이어를 분리'],['05.01','에코 더미로 송수신 검증']]],
  ];

  const LANE={'2D MMORPG':0,'3D MMORPG':0,'NOX 서버':1,'슈팅 서버':1,'Burrow Bound':2,'Snow Derby':2,'도치의 울타리':2,'AI 파이프라인':2,'ServerCore':'core'};
  const CORE='<svg width="56" height="40" viewBox="0 0 150 92" aria-hidden="true"><g fill="none" stroke="#46b1ff" stroke-width="5"><path d="M75 8 128 34 75 60 22 34Z" fill="#183457"/><path d="M22 34v20l53 26 53-26V34"/></g></svg>';
  const PH='<svg width="64" height="44" viewBox="0 0 150 100" aria-hidden="true"><g fill="none" stroke="#3d5a85" stroke-width="4"><path d="M75 6 128 32 75 58 22 32Z" fill="#14233a"/><path d="M22 32v14l53 26 53-26V32M22 58v14l53 26 53-26V58"/></g></svg>';
  /* 화면이 없는 일은 큰 숫자 하나와 간단한 그림으로 — [숫자, 설명, 그림(400×225 가운데 x 222~380 · y 52~188)] */
  const r=(x,y,w,h,c='b',k=3)=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}"/>`;
  const ln=(d,c='l')=>`<path class="${c}" d="${d}"/>`;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const bars=(p,q,a,b)=>r(250,188-p,42,p,'d')+r(318,188-q,42,q,'f')+`<text class="s" x="271" y="${180-p}" text-anchor="middle">${a}</text><text class="s" x="339" y="${180-q}" text-anchor="middle">${b}</text>`;
  const box=(x,y,w,h,t,c='b')=>r(x,y,w,h,c,6)+`<text class="s" x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle">${t}</text>`;
  const FIG={
   rollout:['10초','128명 서버 이전 · 전에는 46초',box(228,74,62,92,'옛 서버','d')+box(318,74,62,92,'새 서버','f')+ln('M291 104h25m-7-6 7 6-7 6M291 136h25m-7-6 7 6-7 6','a')],
   perf:['자동 반복','측정 · 수정 · 다시 측정',box(268,56,72,32,'측정','f')+box(226,142,68,32,'수정')+box(314,142,68,32,'비교')+ln('M346 74q24 24 8 62m-5-9 5 9 9-5M308 160h-8m6-6-7 6 7 6M250 136q-10-38 12-62m-11 2 11-2 1 11','a')],
   noxperf:['−18.5%','64방 틱 처리 시간',bars(112,91,'129','105')],
   rooms:['416방','게임 스레드 1개 · 처음엔 192방',many(416,i=>`<rect class="${i<192?'d':'f'}" x="${224+(i%26)*6}" y="${84+Math.floor(i/26)*6}" width="4.4" height="4.4"/>`)],
   dbbundle:['한 묶음','바뀐 것만 모아 DB 로',box(224,58,52,32,'가방')+box(224,100,52,32,'체력')+box(224,142,52,32,'위치')+ln('M278 74h16v84h-16M278 116h40m-7-6 7 6-7 6','a')+box(322,94,58,44,'DB','f')],
   modules:['13개 모듈','게임 서버를 맡은 일별로',many(13,i=>r(228+(i%4)*39,62+Math.floor(i/4)*31,33,25,i%4?'b':'f',5))],
   linux:['epoll','윈도우 IOCP 서버를 리눅스로',box(252,64,104,40,'게임 서버','f')+ln('M278 106v30M330 106v30','a')+box(228,138,72,36,'IOCP','d')+box(308,138,72,36,'epoll')],
   ceiling:['6,600명','버티는 동접 · 전에는 5,200명',bars(88,112,'5,200','6,600')],
   rejects:['3건 기각','이득이 없으면 넣지 않는다',['코어 격리','통지 묶기','겹쳐 보내기'].map((t,i)=>box(238,60+i*42,100,32,t,'d')+ln(`M352 ${69+i*42}l14 14m0-14-14 14`,'a')).join('')],
   bundle:['−88%','주변 방송 복사 시간',many(9,i=>r(251+(i%3)*36,62+Math.floor(i/3)*36,32,32,i===4?'f':'b',4))+ln('M303 106V74m-6 7 6-7 6 7M303 122v32m-6-7 6 7 6-7M295 114h-32m7-6-7 6 7 6M311 114h32m-7-6 7 6-7 6','a')],
   coalesce:['−94%','송신 호출 횟수',many(9,i=>ln(`M228 ${64+i*13}h46`))+ln('M284 116h24m-7-6 7 6-7 6','a')+r(316,98,64,36,'f',6)],
   wheel:['한 칸만','틱마다 검사할 세션',many(16,i=>{const a=i*Math.PI/8;return`<circle class="${i===2?'f':'b'}" cx="${(304+54*Math.sin(a)).toFixed(1)}" cy="${(118-54*Math.cos(a)).toFixed(1)}" r="8"/>`})+ln('M304 118l27-27','a')],
  };
  const fig=k=>{const [n,t,a]=FIG[k];return`<svg class="wk-fig" viewBox="0 0 400 225" role="img" aria-label="${n} ${t}"><text class="n${n.length>5&&/[가-힣·]/.test(n)?' long':''}" x="22" y="132">${n}</text><text class="t" x="23" y="200">${t}</text><g transform="translate(0 -8)">${a}</g></svg>`};
  const day=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5;
  const H=h=>h?` href="${h}"`:'';   /* 갈 곳이 없는 카드는 링크가 아니다 */
  const more=(p,t,it,href,live)=>`<a class="wk-more${live?' live':''}"${H(href)} tabindex="-1"><b>${t}</b><em>${p} · 세부 ${it.length}</em><ul>${it.map(([d,x])=>`<li>${x}</li>`).join('')}</ul></a>`;
  const evs=E.map(([d,p,t,s,img,href,live,it])=>{const el=document.createElement('div');const core=LANE[p]==='core';
   el.className='wk-ev'+(live?' live':'')+(core?' core':'')+(p==='AI 파이프라인'?' ai':'');el.dataset.k=core?1:LANE[p];
   el.innerHTML=(core?`<i class="wk-arm"></i><a class="wk-card"${H(href)}>${CORE}<div class="wk-tx"><em>${p}</em><b>${t}</b><span>${s}</span></div><span class="wk-nn">세부 ${it.length}</span></a>`
    :`<i class="wk-dot"></i><a class="wk-card"${H(href)}><div class="wk-pic${img?'':' ph'}">${FIG[img]?fig(img):img?`<img src="${img}" alt="" loading="lazy">`:PH+'<small>그림 준비 중</small>'}<span class="wk-tag${live?' live':''}">${p}${live?' · 진행 중':''}</span><span class="wk-nn">세부 ${it.length}</span></div><div class="wk-tx"><b>${t}</b><span>${s}</span></div></a>`)+more(p,t,it,href,live);
   board.append(el);return el;});
  /* 마우스가 없는 화면 — 카드를 누르면 세부가 열리고, 열린 세부를 누르면 그 탭으로 간다 */
  const touch=matchMedia('(hover: none)');
  evs.forEach(e=>e.querySelector('.wk-card').addEventListener('click',ev=>{if(!touch.matches)return;ev.preventDefault();evs.forEach(o=>o!==e&&o.classList.remove('open'));e.classList.add('open');}));
  document.addEventListener('click',ev=>{if(!ev.target.closest('.wk-ev'))evs.forEach(o=>o.classList.remove('open'));});
  /* 다른 탭으로 가는 카드를 누르면 세부를 닫아 둔다 — 돌아왔을 때 열린 채로 남지 않게 */
  addEventListener('hashchange',()=>evs.forEach(o=>o.classList.remove('open')));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -10% 0px'});
  evs.forEach(e=>io.observe(e));
  /* 자리 잡기 — 앞 일과 며칠 떨어졌나만큼 내려간다(하루 PX, 긴 공백은 CAP 에서 자름, 아무리 가까워도 MIN 은 내려감).
     MIN 60 · 하루 14 — 날짜가 붙은 일끼리도 가로줄이 맞아 보이지 않을 만큼만(12-07 사용자가 60 으로 정함 · 90/하루 24 는 「벌어진 느낌」, 70 도 「좀만 더」).
     같은 갈래의 앞 카드와 겹치면 그 아래로 밀리고, 뒤 일은 늘 앞 일보다 아래(새것이 위) */
  function layout(){
   const W=board.clientWidth; if(!W) return;   /* 판이 숨어 있다 — 보일 때 ResizeObserver 가 다시 부른다 */
   board.querySelectorAll('.wk-mk,.wk-track').forEach(e=>e.remove());
   const one=innerWidth<=1100,DC=one?0:110,G=28,LW=one?W-30:Math.min(440,(W-DC-30-2*G)/3);
   const LX=k=>one?30:DC+30+k*(LW+G);
   if(!one)lh.style.gridTemplateColumns=`${DC+30-G}px repeat(3,${LW}px)`,lh.style.columnGap=G+'px';
   /* DEV LOG는 상단 메뉴로 옮겼다. 카드와 개발 이력의 오른쪽 끝은 계속 같은 폭으로 맞춘다. */
   pjs.style.maxWidth=hero.style.maxWidth=one?'':(DC+30+3*LW+2*G)+'px';   /* 프로젝트 카드도 같은 끝(12-07) · 12-08 첫 화면 묶음(.wk-hero — 아래로 단추가 판 가운데에 서게) */
   const PX=14,CAP=180,MIN=60,GAP=34,TOP=64;let prev=TOP,prevD=day(E[0][0]),last=[TOP,TOP,TOP],lastM='';const months=[];
   const pos=[];
   evs.forEach((el,i)=>{const d=E[i][0],p=E[i][1],L=LANE[p],m=d.slice(0,7);
    let y=i?prev+Math.max(MIN,Math.min(CAP,(prevD-day(d))*PX)):TOP;
    if(one)y=Math.max(TOP,last[0]);
    if(L==='core'&&!one){const x0=LX(0)+LW*.35,x1=LX(1)+LW*.65;el.style.left=x0+'px';el.style.width=(x1-x0)+'px';
     y=Math.max(y,last[0],last[1]);el.style.top=y+'px';last[0]=last[1]=y+el.offsetHeight+GAP;}
    else{const k=one?0:L;el.style.left=LX(k)+'px';el.style.width=LW+'px';y=Math.max(y,last[k]);el.style.top=y+'px';last[k]=y+el.offsetHeight+GAP;}
    if(one)last=[last[0],last[0],last[0]];
    if(m!==lastM){lastM=m;if(i)months.push({m,y});}
    pos.push(y);prev=y;prevD=day(d);});
   board.style.height=Math.max(...last)+20+'px';
   /* 왼쪽 눈금 — 달마다 그 달의 첫 일 높이(맨 위 달도 「오늘」 대신 달 이름 · 12-07 사용자) */
   {const m=E[0][0];board.insertAdjacentHTML('afterbegin',`<div class="wk-mk" style="top:${TOP+12}px">${+m.slice(5,7)}월<i>${m.slice(0,4)}</i></div>`);}
   months.forEach(({m,y})=>board.insertAdjacentHTML('afterbegin',`<div class="wk-mk" style="top:${y+12}px">${+m.slice(5)}월<i>${m.slice(0,4)}</i></div>`));
   /* 갈래 줄 — 맨 위(오늘)부터 그 갈래 첫 일까지 · 어두운 한 색(채우기를 뺀 까닭 · 점이 한 모양인 까닭은 work.css .wk-track) */
   const n=one?1:3;for(let k=0;k<n;k++){let bot=0;evs.forEach((el,i)=>{const L=LANE[E[i][1]];if(one||L===k)bot=Math.max(bot,pos[i]+27);});
    const x=LX(k)-20;board.insertAdjacentHTML('afterbegin',`<i class="wk-track" style="left:${x}px;top:0;height:${bot}px"></i>`);}
   if(!one)evs.forEach((el,i)=>{if(LANE[E[i][1]]==='core'){const a=el.querySelector('.wk-arm');a.style.left=(LX(0)-20-parseFloat(el.style.left))+'px';a.style.width=(LX(1)-LX(0))+'px';a.style.zIndex=-1;}});
   /* 한 화면에 같이 들어오는 카드는 갈래 차례로 조금씩 늦게 */
   evs.forEach(e=>{const c=e.querySelector('.wk-card');c.style.transitionDelay=one?'0s':(+e.dataset.k*.09)+'s';});
   }
  /* 판이 보이거나 폭이 바뀔 때마다 다시 — 창 크기 바꾸기 · 탭 열기 둘 다 판 폭으로 잡힌다 */
  let lastW=0;new ResizeObserver(()=>{const w=board.clientWidth;if(w&&w!==lastW){lastW=w;layout();}}).observe(board);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);

  /* 평소엔 중앙 영상 하나, 넘기는 동안에만 두 영상을 이어서 재생한다.
     스크롤·탭 이동으로 멈춘 영상은 돌아오면 이어 재생하지만 직접 멈춘 경우에는 다음 카드에서도 기다린다. */
  function initProjects(root){
    const carousel=root.querySelector('.wk-carousel'),template=root.querySelector('.wk-feature');
    const pause=root.querySelector('.wk-pause'),stamp=root.querySelector('.wk-stamp'),bar=root.querySelector('.wk-progress i');
    const status=root.querySelector('.wk-status'),picker=root.querySelector('.wk-sw');
    const games=[...picker.querySelectorAll('button')],dots=[...root.querySelectorAll('.wk-dots button')];
    const sides=root.querySelectorAll('.wk-peek'),copies=[...root.querySelectorAll('.wk-short')];
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const scenes={
      mmo:[[0,'필드 보스'],[6.6,'초가마을'],[10.1,'세 직업 사냥'],[14.7,'거래'],[17.1,'장비 착용'],[18.8,'1:1 결투'],[20.9,'들판'],[22.2,'광산'],[23.5,'바닷속 마을'],[24.8,'폐허'],[26.1,'한 맵에 400명 (시험 캐릭터)']],
      '3d':[[0,'성기사 · 도약'],[1.55,'성기사 · 끌어당기기'],[2.3,'성기사 · 회전 베기'],[4,'궁수 · 화살비'],[5.9,'궁수 · 구르기'],[6.77,'궁수 · 집중 사격'],[8.45,'궁수 · 부채꼴 연사'],[10.4,'마법사 · 블랙홀'],[14,'검사 · 광역 빙결']],
      nox:[[0,'NOX']], sh:[[0,'슈팅 플레이']],
      ai:[[0,'측정 · 수정 · 검증'],[3.9,'AI 도트 동작 생성']],
      burrow:[[0,'Burrow Bound']], snow:[[0,'Snow Derby']]
    };
    // 양옆에 보일 위치를 원본 영상 폭에 대한 비율로 지정한다.
    const focus={mmo:.51,'3d':.52,nox:.69,sh:.38,ai:.76,burrow:.73,snow:.47};
    const wrap=i=>(i+dots.length)%dots.length;
    const duration=620/1.8;
    let current=0,requested=0,indie=games[0].dataset.k;
    let visible=false,stopped=reduce.matches,frame=0,leaving=null,queued=null;
    let primed=false,rehearsal=null;

    // 한 카드에 한 재생기를 둔다. 화면에 가까워지기 전에는 영상 주소를 지정하지 않는다.
    copies.forEach(copy=>copy.remove());
    template.remove();
    template.querySelector('video').removeAttribute('poster');
    function makeCard(copy){
      const key=copy.dataset.k,el=template.cloneNode(true);
      const box=el.querySelector('.wk-vbox'),video=box.querySelector('video'),face=el.querySelector('.wk-face');
      const ratio=key==='3d'?2:(key==='ai'?1.6:16/9)*(key==='burrow'?1.12:1);
      el.dataset.k=key;
      box.style.setProperty('--ratio',ratio);
      video.muted=true;
      video.setAttribute('aria-label',copy.querySelector('.wk-kicker').textContent+' 무음 미리보기');
      copy.hidden=false;
      face.append(copy);
      return {key,el,box,video,face,copy,ratio,cover:el.querySelector('.wk-cover')};
    }
    const cards=new Map(copies.map(copy=>{
      const card=makeCard(copy);
      carousel.insertBefore(card.el,picker);
      return [card.key,card];
    }));
    const cardAt=i=>cards.get(wrap(i)===dots.length-1?indie:dots[wrap(i)].dataset.k);
    let active=cardAt(0);
    function updateProgress(){
      const {video,copy,key}=active;
      const time=video.currentTime;
      bar.style.transform='scaleX('+(video.duration?time/video.duration:0)+')';
      let name=copy.dataset.posterLabel;
      if(video.error)name='미리보기 이미지';
      else if(!name||video.readyState>=2){
        for(const [start,label] of scenes[key]){
          if(time<start)break;
          name=label;
        }
      }
      if(stamp.textContent!==name)stamp.textContent=name;
    }
    function tick(){
      updateProgress();
      if(!active.video.paused)frame=requestAnimationFrame(tick);
    }
    function reflect(){
      cancelAnimationFrame(frame);
      const video=active.video;
      pause.hidden=!!video.error;
      pause.classList.toggle('playing',!video.paused);
      pause.setAttribute('aria-label',video.paused?'영상 재생':'영상 일시정지');
      tick();
    }
    function load(card){
      const {video,copy,key}=card;
      if(video.hasAttribute('src'))return;
      video.poster=copy.dataset.poster;
      video.preload='auto';
      video.src=copy.dataset.video||'media/work-show-'+key+'.mp4';
    }
    function sync(){
      const shown=visible&&!document.hidden;
      if(shown)load(active);
      for(const card of cards.values()){
        const video=card.video;
        if(!shown||stopped||video.error||(card!==active&&card!==leaving)){
          if(!video.paused)video.pause();
        }else if(video.paused){
          video.play().catch(()=>{if(card===active)reflect();});
        }
      }
      if(shown){
        load(cardAt(current-1));
        load(cardAt(current+1));
        prepareMotion();
      }else clearRehearsal();
      reflect();
    }
    for(const card of cards.values()){
      const {video,copy}=card;
      video.addEventListener('loadeddata',()=>{
        // 첫 프레임이 있으면 옆 카드에도 그 장면을 그대로 보여 준다.
        video.removeAttribute('poster');
        if(card===active)updateProgress();
        prepareMotion();
      });
      video.addEventListener('error',()=>{
        video.poster=copy.dataset.poster;
        if(card===active)reflect();
      });
      for(const event of ['playing','pause','seeked']){
        video.addEventListener(event,()=>{if(card===active)reflect();});
      }
    }
    pause.addEventListener('click',()=>{stopped=!active.video.paused;sync();});
    document.addEventListener('visibilitychange',sync);

    // 폭을 100으로 두고 위치와 가림 영역을 구한다. 카드의 가로세로 비율은 항상 같다.
    // 양옆의 13.5 중 안쪽 1.5는 중앙 카드 뒤로 들어간다.
    const width=76,edge=(100-width)/2,peek=edge+1.5,travel=100-peek-edge;
    function geometry(){
      const {height,width}=carousel.getBoundingClientRect();
      const mobileHeight=parseFloat(getComputedStyle(active.face).paddingTop);
      return {aspect:width/height,frontHeight:mobileHeight?mobileHeight/height:1};
    }
    function pose(card,side,f,{aspect,frontHeight}){
      const scale=.84+.16*f,w=width*scale;
      const x=side>0?100-peek-travel*f:peek+travel*f-w;
      const margin=edge*f*f,cut=Math.max(0,side>0?x+w-100+margin:margin-x);
      const trim=cut*100/w,mask=side>0?'0 '+trim+'% 0 0':'0 0 0 '+trim+'%';
      const panel={transform:'translate3d('+x+'cqw,0,0) scale('+scale+')',
        clipPath:'inset('+mask+' round var(--tuck))'};

      // 영상의 초점만 옆 장면에서 중앙으로 옮긴다. 모바일은 영상 아래에 설명을 둔다.
      const mobile=frontHeight<1,ratio=card.ratio;
      const view=width*aspect/100,strip=peek*aspect/100;
      const area=mobile?view:view*.69;
      const front=card.key==='ai'?Math.min(frontHeight,area/ratio):Math.max(frontHeight,area/ratio);
      const back=Math.max(.84,strip/ratio);
      const backX=Math.min(0,Math.max(strip-back*ratio,strip*.5-focus[card.key]*back*ratio));
      const frontX=view-(area+front*ratio)/2;
      const near=(side<0?cut:0)*aspect/100,far=(side>0?w-cut:w)*aspect/100;
      const size=Math.max(back*(1-f)+front*f,mobile?(far-near)/ratio:0);
      const offset=side<0?view*.84-strip:0;
      const ideal=(backX+offset)*(1-f)+frontX*f;
      const left=card.key==='ai'?ideal:Math.min(mobile?near:Infinity,Math.max(ideal,far-size*ratio));
      const top=((.84-back)*(1-f)+(frontHeight-front)*f)/2;
      const film={transform:'translate3d('+100*left/(scale*ratio)+'%,'+100*top/scale+'%,0) scale('+size/scale+')'};
      return {panel,film,caption:{translate:-side*trim*width/100+'cqw 0'}};
    }
    function position(){
      if(!carousel.offsetWidth)return;
      const bounds=geometry();
      for(const card of cards.values()){
        const seat=card.el.dataset.seat;
        if(seat==='off')continue;
        const {panel,film}=pose(card,Number(seat)||1,seat==='0'?1:0,bounds);
        card.el.style.transform=panel.transform;
        card.el.style.clipPath=seat==='0'?'':panel.clipPath;
        card.box.style.transform=film.transform;
      }
      return bounds;
    }
    function place(){
      const prev=cardAt(current-1),next=cardAt(current+1);
      for(const card of cards.values()){
        card.el.dataset.seat=card===active?'0':card===prev?'-1':card===next?'1':'off';
        card.el.inert=card!==active;
      }
      picker.hidden=!games.some(item=>item.dataset.k===active.key);
      games.forEach(item=>item.setAttribute('aria-pressed',item.dataset.k===active.key));
      dots.forEach((item,index)=>item.setAttribute('aria-pressed',index===current));
      sides.forEach(side=>{
        const step=Number(side.dataset.step),label=dots[wrap(current+step)].getAttribute('aria-label');
        side.dataset.k=cardAt(current+step).key;
        side.querySelector('span').textContent=label;
        side.setAttribute('aria-label',(step<0?'이전':'다음')+' 프로젝트 · '+label);
        side.hidden=false;
      });
      return position();
    }

    function animate(list,el,frames,length=1,delay=0,easing='linear'){
      const animation=el.animate(frames,{duration:duration*length,delay:duration*delay,easing,fill:'both'});
      list.push(animation);
      return animation;
    }
    function glide(list,card,side,inward,bounds){
      const panel=[],film=[],caption=[];
      for(let i=0;i<=48;i++){
        const t=i/48,u=1-t,p=1-u*u*u*(1+3*t+2.2*t*t);
        const f=(inward?p:1-p)-2.2*.54*4*p*(1-p)/travel;
        const point=pose(card,side,f,bounds);
        panel.push(point.panel);
        film.push(point.film);
        caption.push(point.caption);
      }
      card.el.dataset.flow=inward?'in':'out';
      const fade=inward?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}];
      animate(list,card.face,fade,.46,inward ? .27:.17,'ease-in-out');
      animate(list,card.copy,fade,inward ? .4:.31,inward ? .49:.04,'ease-in-out');
      animate(list,card.cover,[...fade].reverse(),inward ? .285:.22,inward ? .62:.105,'ease-in-out');
      if(side<0)animate(list,card.copy,caption);
      animate(list,card.box,film);
      // 카드가 떨어져 있는 순간에만 앞뒤 순서를 바꾼다.
      if(inward)animate(list,card.el,[{zIndex:2},{zIndex:2,offset:.42},{zIndex:4,offset:.421},{zIndex:4}]);
      return animate(list,card.el,panel);
    }

    // 첫 화면과 양옆 영상이 준비되면 임시 카드로 전환의 주요 시점만 미리 그린다.
    // 원본 영상과 선택은 건드리지 않고 조작이 시작되면 즉시 정리한다.
    let painted=!window.PerformanceObserver?.supportedEntryTypes?.includes('paint');
    function clearRehearsal(){
      if(!rehearsal)return;
      cancelAnimationFrame(rehearsal.frame);
      rehearsal.list.forEach(a=>a.cancel());
      rehearsal.layer.remove();
      rehearsal=null;
    }
    function prepareMotion(){
      if(primed||!painted||!visible||document.hidden||reduce.matches||!carousel.offsetWidth)return;
      if([active,cardAt(current-1),cardAt(current+1)].some(card=>card.video.readyState<2))return;
      primed=true;
      const layer=document.createElement('div'),list=[],bounds=geometry();
      layer.className='wk-rehearsal';
      layer.inert=true;
      rehearsal={layer,list,frame:0};
      for(const inward of [false,true]){
        const source=inward?cardAt(current+1):active;
        const card=makeCard(source.copy.cloneNode(true));
        const still=document.createElement('canvas');
        still.className='wk-video';
        still.width=source.video.videoWidth;
        still.height=source.video.videoHeight;
        still.getContext('2d')?.drawImage(source.video,0,0);
        card.video.replaceWith(still);
        card.el.dataset.seat=inward?'0':'-1';
        layer.append(card.el);
        glide(list,card,inward?1:-1,inward,bounds);
      }
      carousel.append(layer);
      const samples=[.03,.22,.49,.72,.89,1];
      function sample(){
        if(!samples.length){clearRehearsal();return;}
        const time=samples.shift()*duration;
        list.forEach(a=>a.currentTime=time);
        rehearsal.frame=requestAnimationFrame(sample);
      }
      sample();
    }
    if(!painted){
      const observer=new PerformanceObserver(entries=>{
        if(!entries.getEntriesByName('first-contentful-paint').length)return;
        observer.disconnect();
        painted=true;
        prepareMotion();
      });
      observer.observe({type:'paint',buffered:true});
    }

    // 표시점 여섯 개 중 인디만 같은 자리에서 두 설명·영상·상세 링크를 바꾼다.
    function select(index,game){
      requested=wrap(index);
      // 연속 입력 때는 이동 중인 카드를 끊지 않고 마지막 선택만 이어서 처리한다.
      if(leaving){queued={index:requested,game};return;}
      if(current===requested&&(!game||game===active.key))return;
      primed=true;
      clearRehearsal();
      const step=requested===wrap(current+1)?1:requested===wrap(current-1)?-1:0;
      const old=active,retiring=cardAt(current-step);
      if(game)indie=game;
      current=requested;
      active=cardAt(current);
      const bounds=place();
      status.textContent=active.copy.querySelector('.wk-kicker').textContent+' · '+active.copy.querySelector('h3').textContent;
      if(reduce.matches||!bounds){sync();return;}
      leaving=old;
      sync();
      const list=[],fadeIn=[{opacity:0},{opacity:1}];
      let last;
      if(step){
        const waiting=cardAt(current+step);
        retiring.el.dataset.flow='back';
        animate(list,retiring.el,[{opacity:1,zIndex:1},{opacity:0,zIndex:1}],.29,0,'ease-in');
        animate(list,waiting.el,[{opacity:0,zIndex:1,translate:-step*6+'cqw 0'},
          {opacity:1,zIndex:1,translate:'0 0'}],.43,.39,'ease-out');
        sides.forEach(side=>{
          animate(list,side,[{opacity:1},{opacity:0,offset:.11},{opacity:0,offset:.64},{opacity:1,offset:.91},{opacity:1}]);
          animate(list,side.querySelector('span'),fadeIn,.27,.64);
        });
        glide(list,old,-step,false,bounds);
        last=glide(list,active,step,true,bounds);
      }else{
        // 멀리 떨어진 표시점과 인디 전환은 짧게 바꾼다.
        old.el.dataset.flow='out';
        animate(list,old.face,[{opacity:1},{opacity:1}],.36);
        animate(list,old.cover,[{opacity:0},{opacity:0}],.36);
        last=animate(list,active.el,fadeIn,.36,0,'ease-out');
      }
      for(const control of [picker,pause.parentElement,bar.parentElement]){
        if(!control.hidden)animate(list,control,fadeIn,step ? .16:.12,step ? .82:.24);
      }
      last.onfinish=()=>{
        list.forEach(a=>a.cancel());
        for(const card of [old,active,retiring])delete card.el.dataset.flow;
        leaving=null;
        const next=queued;
        queued=null;
        sync();
        if(next)select(next.index,next.game);
      };
    }
    function stepBy(step){select(requested+step);}
    sides.forEach(side=>side.addEventListener('click',()=>stepBy(Number(side.dataset.step))));
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i)));
    games.forEach(game=>game.addEventListener('click',()=>select(dots.length-1,game.dataset.k)));
    root.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
      e.preventDefault();
      stepBy(e.key==='ArrowLeft'?-1:1);
      dots[requested].focus({preventScroll:true});
    });
    // 위아래 스크롤은 브라우저에 맡기고, 가로로 넘긴 뒤 생기는 클릭만 막는다.
    let start,swiped=false;
    root.addEventListener('pointerdown',e=>{
      swiped=false;
      start=e.isPrimary&&e.button===0?e:null;
    });
    root.addEventListener('pointercancel',()=>start=null);
    root.addEventListener('pointerup',e=>{
      if(!start||start.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>1.35*Math.abs(dy)){
        swiped=true;
        stepBy(dx<0?1:-1);
      }
    });
    root.addEventListener('click',e=>{
      if(swiped&&e.detail){swiped=false;e.preventDefault();e.stopPropagation();}
    },true);

    place();
    new ResizeObserver(position).observe(carousel);
    root.querySelector('.wk-under').hidden=false;
    root.querySelector('.wk-dots').hidden=false;
    // 다른 탭으로 가서 판이 숨겨지는 경우도 함께 처리한다.
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].intersectionRatio>=.24;
      sync();
    },{threshold:.24}).observe(carousel);
  }
  initProjects(pjs);

  /* 아래로 — 날짜순 이력(.wk-sub 줄)으로 */
  const down=document.querySelector('#p-work .wk-down'),sub=document.querySelector('#p-work .wk-sub');
  if(down&&sub)down.addEventListener('click',()=>sub.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
})();
