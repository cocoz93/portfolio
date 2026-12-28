(function(){
  /* 작업 현황(12-07) — 상위 탭 「작업 현황」(#p-work). 덩어리 카드를 네 갈래에 달 높이로 세운다.
     판이 숨은 채 로드될 수 있으므로(주소가 다른 탭을 가리키면 · 12-07 부터 주소 없는 첫 화면은 히스토리) 자리 잡기는 판 폭이 생길 때 한다 — 아래 ResizeObserver.
     카드 = 그 덩어리가 끝난 날 높이 · 날짜는 각 리포 git 기록(2026-12-07) · 칩 = 그 덩어리에서 한 일 넷(17px — work.css 주석)
     [끝난 날, 프로젝트, 이름, 한 줄, 그림(null = 준비 중), 갈 곳(이 페이지 안 주소 · 빈 값 = 갈 곳 없음), 진행 중, [[날짜, 칩]]] · 그림 칸에 FIG 이름을 적으면 설명 그림 */
  const board=document.getElementById("wk-board"), lh=document.getElementById("wk-lh"), pjs=document.getElementById("wk-pjs"), hero=document.getElementById("wk-hero");
  if(!board||!lh) return;
  const E=[
   ['2026.12.25','아트 한계 R&D','FPS 그림체 네 가지','실사 · 애니 · 장난감 · 만화풍','media/overview-loop/sub.webp','#fps',0,[['12.25','실사풍 · 지하철'],['12.25','애니풍'],['12.25','장난감풍'],['12.25','만화풍']]],
   ['2026.12.24','2D MMORPG','장비 겉모습','입은 옷과 무기가 캐릭터에 그대로 표시','media/hist-gear.webp','#ai-item',0,[['12.23','전사 칼 26자루 · 휘두르기 궤적'],['12.23','걸을 때 땅 떨림 제거'],['12.24','옷 28벌 · 무기 19자루 추가'],['12.24','바닥에 떨어진 장비 그림']]],
   ['2026.12.23','3D MMORPG','온라인 탑 몬스터 · 달빛 조명','몬스터 5종 추가 · 탑과 마을 화면 개선','media/hist-tower-mobs.jpg','#projecth',0,[['12.23','몬스터 5종 · 체력바'],['12.23','영웅 스킬 판정 시점 정리'],['12.23','달빛 · 스킬 빛'],['12.23','마을 배치 · 사냥터 보강']]],
   ['2026.12.23','동물원 대탈출','야간 동물원 탈출','손전등을 피해 달아나는 동물들','media/zoo-break/poster.webp?v=b760f662cd','#zoo-break',0,[['12.22','첫 버전'],['12.22','손전등 · 추격자 개선'],['12.23','새 동물 넷'],['12.23','입체 간판 제목 화면']]],
   ['2026.12.23','도치의 울타리','첫 여행','작은 고슴도치의 여행 이야기','media/over-the-fence/poster.webp?v=e2da945a50','#over-the-fence',0,[['12.19','울타리 밖 여행 영상'],['12.23','화면 12개를 수첩 디자인으로 교체']]],
   ['2026.12.22','NOX 서버','성능 공정 연결','2D MMO 의 성능 공정으로 NOX 도 측정','noxadp','#ai',0,[['12.20','서버 · 더미 자동 실행'],['12.20','고치기 전후 번갈아 측정'],['12.20','함수별 시간 측정']]],
   ['2026.12.22','Burrow Bound','첫 탐험 연습 · 도트 통일','처음 하는 사람을 위한 안내와 화면 정리','media/overview-loop/burrow.webp','#burrowbound',0,[['12.22','첫 탐험 연습 · 시작 메뉴'],['12.22','굴 · 벌레 · 캐릭터 도트 통일'],['12.22','한 칸에 겹치지 않게 처리'],['12.22','끊김 없는 걸음']]],
   ['2026.12.20','겨울나기','동물 협동 생존 시작','규칙 · 서버 · 웹 화면까지 첫 판','media/overview-loop/winter.webp','#wintergame',0,[['12.20','게임 규칙 · AI 동물'],['12.20','서버 · 웹 화면'],['12.20','먹과 불빛 그림체']]],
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
   ['2026.08.20','2D MMORPG','동접 한계 7,200','시야 통보 묶기 · 좌표 14 → 9바이트','ceiling','#bneck',0,[['08.06','시야 통보를 섹터마다 한 번만'],['08.13','좌표를 정수 눈금으로 압축'],['08.19','과부하 때 새 접속 차단'],['08.20','좌표 압축 효과 다시 측정']]],
   ['2026.07.31','2D MMORPG','전송 방식 비교 실험','RIO 구현 비교 · 이득 없는 셋은 기각','rejects','#bneck',0,[['07.20','RIO 송수신 구현'],['07.22','게임 스레드 코어 격리 기각'],['07.24','IOCP · RIO 무인 비교 도구'],['07.31','통지 묶기 · 겹쳐 보내기 기각']]],
   ['2026.07.30','2D MMORPG','웹 클라이언트 · 결함 감사','브라우저로 실서버 접속 · 결함 12건 수정','media/client-web.jpg','#crender',0,[['07.25','결함 감사 · 12건 수정'],['07.26','시야 오염 5% → 0'],['07.27','이동 연타 · 재입장 순간이동 막기'],['07.28','웹소켓 중계로 실서버 접속']]],
   ['2026.07.18','2D MMORPG','주변 방송 묶기 · DB 분리','받는 섹터마다 한 번 복사 · DB 저장은 틱 밖에서','bundle','#bneck',0,[['07.06','위치 저장을 비동기 워커로'],['07.06','DB 재연결 처리'],['07.16','받는 섹터별로 묶어 복사'],['07.18','송신 워커 쏠림 90% 고침']]],
   ['2026.06.28','2D MMORPG','송신 최적화','송신 묶기 · 스레드 분리 · 섹터 묶음 패킷','coalesce','#bneck',0,[['06.09','송신을 틱 끝 세션당 1번으로'],['06.15','송신 전용 스레드'],['06.23','섹터별 마지막 상태만 묶어 송신'],['06.28','송신 스레드 1개 → 워커 K개']]],
   ['2026.05.26','2D MMORPG','월드 나누기','섹터 · 존 · 채널로 맵을 나눈다','media/hist-world.jpg','#build',0,[['05.12','섹터 · 존으로 맵 나누기'],['05.14','모니터 서버로 지표 모으기'],['05.21','채널 이동 · 운영자 모드'],['05.26','맵 관리자를 2단 구조로 재설계']]],
   ['2026.05.11','2D MMORPG','네트워크 토대','락프리 큐 · 세션 수명 · 직렬화 버퍼','wheel','#build',0,[['04.21','락프리 스택 · 큐 구현'],['05.04','IO 개수로 세션 수명 관리'],['05.06','타이밍 휠로 무응답 끊기'],['05.11','직렬화 버퍼']]],
   ['2026.05.01','2D MMORPG','서버 골격','IOCP 서버와 게임 서버를 나눈 골격','media/client-console.jpg','#build',0,[['12.25','IOCP 서버와 게임 서버를 나눔'],['12.27','세션과 플레이어를 분리'],['05.01','에코 더미로 송수신 검증']]],
  ];

  /* 처음엔 대표 열둘(갈래마다 셋)만 세우고, 단추를 누르면 달마다 전부 편다 — 다 펴면 길어서 센 결과가 끝에 묻힌다(12-27) */
  const PICK=new Set(['무점검 업데이트','동접 한계 7,200','송신 최적화','부하 한계 측정','슈팅 서버 시작 · 되감기 판정','정품 클라 둘 동시 접속','MMO 제작 공정','MMO 성능 공정','AI 도트 동작 파이프라인','FPS 그림체 네 가지','야간 동물원 탈출','땅굴 생존 시제품']);
  let full=false;
  const LANE={'2D MMORPG':0,'3D MMORPG':0,'NOX 서버':1,'슈팅 서버':1,'Burrow Bound':3,'Snow Derby':3,'도치의 울타리':3,'겨울나기':3,'동물원 대탈출':3,'아트 한계 R&D':3,'AI 파이프라인':2,'ServerCore':'core'};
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
   noxadp:['같은 공정','서버 두 종류를 한 방식으로',box(268,56,72,36,'성능 공정','f')+box(224,142,72,36,'2D MMO')+box(312,142,72,36,'NOX')+ln('M304 92v24M260 142v-26h88v26')],
   noxperf:['−18.5%','64방 틱 처리 시간',bars(112,91,'129','105')],
   rooms:['416방','게임 스레드 1개 · 처음엔 192방',many(416,i=>`<rect class="${i<192?'d':'f'}" x="${224+(i%26)*6}" y="${84+Math.floor(i/26)*6}" width="4.4" height="4.4"/>`)],
   dbbundle:['한 묶음','바뀐 것만 모아 DB 로',box(224,58,52,32,'가방')+box(224,100,52,32,'체력')+box(224,142,52,32,'위치')+ln('M278 74h16v84h-16M278 116h40m-7-6 7 6-7 6','a')+box(322,94,58,44,'DB','f')],
   modules:['13개 모듈','게임 서버를 맡은 일별로',many(13,i=>r(228+(i%4)*39,62+Math.floor(i/4)*31,33,25,i%4?'b':'f',5))],
   linux:['epoll','윈도우 IOCP 서버를 리눅스로',box(252,64,104,40,'게임 서버','f')+ln('M278 106v30M330 106v30','a')+box(228,138,72,36,'IOCP','d')+box(308,138,72,36,'epoll')],
   ceiling:['7,200명','버티는 동접 · 전에는 5,200명',bars(88,122,'5,200','7,200')],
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
   el.className='wk-ev'+(live?' live':'')+(core?' core':'');el.dataset.k=core?1:LANE[p];
   el.innerHTML=(core?`<i class="wk-arm"></i><a class="wk-card"${H(href)}>${CORE}<div class="wk-tx"><em>${p}</em><b>${t}</b><span>${s}</span></div><span class="wk-nn">세부 ${it.length}</span></a>`
    :`<i class="wk-dot"></i><a class="wk-card"${H(href)}><div class="wk-pic${img?'':' ph'}">${FIG[img]?fig(img):img?`<img src="${img}" alt="" loading="lazy">`:PH+'<small>그림 준비 중</small>'}<span class="wk-tag${live?' live':''}">${p}${live?' · 진행 중':''}</span><span class="wk-nn">세부 ${it.length}</span></div><div class="wk-tx"><b>${t}</b><span>${s}</span></div></a>`)+more(p,t,it,href,live);
const date=document.createElement('time');
   date.dateTime=d.replaceAll('.','-');
   date.textContent=d.slice(5);
   date.title=d;
   el.querySelector('.wk-tx').prepend(date);
   board.append(el);return el;});
  /* 마우스가 없는 화면 — 카드를 누르면 세부가 열리고, 열린 세부를 누르면 그 탭으로 간다 */
  const touch=matchMedia('(hover: none)');
  evs.forEach(e=>e.querySelector('.wk-card').addEventListener('click',ev=>{if(!touch.matches)return;ev.preventDefault();evs.forEach(o=>o!==e&&o.classList.remove('open'));e.classList.add('open');}));
  document.addEventListener('click',ev=>{if(!ev.target.closest('.wk-ev'))evs.forEach(o=>o.classList.remove('open'));});
  /* 다른 탭으로 가는 카드를 누르면 세부를 닫아 둔다 — 돌아왔을 때 열린 채로 남지 않게 */
  addEventListener('hashchange',()=>evs.forEach(o=>o.classList.remove('open')));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -10% 0px'});
  evs.forEach(e=>io.observe(e));
  /* 자리 잡기 — 달마다 새로 시작하고, 달 안에서는 갈래별로 새것부터 붙여 쌓는다(12-26 「화면에 꽉 차 보이게」).
     갈래끼리 가로줄은 맞추지 않는다 — 그 달 첫 카드가 새것인 갈래부터 STEP 씩 내려 어긋나게 둔다
     (12-07 사용자가 60 으로 정함 · 90 은 「벌어진 느낌」, 70 도 「좀만 더」 · 12-26 에 맞췄다가 다시 지적받음) */
  function layout(){
   const W=board.clientWidth; if(!W) return;   /* 판이 숨어 있다 — 보일 때 ResizeObserver 가 다시 부른다 */
   board.querySelectorAll('.wk-mk,.wk-track').forEach(e=>e.remove());
   /* 카드 폭 = 네 갈래(12-26 AI 와 인디를 나눔)가 첫 화면 폭을 꽉 채우는 만큼(12-26 「네모 하나마다 너무 큰 거 같은데」 — 440 → 340 → 270 → 꽉 차게 약 311). 갈래 사이는 44 로 붙이고 묶음 전체를 첫 화면 가운데에 둔다(OFF).
      한 갈래로 이어 붙인 화면에선 440 까지 */
   const one=innerWidth<=1200,DC=one?0:110,FULL=one?0:Math.min(440,(W-DC-30-56)/3)*3+56,G=one?0:44,DL=full?DC:0,ALL=FULL+DC-DL,LW=one?Math.min(440,W-30):Math.floor((ALL-3*G)/4),OFF=one?0:Math.floor((ALL-4*LW-3*G)/2);
   /* 대표만 볼 때는 달 눈금 칸(DC)이 비므로 카드가 그 폭까지 나눠 쓴다 — 전체 폭은 편 때와 같다 */
   const LX=k=>one?30:OFF+DL+30+k*(LW+G);
   if(!one)lh.style.gridTemplateColumns=`repeat(4,${LW}px)`,lh.style.columnGap=G+'px',lh.style.paddingLeft=LX(0)+'px';
   /* 이력은 프로젝트 영상과 폭을 따로 계산한다. */
   const GAP=26,TOP=24,STEP=60;let seen=[],base=TOP;let last=[TOP,TOP,TOP,TOP],lastM='';const months=[];
   const pos=[];
   evs.forEach((el,i)=>{const d=E[i][0],p=E[i][1],L=LANE[p],m=d.slice(0,7);
    el.hidden=!full&&!PICK.has(E[i][2]);if(el.hidden){pos.push(-1);return;}
    if(full&&m!==lastM&&!one){if(i)base=Math.max(...last)+30;last=last.map(()=>base);seen=[];}
    if(!one)for(const k of L==='core'?[0,1]:[L])if(!seen.includes(k)){last[k]=base+seen.length*STEP;seen.push(k);}
    let y=TOP;
    if(one)y=Math.max(TOP,last[0]);
    if(L==='core'&&!one){const x0=LX(0)+LW*.35,x1=LX(1)+LW*.65;el.style.left=x0+'px';el.style.width=(x1-x0)+'px';
     y=Math.max(y,last[0],last[1]);el.style.top=y+'px';last[0]=y+el.offsetHeight+GAP;last[1]=last[0]+STEP;}   /* 두 갈래에 걸친 카드 뒤에도 다시 어긋나게 */
    else{const k=one?0:L;el.style.left=LX(k)+'px';el.style.width=LW+'px';y=Math.max(y,last[k]);el.style.top=y+'px';last[k]=y+el.offsetHeight+GAP;}
    if(one)last=[last[0],last[0],last[0],last[0]];
    if(full&&m!==lastM){lastM=m;if(i)months.push({m,y});}
    pos.push(y);});
   board.style.height=Math.max(...last)+20+'px';
   /* 왼쪽 눈금 — 달마다 그 달의 첫 일 높이(맨 위 달도 「오늘」 대신 달 이름 · 12-07 사용자) */
   if(full){const m=E[0][0];board.insertAdjacentHTML('afterbegin',`<div class="wk-mk" style="left:${OFF}px;top:${TOP+12}px">${+m.slice(5,7)}월<i>${m.slice(0,4)}</i></div>`);}
   months.forEach(({m,y})=>board.insertAdjacentHTML('afterbegin',`<div class="wk-mk" style="left:${OFF}px;top:${y+12}px">${+m.slice(5)}월<i>${m.slice(0,4)}</i></div>`));
   /* 갈래 줄 — 맨 위(오늘)부터 그 갈래 첫 일까지 · 어두운 한 색(채우기를 뺀 까닭 · 점이 한 모양인 까닭은 work.css .wk-track) */
   const n=one?1:4;for(let k=0;k<n;k++){let bot=0;evs.forEach((el,i)=>{const L=LANE[E[i][1]];if(pos[i]>=0&&(one||L===k))bot=Math.max(bot,pos[i]+27);});
    const x=LX(k)-20;board.insertAdjacentHTML('afterbegin',`<i class="wk-track" style="left:${x}px;top:0;height:${bot}px"></i>`);}
   if(!one)evs.forEach((el,i)=>{if(LANE[E[i][1]]==='core'){const a=el.querySelector('.wk-arm');a.style.left=(LX(0)-20-parseFloat(el.style.left))+'px';a.style.width=(LX(1)-LX(0))+'px';a.style.zIndex=-1;}});
   /* 한 화면에 같이 들어오는 카드는 갈래 차례로 조금씩 늦게 */
   evs.forEach(e=>{const c=e.querySelector('.wk-card');c.style.transitionDelay=one?'0s':(+e.dataset.k*.09)+'s';});
   }
  /* 판이 보이거나 폭이 바뀔 때마다 다시 — 창 크기 바꾸기 · 탭 열기 둘 다 판 폭으로 잡힌다 */
  let lastW=0;new ResizeObserver(()=>{const w=board.clientWidth;if(w&&w!==lastW){lastW=w;layout();}}).observe(board);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);

  /* 프로젝트 첫 화면. 왼쪽 영상과 오른쪽 선택 항목은 같은 data-k를 사용한다. */
  (function(root,projects){
    const panel=root.closest('.panel'),motion=matchMedia('(prefers-reduced-motion: reduce)');
    const byKey=key=>projects.find(p=>p.k===key);
    const toggle=root.querySelector('.cx-toggle');
    const reels=[root.querySelector('.cx-reel')];
    let current=reels[0],preferred=motion.matches,stopped=preferred;
    function refresh(reel){
      const film=reel.querySelector('video'),running=!film.paused;
      root.classList.toggle('is-playing',running);
      toggle.setAttribute('aria-label',byKey(reel.dataset.k).name+' 영상 '+(running?'일시 정지':'재생'));
    }
    function sync(){
      if(preferred!==motion.matches){preferred=motion.matches;stopped=preferred}
      for(const reel of reels){
        const v=reel.querySelector('video');
        if(reel!==current||!reel.inView||document.hidden||panel.hidden||stopped){
          v.pause();
          continue;
        }
        if(!v.hasAttribute('src'))v.src=v.dataset.src;
        if(v.paused)v.play().catch(()=>refresh(reel));
      }
    }
    function choose(reel,p,cover){
      const v=reel.querySelector('video');
      v.pause();
      reel.dataset.k=p.k;
      v.poster=cover;
      v.setAttribute('aria-label',p.name);
      v.removeAttribute('src');
      v.dataset.src=p.src;
      v.load();
      current=reel;
      timecode();
      refresh(reel);
      sync();
      const frame=reel.getBoundingClientRect();
      if(frame.bottom<Math.min(180,innerHeight*.34)||frame.top>=innerHeight){
        (reel.closest('article')||root).scrollIntoView({block:'start',behavior:motion.matches?'auto':'smooth'});
      }
    }
    const watch=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.inView=entry.isIntersecting&&entry.intersectionRatio>=.15;
      sync();
    },{threshold:[0,.15]});
    for(const reel of reels){
      const film=reel.querySelector('video');
      film.muted=true;
      for(const type of ['play','pause','error'])film.addEventListener(type,()=>refresh(reel));
      film.addEventListener('timeupdate',timecode);
      toggle.addEventListener('click',()=>{
        stopped=current===reel&&!film.paused;
        current=reel;
        sync();
      });
      watch.observe(reel);
    }
    document.addEventListener('visibilitychange',sync);
    new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
    motion.addEventListener('change',sync);



    const N=projects.length,wrapIndex=i=>(i%N+N)%N;
    const picks=Array.from(root.querySelectorAll('.cx-pick'));
    const copies=Array.from(root.querySelectorAll('.cx-copy'));
    const pad=root.querySelector('[data-drag]');
    let turn=0,drag=null,ignoreClick=false;
    const compact=matchMedia('(orientation:portrait), (max-width:719px) and (min-height:520px), (max-width:559px)');
    const lane=pad.querySelector('.rt-lane');
    const video=current.querySelector('video'),last=current.querySelector('.last-scene');
    function timecode(){
      toggle.style.setProperty('--progress',video.currentTime/video.duration||0);
    }
    function active(){return picks[(turn%picks.length+picks.length)%picks.length]}
    function measure(x,y){
      return compact.matches?-x/Math.max(1,lane.offsetWidth):-y/Math.max(1,lane.offsetHeight);
    }
    function preview(t,d){
      picks.forEach((b,j)=>{
        const n=picks.length;
        const pos=((j-t-d+n/2)%n+n)%n-n/2;
        b.style.setProperty('--pos',String(pos));
        b.classList.toggle('off-film',Math.abs(pos)>4.5);
      });
    }
    const details=root.querySelector(".cx-details");
    function sizeDiagram(){
      if(root.dataset.current!=="ai"||!details.offsetHeight)return;
      video.style.setProperty("--diagram-height",Math.max(1,details.offsetTop-6)+"px");
    }
    new ResizeObserver(sizeDiagram).observe(details);
    function layout(t){
      sizeDiagram();
      const focused=picks.includes(document.activeElement);
      picks.forEach((b,j)=>{
        const n=picks.length,step=((j-t+n/2)%n+n)%n-n/2;
        b.dataset.slot=String(step);
        b.setAttribute('aria-pressed',step===0);
        b.tabIndex=step===0?0:-1;
      });
      if(focused)active().focus({preventScroll:true});
      picks.forEach(b=>b.setAttribute('aria-hidden',Math.abs(Number(b.dataset.slot))>(compact.matches?1:2)));
      preview(t,0);
      pad.dataset.frame=String(wrapIndex(t));
    }
    // 전환하는 순간에만 이전 영상의 보이는 영역을 한 장 보관한다.
    function takeFrame(){
      if(video.readyState<2)return false;
      const sw=video.videoWidth,sh=video.videoHeight;
      if(!sw||!sh)return false;
      const w=current.clientWidth,h=current.clientHeight;
      if(!w||!h)return false;
      const scale=Math.min(1,1440/w,1080/h);
      last.width=Math.round(w*scale);
      last.height=Math.round(h*scale);
      const c=last.getContext('2d',{alpha:false});
      c.scale(scale,scale);
      c.fillStyle=getComputedStyle(current).backgroundColor;
      c.fillRect(0,0,w,h);
      const fw=video.offsetWidth,fh=video.offsetHeight,style=getComputedStyle(video);
      const zoom=(style.objectFit==='contain'?Math.min:Math.max)(fw/sw,fh/sh);
      const [x,y]=style.objectPosition.split(' ').map(v=>parseFloat(v)/100);
      c.beginPath();
      c.rect(video.offsetLeft,video.offsetTop,fw,fh);
      c.clip();
      c.drawImage(video,video.offsetLeft+(fw-sw*zoom)*x,video.offsetTop+(fh-sh*zoom)*y,sw*zoom,sh*zoom);
      return true;
    }
    function clearScene(){
      last.style.display='none';
      last.width=last.height=1;
    }
    // 필름의 이동과 함께 화면을 짧게 교차 전환한다. 다음 입력은 바로 반영한다.
    let blend,fromText,toText;
    function finish(){
      for(const animation of [blend,fromText,toText])animation?.cancel();
      copies.forEach(c=>c.classList.remove('departing'));
      clearScene();
    }
    function project(key,hasOld,prev){
      if(hasOld){
        last.style.display='block';
        const outgoing=last.animate([{opacity:1},{opacity:1,offset:.17},{opacity:0}],
          {duration:405,easing:'cubic-bezier(.28,.04,.26,1)',fill:'both'});
        blend=outgoing;
        outgoing.onfinish=()=>{if(blend===outgoing){clearScene();outgoing.cancel()}};
      }
      const previous=copies[prev];
      previous.classList.add('departing');
      const title=previous.animate([{opacity:1},{opacity:0,translate:'0 -5px'}],
        {duration:116,easing:'ease-out',fill:'forwards'});
      fromText=title;
      title.onfinish=()=>{if(fromText===title){previous.classList.remove('departing');title.cancel()}};
      toText=copies[key].animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],
        {duration:330,delay:98,easing:'cubic-bezier(.23,.8,.18,1)',fill:'backwards'});
    }

    function show(t){
      const prev=wrapIndex(turn),key=wrapIndex(t),p=projects[key];
      if(prev===key){layout(turn);return}
      finish();
      const animate=!motion.matches&&current.inView&&!document.hidden;
      const frame=animate&&takeFrame();
      const focus=document.activeElement;
      const onIntro=copies[prev].querySelector('.wk-go')===focus;
      turn=t;
      root.dataset.current=p.k;
      copies.forEach(c=>{c.hidden=c.dataset.k!==p.k;c.inert=c.hidden});
      root.querySelector('.cx-steps b').textContent=String(key+1).padStart(2,'0');

      copies[key].querySelector('.film-actions').append(toggle);
      if(focus===toggle)toggle.focus({preventScroll:true});
      else if(onIntro)copies[key].querySelector('.wk-go').focus({preventScroll:true});
      choose(current,p,p.thumb);
      layout(turn);
      if(animate)project(key,frame,prev);
    }
    motion.addEventListener('change',finish);
    compact.addEventListener('change',finish);


    function snapTo(i){
      const delta=wrapIndex(i-wrapIndex(turn));
      show(turn+(delta>N/2?delta-N:delta));
    }
    function selectFrame(el){
      if(el.getAttribute('aria-pressed')==='true')toggle.click();
      else snapTo(projects.indexOf(byKey(el.dataset.k)));
    }
    picks.forEach(el=>el.addEventListener('click',()=>selectFrame(el)));
    root.querySelectorAll('[data-step]').forEach(el=>el.addEventListener('click',()=>show(turn+Number(el.dataset.step))));
    root.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
      if(!d)return;
      e.preventDefault();
      show(turn+d);
    });
    pad.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignoreClick=false;
      if(e.target.closest('.cx-steps'))return;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0,started:e.timeStamp,
        frame:e.pointerType==='touch'?e.target.closest('.cx-pick'):null};
    });
    pad.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const amount=measure(e.clientX-drag.x,e.clientY-drag.y);
      if(!ignoreClick&&Math.abs(amount)<.075)return;
      if(!ignoreClick){pad.setPointerCapture(e.pointerId);pad.classList.add('moving');ignoreClick=true}
      drag.travel=Math.max(-3,Math.min(3,amount));
      preview(turn,drag.travel);
    });
    function release(e){
      if(!drag||drag.id!==e.pointerId)return;
      pad.classList.remove('moving');
      if(ignoreClick){
        let d=drag.travel;
        if(e.type==='pointercancel')d=0;
        show(turn+(Math.abs(d)>.22?Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):0));
      }else if(e.type==='pointerup'&&drag.frame&&e.timeStamp-drag.started<450&&
               Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10&&
               drag.frame.contains(document.elementFromPoint(e.clientX,e.clientY))){
        // 빠른 스와이프 직후 브라우저가 click을 생략해도 탭은 한 번만 처리한다.
        ignoreClick=true;
        selectFrame(drag.frame);
      }
      drag=null;
    }
    pad.addEventListener('pointerleave',()=>{if(!ignoreClick)drag=null});
    pad.addEventListener('pointerup',release);
    pad.addEventListener('pointercancel',release);
    pad.addEventListener('lostpointercapture',e=>{if(e.target===pad)release(e)});
    pad.addEventListener('click',e=>{if(ignoreClick&&e.detail){e.stopImmediatePropagation();e.preventDefault();ignoreClick=false}},true);
    let lastWheel=-Infinity,total=0,stamp=0;
    pad.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
      e.preventDefault();
      if(drag)return;
      const now=performance.now();
      if(now-stamp>140||total*e.deltaY<0)total=0;
      stamp=now;
      total+=e.deltaY*(e.deltaMode===1?18:1);
      if(Math.abs(total)>=24&&now-lastWheel>310){
        show(turn+Math.sign(total));lastWheel=now;total=0;
      }
    },{passive:false});
    compact.addEventListener('change',()=>layout(turn));
    new ResizeObserver(()=>layout(turn)).observe(root);
    document.fonts.ready.then(()=>layout(turn));
    /* 첫 프로젝트를 지정한 링크가 있으면 해당 장면으로 시작한다. */
    const query=new URLSearchParams(location.search);
    const first=projects.findIndex(p=>p.k===query.get('first'));
    if(first>0)show(first);else layout(0);

  })(pjs,[{"k":"mmo","src":"media/work-loop/mmo.mp4?v=44b1d81cb9","name":"2D 탑뷰 MMORPG","thumb":"media/work-loop/mmo.webp?v=e74b51efc5"},{"k":"3d","src":"media/work-show-3d-combo.mp4?v=c3452e43ee","name":"3D MMORPG · ProjectH","thumb":"media/work-show-3d-combo.webp?v=7dd55e418e"},{"k":"nox","src":"media/work-loop/nox.mp4?v=8647147e32","name":"NOX 호환 서버","thumb":"media/mo-ov-s3.jpg"},{"k":"sh","src":"media/sh-play.mp4","name":"3인칭 슈팅 서버","thumb":"media/sh-play.jpg"},{"k":"ai","src":"media/work-loop/diagram.mp4?v=f024a60fd5","name":"AI 파이프라인","thumb":"media/work-loop/diagram.jpg?v=5effa4aaa0"},{"k":"zoo","src":"media/overview-loop/zoo.mp4?v=6909d3e915","name":"인디게임 · 동물원 대탈출","thumb":"media/zoo-break/poster.webp?v=b760f662cd"},{"k":"rnd","src":"media/work-loop/rnd.mp4?v=50a79efda9","name":"아트 한계 R&D","thumb":"media/overview-loop/sub.webp?v=89d05b86b0"}]);

  /* 큰 화면 양옆의 이전 · 다음 화살표(12-26) — 프로젝트 첫 화면과 프로토타입 소개가 같이 쓴다.
     누르면 옆 그림 단추를 대신 누른다. 양옆 여백이 38px 이 안 되면(좁은 화면) 숨긴다 */
  function sideArrows(host,box,list){
    if(!host||!box)return;
    const arrows=[-1,1].map(d=>{
      const b=document.createElement('button');
      b.type='button';b.className='sd '+(d<0?'sd-l':'sd-r');b.setAttribute('aria-label',d<0?'이전':'다음');
      b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?'M15 4.5 7.5 12l7.5 7.5':'M9 4.5 16.5 12 9 19.5'}"/></svg>`;
      b.addEventListener('click',()=>{const p=[...host.querySelectorAll(list)],i=p.findIndex(x=>x.getAttribute('aria-pressed')==='true');p[(i+d+p.length)%p.length].click();});
      host.append(b);return b;
    });
    const fit=()=>{
      const r=box.getBoundingClientRect();if(!r.width)return;
      host.style.setProperty('--sh',r.height+'px');
      /* 그림과의 틈 = 남는 자리의 가운데 · 많아야 30. 프로토타입은 왼쪽 메뉴 선까지가 남는 자리다 */
      const side=document.getElementById('devsub'),sr=side&&host.id==='dev-overview'?side.getBoundingClientRect():null;
      const edge=sr&&sr.width&&sr.right<=r.left?sr.right:0;
      const room=Math.min(r.left-edge,document.documentElement.clientWidth-r.right),tight=room<38;
      host.style.setProperty('--gap',Math.max(5,Math.min(30,Math.round((room-32)*.6)))+'px');
      arrows.forEach(b=>b.hidden=tight);
    };
    new ResizeObserver(fit).observe(box);addEventListener('resize',fit);
  }

  sideArrows(document.getElementById('dev-overview'),document.querySelector('#dev-overview .ov-h'),'.ov-n button');

/* 이력은 아래 버튼으로만 펼치고, 첫 화면으로 돌아오면 접는다. */
  const workPanel=document.getElementById('p-work'),logPanel=document.getElementById('p-history');
  const historyButton=pjs.querySelector('.wk-history-link');
  let leftTop=false;
  function foldHistory(){
    if(logPanel.hidden)return;
    logPanel.hidden=true;
    historyButton.setAttribute('aria-expanded','false');
    leftTop=false;
  }
  historyButton.addEventListener('click',()=>{
    logPanel.hidden=false;
    historyButton.setAttribute('aria-expanded','true');
    layout();
    document.getElementById('history-title').focus({preventScroll:true});
    logPanel.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  addEventListener('scroll',()=>{
    if(logPanel.hidden)return;
    if(scrollY>4)leftTop=true;
    else if(leftTop&&scrollY<=1)foldHistory();
  },{passive:true});
  document.querySelector('.tab[data-tab="work"]').addEventListener('click',foldHistory);
  new MutationObserver(()=>{if(workPanel.hidden)foldHistory()}).observe(workPanel,{attributes:true,attributeFilter:['hidden']});

  /* 개발 이력 안에서 대표 작업과 전체를 전환한다. */
  const fold=document.getElementById('wk-all'),modes=Array.from(document.querySelectorAll('#p-history .wk-scope button'));
  const range=document.getElementById('wk-range');
  const featured=E.filter(row=>PICK.has(row[2]));
  modes[0].querySelector('b').textContent=featured.length;
  modes[1].querySelector('b').textContent=E.length;
  function markScope(){
    const rows=full?E:featured;
    range.textContent=rows.at(-1)[0].slice(0,7)+' — '+rows[0][0].slice(0,7);
    for(const [i,btn] of modes.entries())btn.setAttribute('aria-pressed',String(i===Number(full)));
    fold.textContent=full?'대표 작업만 보기':'전체 이력 '+E.length+'건 보기';
    fold.setAttribute('aria-expanded',String(full));
  }
  function changeScope(all){
    full=all;
    markScope();
    layout();
    logPanel.scrollIntoView({block:'start',behavior:'instant'});
  }
  modes.forEach((btn,i)=>btn.addEventListener('click',()=>changeScope(i===1)));
  fold.addEventListener('click',()=>{changeScope(!full);modes[Number(full)].focus({preventScroll:true})});
  markScope();
})();
