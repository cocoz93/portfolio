(function(){
  /* 작업 현황(12-07) — 상위 탭 「작업 현황」(#p-work). 덩어리 카드를 세 갈래에 날짜 높이로 세운다.
     판이 숨은 채 로드될 수 있으므로(주소가 다른 탭을 가리키면 · 12-07 부터 주소 없는 첫 화면은 히스토리) 자리 잡기는 판 폭이 생길 때 한다 — 아래 ResizeObserver.
     카드 = 그 덩어리가 끝난 날 높이 · 날짜는 각 리포 git 기록(2026-12-07) · 칩 = 그 덩어리에서 한 일 넷(17px — work.css 주석)
     [끝난 날, 프로젝트, 이름, 한 줄, 그림(null = 준비 중), 갈 곳(이 페이지 안 주소 · 빈 값 = 갈 곳 없음), 진행 중, 기간, [[날짜, 칩]]] */
  const board=document.getElementById("wk-board"), lh=document.getElementById("wk-lh"), pjs=document.getElementById("wk-pjs"), hero=document.getElementById("wk-hero");
  if(!board||!lh) return;
  const E=[
   ['2026.12.08','AI 파이프라인','쓰러짐 · 주문 · 공격 원화','캐릭터 3 · 동작 7벌 · 4방향 시트 28장','media/work-ai-motions.webp','#ai-art',1,'12.06~12.08',[['12.06','도사 · 도깨비 쓰러짐 4방향'],['12.07','주문 색 번쩍임 → 원화 색에 맞춤'],['12.07','쓰러짐 끝 자세를 원화로 정해 생성'],['12.08','공격 원화 색을 기준 팔레트로 고정']]],
   ['2026.12.07','NOX 서버','서버 코드 구조 정리','동기화 함수 · 방 코드를 라이브러리로 분리','media/mo-match.jpg','#mo-tech',1,'11.30~12.07',[['12.03','동기화 함수 101개 분리'],['12.04','방 코드를 라이브러리로 분리'],['12.07','시험용 중계 함수 정리'],['12.07','순번 대신 개체 번호로 전환 중']]],
   ['2026.12.06','AI 파이프라인','AI 도트 동작 파이프라인','유료 도구 없이 내 PC 에서 도트 동작 생성','media/work-ai-pipeline.webp','#ai-art',0,'11.25~12.06',[['12.06','세 방법 비교 · 그림→영상 채택'],['12.05','자세 인식 실패 → 뼈대 손으로 찍음'],['12.06','원화 3장 → 게임 시트 명령 하나로'],['12.06','자동 판정 · 사람과 26/27 일치']]],
   ['2026.12.03','3D MMORPG','영웅 다듬기 · 로비','궁수 · 로비 시작 화면 · 전투 HUD','media/projecth/archer.webp','#projecth',0,'11.29~12.03',[['11.29','궁수 V 스킬 「금빛 날개」'],['11.30','로비 전투 영상 · 전투 HUD'],['12.01','GM 궁극기 · 성기사 벽'],['12.03','로비 시작 화면 연출']]],
   ['2026.12.03','Burrow Bound','땅굴 생존 시제품','Godot 생존 시제품 · 굴 탐험 · 협동 방어','media/burrowbound-poster.webp','#development',0,'11.29~12.03',[['11.29','Godot 생존 시제품 시작'],['11.29','벽 재료 · 곤충 공격 · 방어'],['12.03','세 맵 · 친구 초대'],['12.03','열 명이 한 굴에서 출발']]],
   ['2026.12.03','Snow Derby','눈덩이 레이스 첫 판','꼴찌일수록 큰 눈덩이','media/snow-derby-poster.webp','#snow-derby',0,'12.03',[['12.03','꼴찌일수록 큰 눈덩이']]],
   ['2026.11.29','NOX 서버','원작 컨텐츠 추가 이식','흡혈 · 연쇄 번개 · 무너지는 바닥 · 더미 봇','media/mo-job-warrior.jpg','#mo',0,'11.19~11.29',[['11.20','흡혈 · 독 · 마나 흡수 이식'],['11.21','연쇄 번개 이식'],['11.28','더미 봇이 상대를 골라 추격'],['11.29','무너지는 바닥 · 화약통']]],
   ['2026.11.28','3D MMORPG','서버 권위 온라인 월드','개인 탑 판정을 서버로 옮길 기준 마련',null,'#projecth',0,'11.26~11.28',[['11.26','개인 탑 서버 전환 계획'],['11.26','패키지 빌드 투사체 궤적 검증'],['11.27','개인 탑 보스 개편'],['11.28','서버 내비메시 실측']]],
   ['2026.11.27','2D MMORPG','도트 · 사냥터 · 퀘스트','88px 도트 · 사냥터 13장 · 퀘스트 · 필드 보스','media/mmo-field-boss.jpg','#intro',0,'11.18~11.27',[['11.18','전사 · 살수 88px 도트'],['11.23','사냥터 13장 · 몬스터 33종'],['11.24','퀘스트 · NPC 대화창'],['11.27','필드 보스 이무기']]],
   ['2026.11.25','3D MMORPG','영웅 · 탑','영웅 넷 · 막기 반격 · 탑 보상','media/projecth/tower.webp','#projecth',0,'11.22~11.25',[['11.22','영웅 넷 · 막기 반격'],['11.23','탑 보상 상자'],['11.24','시연용 빌드 · GM 모드'],['11.25','타격감 · 스킬 아이콘']]],
   ['2026.11.25','슈팅 서버','대시 · 수류탄 · 점프대','움직임과 무기를 늘리고 대전 영상 5편 촬영','media/sh-dash.jpg','#shooter',0,'11.18~11.25',[['11.19','무기 줍기'],['11.21','대시 · 수류탄'],['11.24','점프대 · 순간이동'],['11.25','대전 영상 5편 촬영']]],
   ['2026.11.18','NOX 서버','부하 한계 측정','게임 스레드 1개로 416방 · 운영 기준은 그 60%','media/mo-normal-s3.jpg','#mo-bneck',0,'11.10~11.18',[['11.10','부하 시험용 더미 클라 제작'],['11.15','시야 격자 색인으로 주변만 검사'],['11.17','통신을 ServerCore UDP 로 교체'],['11.18','게임 스레드 1개로 416방 처리']]],
   ['2026.11.18','2D MMORPG','클라이언트','웹 클라 · 언리얼 골격 · 웹 HUD','media/client-web.jpg','#bneck',0,'07.28~11.18',[['07.28','웹소켓 중계로 웹 클라 접속'],['09.17','언리얼 클라 골격'],['10.29','웹 HUD · 픽셀 글꼴'],['11.18','화면 24칸 · 캐릭터 1.25배 확대']]],
   ['2026.11.17','슈팅 서버','몸 자세 판정 · Lyra 컨텐츠','서버가 몸 자세로 명중 판정 · 앉기 · 근접 공격','media/sh-crouch.jpg','#shooter',0,'11.11~11.17',[['11.11','서버가 몸 자세로 명중 판정'],['11.13','봇 이동 경로 데이터'],['11.16','조준 동작'],['11.17','앉기 · 근접 공격 · 몸끼리 충돌']]],
   ['2026.11.17','ServerCore','서버 토대 라이브러리','2D MMORPG 에서 떼어 NOX · 슈팅과 공유',null,'#build',0,'09.17~11.17',[['09.17','서버 토대를 라이브러리로 분리'],['11.03','다중 게임 스레드용 송신 묶음'],['11.05','서버 간 접속'],['11.17','UDP · 큰 버퍼 풀 · 유휴 접속 끊기']]],
   ['2026.11.16','2D MMORPG','월드 서버 · 우편','서버 간 접속 · 우편과 첨부 아이템','media/mmo-mail.jpg','#intro',0,'11.05~11.16',[['11.05','서버 간 접속 · 캐릭터 번호 정리'],['11.11','월드 서버 · 아이템 첨부 우편'],['11.16','빈 채널 자동 정리']]],
   ['2026.11.07','NOX 서버','로그인 · 랭크 · 운영','랭크 매칭 · 런처 · 계정 정지','media/mo-rank.jpg','#mo',0,'10.26~11.07',[['10.30','랭크 매칭 · 팀 점수 ±10'],['11.01','자동 로그인 런처'],['11.03','중요 메시지 재전송'],['11.06','계정 정지 · 즉시 차단']]],
   ['2026.11.06','슈팅 서버','슈팅 서버 시작 · 되감기 판정','서버는 ServerCore, 클라는 Lyra','media/sh-walk.jpg','#shooter',0,'11.03~11.06',[['11.03','이동 · 충돌 · 무기 · 경기 규칙'],['11.04','쏜 사람 시점으로 되감아 판정'],['11.04','되감기 재현 시험 도구'],['11.06','자세 표 방식 실측 후 기각']]],
   ['2026.11.03','2D MMORPG','겉모습 · 직업','무기 외형 방송 · 버프 표 · 직업','media/mmo-job.jpg','#intro',0,'10.30~11.03',[['10.30','무기 외형을 주변에 방송'],['11.02','버프를 표로 정의'],['11.03','직업 표 · 직업 선택 창']]],
   ['2026.10.31','2D MMORPG','DB 저장','위치 · 가방 · 체력을 비동기로 묶어 저장',null,'#build',0,'07.06~10.31',[['07.06','위치 저장을 비동기 워커로'],['09.24','가방 칸 바뀌면 곧바로 저장'],['10.13','체력 · 마력 주기적 저장'],['10.31','안 바뀐 캐릭터는 저장에서 뺌']]],
   ['2026.10.31','3D MMORPG','3D MMORPG 시작','언리얼 전투 캐릭터 · 스킬 · HUD','media/projecth/poster.webp','#projecth',0,'10.30~10.31',[['10.30','전투 캐릭터 · 스킬 · HUD'],['10.31','탑 5층 몬스터 구성']]],
   ['2026.10.27','2D MMORPG','게임 서버 모듈 분리','전투 · 스탯 · 맵 규칙을 모듈로 떼어 냄',null,'#build',0,'10.01~10.27',[['10.01','전투 규칙을 모듈로 분리'],['10.08','스탯 · 레벨 규칙 분리'],['10.19','패킷 분기를 표로 정리'],['10.27','빈 존은 갱신 건너뜀']]],
   ['2026.10.26','2D MMORPG','마을 · 파티 · 보스 · 거래','최대 8명 파티 · 방 보스 뱀왕 · 1:1 거래','media/mmo-party.jpg','#intro',0,'10.12~10.26',[['10.12','마을 맵 · 시작 구역'],['10.17','최대 8명 파티'],['10.18','방 보스 뱀왕 · 격노 패턴'],['10.26','아이템 · 돈을 잠그는 1:1 거래']]],
   ['2026.10.21','NOX 서버','판 결과 · 계정 DB','판 결과를 계정 DB 에 기록','media/mo-record.jpg','#mo-tech',0,'10.19~10.21',[['10.19','판 결과를 방에서 기록'],['10.20','로비 ↔ 게임 연결 규약'],['10.21','계정 DB 테이블 설계']]],
   ['2026.10.16','2D MMORPG','스킬','스킬 표 · 쿨타임 · 범위 판정','media/mmo-hunt.jpg','#intro',0,'10.11~10.16',[['10.11','스킬 시전 · 쿨타임'],['10.12','스킬 표로 범위 모양 정의'],['10.14','공격력 비례 피해'],['10.16','덩치 큰 몬스터 범위 판정']]],
   ['2026.10.16','NOX 서버','로비 · 입장 토큰','로비가 토큰을 발급하고 클라 DLL 이 실어 보낸다','media/mo-rooms.jpg','#mo-tech',0,'10.07~10.16',[['10.10','입장 토큰 서명 · 검증'],['10.10','게임 서버 입장을 토큰 방식으로'],['10.10','클라 DLL 에 토큰 싣기'],['10.14','로비 찾기 라우터 분리']]],
   ['2026.10.02','NOX 서버','원작 규칙 이식','판 흐름 · 주문 · 길찾기 · 몬스터','media/mo-job-wizard.jpg','#mo',0,'09.11~10.02',[['09.11','판 흐름 · 팀 배정'],['09.14','조준 주문 · 지속 주문'],['09.15','길찾기 구현'],['09.29','몬스터 추격 · 벽 부수기']]],
   ['2026.09.30','2D MMORPG','전투 · 성장','몬스터 · 경험치 · 바닥 아이템 · 스탯','media/mmo-first-hunt.jpg','#intro',0,'09.19~09.30',[['09.20','몬스터 AI 추가'],['09.23','경험치 · 레벨업 · DB 저장'],['09.28','바닥 아이템 줍기'],['09.30','스탯 · 장착 · 피해 계산']]],
   ['2026.09.10','NOX 서버','정품 클라 둘 동시 접속','내 서버에 정품 클라 둘이 같이 들어온다','media/mo-normal.jpg','#mo',0,'09.07~09.10',[['09.07','죽음 · 부활 패킷 해석 정정'],['09.08','정품 클라 둘 동시 입장'],['09.08','방향 바이트 결함 고침'],['09.10','소환수 · 몬스터 표시']]],
   ['2026.09.06','NOX 서버','프로토콜 해독','통신을 기록해 메시지 242종 파악','media/mo-job-logo.jpg','#mo',0,'09.02~09.06',[['09.02','메시지 242종 파악'],['09.03','덤프 XOR 키 자동 추출'],['09.05','원작 서버를 계측 도구로 활용'],['09.06','클라 없이 바이트 단위 대조']]],
   ['2026.08.23','2D MMORPG','리눅스 포팅','같은 서버를 epoll 로 리눅스에서 구동',null,'#build',0,'07.23~08.23',[['07.23','플랫폼 층 분리 · epoll 에코 서버'],['08.04','문자 폭을 char16_t 로 고정'],['08.21','리눅스 판 병합 · 충돌 7곳 해소'],['08.23','epoll 송수신 결함 고침']]],
   ['2026.08.19','2D MMORPG','동접 5,000 병목 추적','계측부터 송신 묶기 · 워커 풀 · RIO 비교까지','media/client-flood-5000.jpg','#bneck',0,'06.02~08.19',[['06.09','송신을 틱 끝 세션당 1번으로'],['06.10','틱당 원자 연산 약 17만 번 줄임'],['06.28','송신 스레드 1개 → 워커 K개'],['07.24','RIO 와 IOCP 비교 실측']]],
   ['2026.07.27','2D MMORPG','결함 감사 · 치트 막기','시야 오염 5% → 0 · 순간이동 막기',null,'#build',0,'07.25~07.27',[['07.25','결함 감사 · 12건 수정'],['07.26','시야 오염 5% → 0'],['07.26','이동 연타 순간이동 막기'],['07.27','존 재입장 순간이동 막기']]],
   ['2026.05.26','2D MMORPG','월드 나누기','섹터 · 존 · 채널로 맵을 나눈다','media/mmo-channels.jpg','#build',0,'05.12~05.26',[['05.12','섹터 · 존으로 맵 나누기'],['05.14','모니터 서버로 지표 모으기'],['05.21','채널 이동 · 운영자 모드'],['05.26','맵 관리자를 2단 구조로 재설계']]],
   ['2026.05.11','2D MMORPG','네트워크 토대','락프리 큐 · 세션 수명 · 직렬화 버퍼',null,'#build',0,'04.21~05.11',[['04.21','락프리 스택 · 큐 구현'],['04.22','소켓 재사용 ABA 문제 해결'],['05.04','IO 개수로 세션 수명 관리'],['05.06','타이밍 휠로 무응답 끊기']]],
   ['2026.01.16','2D MMORPG','서버 골격','IOCP 서버와 게임 서버를 나눈 골격','media/client-console.jpg','#build',0,'25.12.25~01.16',[['12.25','IOCP 서버와 게임 서버를 나눔'],['12.27','세션과 플레이어를 분리'],['01.16','에코 더미로 송수신 검증']]],
  ];

  const LANE={'2D MMORPG':0,'3D MMORPG':0,'NOX 서버':1,'슈팅 서버':1,'Burrow Bound':2,'Snow Derby':2,'AI 파이프라인':2,'ServerCore':'core'};
  const CORE='<svg width="56" height="40" viewBox="0 0 150 92" aria-hidden="true"><g fill="none" stroke="#46b1ff" stroke-width="5"><path d="M75 8 128 34 75 60 22 34Z" fill="#183457"/><path d="M22 34v20l53 26 53-26V34"/></g></svg>';
  const PH='<svg width="64" height="44" viewBox="0 0 150 100" aria-hidden="true"><g fill="none" stroke="#3d5a85" stroke-width="4"><path d="M75 6 128 32 75 58 22 32Z" fill="#14233a"/><path d="M22 32v14l53 26 53-26V32M22 58v14l53 26 53-26V58"/></g></svg>';
  const day=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5;
  const H=h=>h?` href="${h}"`:'';   /* 갈 곳이 없는 카드는 링크가 아니다 */
  const more=(p,t,per,it,href,live)=>`<a class="wk-more${live?' live':''}"${H(href)} tabindex="-1"><b>${t}</b><em>${per} · ${p} · 세부 ${it.length}</em><ul>${it.map(([d,x])=>`<li>${x}</li>`).join('')}</ul></a>`;
  const evs=E.map(([d,p,t,s,img,href,live,per,it])=>{const el=document.createElement('div');const core=LANE[p]==='core';
   el.className='wk-ev'+(live?' live':'')+(core?' core':'')+(p==='AI 파이프라인'?' ai':'');el.dataset.k=core?1:LANE[p];
   el.innerHTML=(core?`<i class="wk-arm"></i><a class="wk-card"${H(href)}>${CORE}<div class="wk-tx"><em><i>${per}</i>${p}</em><b>${t}</b><span>${s}</span></div><span class="wk-nn">세부 ${it.length}</span></a>`
    :`<i class="wk-dot"></i><a class="wk-card"${H(href)}><div class="wk-pic${img?'':' ph'}">${img?`<img src="${img}" alt="" loading="lazy">`:PH+'<small>그림 준비 중</small>'}<span class="wk-tag${live?' live':''}"><em>${per}</em>${p}${live?' · 진행 중':''}</span><span class="wk-nn">세부 ${it.length}</span></div><div class="wk-tx"><b>${t}</b><span>${s}</span></div></a>`)+more(p,t,per,it,href,live);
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

  /* 프로젝트는 직접 넘기고 화면에 보이는 영상 하나만 반복한다. 스크롤·탭 이동으로
     멈춘 영상은 돌아오면 이어 재생하지만 직접 멈춘 경우에는 다음 카드에서도 기다린다. */
  function initProjects(root){
    const carousel=root.querySelector('.wk-carousel');
    const feature=root.querySelector('.wk-feature'),video=root.querySelector('.wk-video');
    const pause=root.querySelector('.wk-pause'),stamp=root.querySelector('.wk-stamp'),bar=root.querySelector('.wk-progress i');
    const status=root.querySelector('.wk-status'),picker=root.querySelector('.wk-sw');
    const games=[...picker.querySelectorAll('button')],dots=[...root.querySelectorAll('.wk-dots button')];
    const sides=root.querySelectorAll('.wk-peek'),copies=[...root.querySelectorAll('.wk-short')];
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const scenes={
      mmo:[[0,'게임 플레이']],
      '3d':[[0,'마법사 · Star Fall'],[1.33,'마법사 · Void Ray'],[3.67,'마법사 · Black Hole'],[7.17,'검사 · 빙검 횡단']],
      nox:[[0,'NOX']], sh:[[0,'슈팅 플레이']],
      ai:[[0,'측정 · 수정 · 검증'],[3.9,'AI 도트 동작 생성']],
      burrow:[[0,'Burrow Bound']], snow:[[0,'Snow Derby']]
    };
    const wrap=i=>(i+dots.length)%dots.length;
    let current=0,copy,visible=false,stopped=reduce.matches,frame=0;

    function updateProgress(){
      const time=video.currentTime;
      const progress=video.duration ? time/video.duration : 0;
      bar.style.transform='scaleX('+progress+')';
      // ProjectH의 정지 그림은 첫 장면과 다른 스킬이다.
      let name=copy.dataset.posterLabel;
      if(!name||video.readyState>=2){
        for(const [start,label] of scenes[copy.dataset.k]){
          if(time<start)break;
          name=label;
        }
      }
      if(stamp.textContent!==name)stamp.textContent=name;
    }
    function tick(){
      updateProgress();
      if(!video.paused)frame=requestAnimationFrame(tick);
    }
    function reflect(){
      cancelAnimationFrame(frame);
      pause.classList.toggle('playing',!video.paused);
      pause.setAttribute('aria-label',video.paused?'영상 재생':'영상 일시정지');
      if(!video.paused)tick();
    }
    function sync(){
      if(!visible||document.hidden||stopped||video.error){
        video.pause();
        return;
      }
      if(!video.hasAttribute('src'))video.src=copy.dataset.video||'media/work-show-'+copy.dataset.k+'.mp4';
      if(video.paused)video.play().catch(reflect);
    }
    video.addEventListener('playing',reflect);
    video.addEventListener('pause',reflect);
    video.addEventListener('seeked',updateProgress);
    video.addEventListener('error',()=>{
      if(!video.error)return;
      cancelAnimationFrame(frame);
      pause.hidden=true;
      stamp.textContent='미리보기 이미지';
    });
    pause.addEventListener('click',()=>{stopped=!video.paused;sync();});
    document.addEventListener('visibilitychange',sync);

    // 넘기는 동안만 직전 화면을 한 장 남긴다. 재생기와 조작 단추는 복제하지 않는다.
    function holdCard(step){
      const old=feature.cloneNode(false),box=feature.querySelector('.wk-vbox').cloneNode(false);
      old.classList.add('wk-leaving');
      old.inert=true;
      let still;
      if(video.readyState>=2){
        const canvas=document.createElement('canvas');
        canvas.width=video.videoWidth;
        canvas.height=video.videoHeight;
        const ctx=canvas.getContext('2d');
        if(ctx){
          ctx.drawImage(video,0,0);
          still=canvas;
        }
      }
      if(!still){
        still=new Image();
        still.src=video.poster;
      }
      still.className='wk-video';
      box.append(still);
      // 선택했던 표지를 잠시 유지해 뒤쪽 카드가 펼쳐지면서 영상으로 이어지게 한다.
      const side=sides[step>0?1:0],art=side.querySelector('img'),cover=art.cloneNode(false);
      cover.className='wk-turn-cover';
      cover.style.objectPosition=getComputedStyle(art).objectPosition;
      cover.style[step>0?'right':'left']='0';
      old.append(box,feature.querySelector('.wk-shade').cloneNode(false),copy.cloneNode(true));
      feature.after(old);
      feature.append(cover);
      return {old,cover};
    }

    // 양옆 카드의 실제 폭과 높이로 시작 위치를 잡아 작은 화면에서도 같은 비율로 펼친다.
    function turnCard({old,cover},step){
      const edge=feature.offsetLeft,width=feature.offsetWidth,scale=sides[0].offsetHeight/feature.offsetHeight;
      const shift=step*(edge+width*(1-scale)/2);
      const cut=(100-100*edge/(width*scale))+'%';
      const mask=step>0?'0 0 0 '+cut:'0 '+cut+' 0 0';
      const motion={duration:530,easing:'cubic-bezier(.32,.07,.21,1)'};
      const sideTransform=x=>'translateX('+x+'px) scale('+scale+')';
      cover.style.width=sides[0].offsetWidth/scale+'px';
      cover.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});
      feature.animate([{transform:sideTransform(shift),clipPath:'inset('+mask+' round var(--tuck))'},
        {transform:'none',clipPath:'inset(0 round var(--tuck))'}],motion);
      const out=old.animate([{transform:'none',opacity:1},{opacity:1,offset:.45},{transform:sideTransform(-shift),opacity:0}],motion);
      out.onfinish=out.oncancel=()=>{old.remove();cover.remove();};
      old.querySelector('.wk-short').animate([{opacity:1},{opacity:0}],{duration:146,fill:'forwards'});
      copy.animate([{opacity:0},{opacity:1}],{delay:260,duration:220,fill:'backwards'});
      sides.forEach(side=>side.animate([{opacity:.2},{opacity:1}],{duration:360,easing:'ease-in'}));
    }

    // 표시점 여섯 개 중 인디만 같은 자리에서 두 설명·영상·상세 링크를 바꾼다.
    function select(index,direction,game){
      // 연속 입력 때는 마지막 선택만 남긴다. 멀리 떨어진 표시점과 인디 전환은 짧게 바꾼다.
      carousel.getAnimations({subtree:true}).forEach(animation=>{if(!animation.transitionProperty)animation.cancel();});
      carousel.querySelectorAll('.wk-leaving,.wk-turn-cover').forEach(el=>el.remove());
      const nextIndex=wrap(index);
      const step=nextIndex===wrap(current+1)?1:nextIndex===wrap(current-1)?-1:0;
      const transition=step&&!reduce.matches&&feature.offsetWidth?holdCard(step):null;
      current=nextIndex;
      const dot=dots[current],key=game||dot.dataset.k;
      const name=dot.getAttribute('aria-label');
      copy=copies.find(item=>item.dataset.k===key);
      feature.dataset.k=key;
      copies.forEach(item=>item.hidden=item!==copy);
      picker.hidden=!games.some(item=>item.dataset.k===key);
      games.forEach(item=>item.setAttribute('aria-pressed',item.dataset.k===key));
      dots.forEach(item=>item.setAttribute('aria-pressed',item===dot));
      sides.forEach(side=>{
        const step=Number(side.dataset.step),next=dots[wrap(current+step)];
        const label=next.getAttribute('aria-label');
        side.dataset.k=next.dataset.k;
        side.querySelector('img').src=next.dataset.art;
        side.querySelector('span').textContent=label;
        side.setAttribute('aria-label',(step<0?'이전':'다음')+' 프로젝트 · '+label);
        side.hidden=false;
      });
      video.pause();
      video.removeAttribute('src');
      video.poster=copy.dataset.poster;
      video.load();
      video.setAttribute('aria-label',name+' 무음 미리보기');
      pause.hidden=false;
      reflect();
      updateProgress();
      if(direction){
        status.textContent=copy.querySelector('.wk-kicker').textContent+' · '+copy.querySelector('h3').textContent;
        if(transition)turnCard(transition,step);
        else if(!reduce.matches){
          feature.animate([{opacity:.25,transform:'translateX('+(direction*18)+'px)'},{opacity:1,transform:'translateX(0)'}],
            {duration:220,easing:'ease-out'});
        }
      }
      sync();
    }
    function stepBy(step){select(current+step,step);}
    sides.forEach(side=>side.addEventListener('click',()=>stepBy(Number(side.dataset.step))));
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>{
      if(current!==i)select(i,i>current?1:-1);
    }));
    games.forEach(game=>game.addEventListener('click',()=>{
      if(copy.dataset.k!==game.dataset.k)select(current,1,game.dataset.k);
    }));
    root.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
      e.preventDefault();
      stepBy(e.key==='ArrowLeft'?-1:1);
      dots[current].focus({preventScroll:true});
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

    select(0,0);
    root.querySelector('.wk-under').hidden=false;
    root.querySelector('.wk-dots').hidden=false;
    // 다른 탭으로 가서 판이 숨겨지는 경우도 함께 처리한다.
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].intersectionRatio>=.24;
      sync();
    },{threshold:.24}).observe(video);
  }
  initProjects(pjs);

  /* 아래로 — 날짜순 이력(.wk-sub 줄)으로 */
  const down=document.querySelector('#p-work .wk-down'),sub=document.querySelector('#p-work .wk-sub');
  if(down&&sub)down.addEventListener('click',()=>sub.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
})();
