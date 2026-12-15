/* ═══ MO 서버(녹스) — 구조 · 개선 판 안의 고르기(병목 차수) ═══
   게임 소개 판은 mo-player.js, 하위 탭 여닫기는 tabs.js(12-03 · 옛 하위 탭 셋의 여닫기는 이 파일이 했다). 녹스 전체 구조(입체 그림 · 구조 카드)와 병목 카드 머리는 mo-tech.js 가 이 뒤에 붙인다.
   (12-07 전체 구조가 평면 구역도 → 입체 그림으로 바뀌며 이 파일의 상자 고르기(N 표 · 상자 → 카드)는 걷었다 — 상자가 단추가 아니다)
   다른 조각과 바깥 스코프를 나누지 않는다 — 이 파일 안에서 끝난다.
   병목 수치 출처 = Nox_MatchServer 최적화 반복 기록(64방 · 5분 · 세 판 중앙값) · 부하 한계 기록(11-15). */
(function(){
"use strict";

/* 병목 개선 — [차수, 이름, 틱 합(ms/초 · 중앙값), 변화, 그 뒤 닿은 방 수, 병목 자리, 고친 것, 같은 결과 확인, 커밋]
   6차는 틱 합이 오히려 올랐다(128.7 → 135.8 · 까닭 미결). 판정은 틱 밖 게임 바쁨으로 했다 — 그래서 그 줄 오른쪽에 「게임 바쁨」 값을 적는다(막대 색으로 가르던 .up 은 12-09 에 걷었다) */
const B=[
 ['기준','처음 잰 값',288.4,'','','','','',''],
 ['1차','시야 거르기',276.9,'−4.0%','','바닥 물건 소개 <code>AppendAoiStatics</code> — 틱의 21.4%','거리부터 보고 반경 안인 것만 「이미 소개했나」를 찾는다','패킷 종류별 개수 대조 폭 안 · 손실 0','b4d7a11'],
 ['2차','장애물 칸 색인',232.1,'−16.2%','224방','걸음 <code>UpdatePlayerMovement</code> 안 장애물 고리 — 17.0%','걸음마다 장애물 303개를 다 보던 것을 칸 색인으로 둘레만','패킷 대조 폭 안 · 손실 0','3740fd8'],
 ['3차','바닥 물건 칸 색인',200.3,'−13.7%','240방','<code>AppendAoiStatics</code> + <code>CollectAoiExits</code> — 21.4% + 12.0%','바닥 물건도 칸 색인 — 들어옴은 반경 칸만, 나감은 소개해 둔 것만, 차례는 전과 같게','시험 3,074자리 다름 0 · 일부러 틀린 판 7개 모두 걸림 · 패킷 대조 폭 안','663d716'],
 ['4차','별칭 찾기 묶음',154.9,'−22.7%','272방','<code>AliasTable::FindByObject</code> — <code>FillEntry</code> 13.4% 안','별칭 칸을 번호별로 묶어 그 묶음만 찾는다','시험 20만 걸음 다름 0 · 틀린 판 3개 걸림 · 패킷 대조 폭 안','394e40e'],
 ['5차','소개 배열',128.7,'−16.9%','','들어옴의 <code>introAt.count</code>(<code>std::map</code> 찾기) — 게임 스레드 20.4%','소개 기록을 번호 오름차순 배열로 — 이분 찾기','시험 20만 번 다름 0 · 틀린 판 3개 걸림 · 패킷 대조 같음','f5980db'],
 ['6차','인원 캐시',135.8,'게임 바쁨 −17.4%','','<code>CRoomManager::SeatCounts</code> — 틱 밖 빈 방 닫기 19.5%','방별 인원을 세션표 고칠 때 같이 고쳐 두고 참조로','판정 값 = 게임 바쁨(틱 밖) 221.8 → 183.2 · 틱 합은 오름(미결)','78e24f6'],
 ['7차','목록 재사용',117.5,'−13.5%','320방+','사람마다 · 틱마다 새로 잡던 목록 할당 — 할당 · 풀기 8.8%','목록을 버리지 않고 비워서 다시 쓴다','틀린 판 5개 걸림 · 패킷 대조 폭 안 · 손실 0','4ec1f6b']
];
const rows=document.getElementById('mb-rows'),mbc=document.getElementById('mb-card');
/* AI 파이프라인의 요약과 MO 서버의 실험별 상세는 같은 기록을 쓴다.
   틱 밖의 지표로 채택한 실험도 그래프에서는 측정한 틱 합 그대로 표시한다. */
function drawExperiments(records){
  const start=records[0][2], last=records[records.length-1][2];
  const peak=Math.max(...records.map(row=>row[2]));
  document.getElementById('ai-count').textContent=records.length-1;
  document.getElementById('ai-reduction').textContent=Math.round((1-last/start)*100);
  document.getElementById('ai-range').textContent=start.toFixed(1)+' → '+last.toFixed(1);
  const points=records.map(([label,,value],i)=>({
    label,value:value.toFixed(1), higher:i>0 && value>records[i-1][2],
    x:39+682*i/(records.length-1), y:193-150*value/peak
  }));
  const line=points.map(({x,y})=>x+' '+y).join(' L');
  document.querySelector('#ai-server .ai-chart').innerHTML=
    '<defs><linearGradient id="ai-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#48bcff" stop-opacity=".23"/><stop offset="1" stop-color="#48bcff" stop-opacity=".015"/></linearGradient></defs>'+
    [37,89,141,193].map(y=>`<path stroke="#233349" stroke-dasharray="4 5" d="M17 ${y}h730"/>`).join('')+
    `<path d="M${line}V193H39Z" fill="url(#ai-fill)"/><path d="M${line}" stroke="#71c8ff" stroke-width="3.5" fill="none"/>`+
    points.map(({x,y,higher,label,value})=>`<g transform="translate(${x} 0)" text-anchor="middle">
      <circle cy="${y}" r="6" stroke="#0e1929" stroke-width="3" fill="${higher?'#ffc982':'#8edbff'}"/>
      <text y="${y-17}" fill="${higher?'#ffd49c':'#e0efff'}" font-size="17" font-weight="650">${value}</text>
      <text y="218" font-size="15" fill="#a4b6ce">${label}</text></g>`).join('');
  /* 작은 화면과 화면 낭독기에는 같은 값을 행별로 보여 준다. */
  document.querySelector('#ai-server .ai-rows').innerHTML=points.map(({label,value,higher})=>
    `<li>${label}<i aria-hidden="true" style="width:${100*value/peak}%;background:var(--${higher?'game':'net'})"></i><b>${value}</b></li>`
  ).join('');
}
drawExperiments(B);
B.forEach((r,i)=>{
  const w=(r[2]/B[0][2]*100).toFixed(1);
  const b=document.createElement('button');
  b.type='button';b.className='mb-r'+(i===0?' base':'');b.dataset.i=i;
  b.innerHTML='<span class="nm"><i>'+r[0]+'</i>'+r[1]+'</span>'
    +'<span class="tr"><b style="width:'+w+'%"></b>'+(r[4]?'<span class="rm" style="left:calc('+w+'% - 30px)">→ '+r[4]+'</span>':'')+'</span>'
    +'<span class="v">'+r[2].toFixed(1)+'<small>'+(r[3]||'ms/초')+'</small></span>';
  /* 좁은 화면에서는 방 수를 이름 옆에 표시한다. .nm의 마지막 텍스트는 상세 제목에도 쓰인다. */
  if(r[4]) b.querySelector('.nm').dataset.room='→ '+r[4];
  if(i>0)b.addEventListener('click',()=>step(i));
  rows.appendChild(b);
});
function step(i){
  rows.querySelectorAll('.mb-r').forEach(b=>b.classList.toggle('act',+b.dataset.i===i));
  const r=B[i];
  mbc.innerHTML='<div class="mo-k">'+r[0]+'</div><h3>'+r[1]+'</h3><dl>'
    +'<dt>병목 자리</dt><dd>'+r[5]+'</dd><dt>고친 것</dt><dd>'+r[6]+'</dd>'
    +'<dt>틱 합</dt><dd><b>'+B[i-1][2].toFixed(1)+' → '+r[2].toFixed(1)+'</b> ms/초 · '+r[3]+'</dd>'
    +'<dt>같은 결과</dt><dd>'+r[7]+'</dd><dt>커밋</dt><dd><code>'+r[8]+'</code></dd></dl>';
}
step(4);

/* 액자 영상(11-25 ~ 12-03 · 직업 · 대전 흐름 카드 · 소리 단추)과 하위 탭 셋(#mosub data-mo · ?mo=)은 12-03 MO 서버 합치기로 옮겼다 —
   영상 · 장면 띠 · 소리는 mo-player.js(옛 규칙은 그 머리 주석), 하위 탭(게임 소개 · 전체 구조 · 병목 개선)과 옛 주소 ?mo=build · ?mo=bneck 은 tabs.js. */
})();
