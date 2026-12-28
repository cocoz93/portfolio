/* 구조도 등장(12-29) — 무점검 업데이트 · MO 전체 구조(NOX · 슈팅) · NOX 병목 개선 · AI 성능 최적화와 구현 및 검증이 화면에 들어올 때마다 바닥 → 회로 → 서버 → 이름표 차례로 선다.
   2D 「전체 구조」의 등장(wave.js)과 같은 뜻이다: 왼쪽 아래(클라이언트)에서 오른쪽 위로 번지고, 구조가 다 선 뒤에 데이터가 흐른다.
   탭 코드(tabs.js paint)가 판을 연 뒤 __enterPlay 를 부른다. 이미 그 화면에서 목차를 다시 눌러도 처음부터 다시 선다.

   - 시작 모습만 적고(from) 끝 모습은 적지 않는다 — 단계별 흐림 · 꺼진 구역처럼 요소가 원래 가진 값으로 저절로 끝난다.
     fill 이 backwards 라 끝나면 아무 흔적도 안 남는다(고른 구역 강조 · 단계 넘기기와 섞이지 않는다).
   - 움직임은 transform 이 아니라 translate 다. 그림 조각과 이름표가 transform 으로 제 자리를 잡고 있어 그걸 덮으면 엉뚱한 곳에 선다.
   - 전체 1.2초 안팎 — 2D 등장(0.62초)보다 긴 것은 바닥과 서버를 나눠 세우기 때문이다. 이름표를 읽기 시작하는 때는 0.9초쯤이다. */
(function(){
  const RM=matchMedia("(prefers-reduced-motion:reduce)");
  const EASE="cubic-bezier(.22,.9,.3,1)";   /* common.css scenePop 과 같은 곡선 */
  const FROM={
    fade:{opacity:0},
    rise:{opacity:0, translate:"0 16px"},
    drop:{opacity:0, translate:"0 -28px"}
  };
  /* 줄 = 고를 것 · 모양 · 시작(ms) · 첫째와 막내의 차이(ms) · 하나의 길이(ms). draw 는 선이 그어진다 */
  /* AI 두 그림은 조각에 이름을 안 붙이고 든 것으로 가른다 — 바닥(.glow) · 회로(.wire) · 나머지(서버, 더미, 코드). 봇 테스트 칸(.tl)은 하나씩 켜진다 */
  const FLOOR=":has(>.glow)", WIRE=":has(>.wire,>g>.wire)";
  const AI=[
    [".amc-svg>g"+FLOOR,"rise",0,240,300],
    [".amc-svg>g"+WIRE+":not("+FLOOR+")","fade",260,200,220], [".wire","draw",260,260,460],
    [".amc-svg>g:not("+FLOOR+"):not("+WIRE+"):not(.tl)","drop",340,320,340], [".tl>*","drop",560,420,220],
    [".amc-lab","fade",680,240,240], [".amc-tag.vis","fade",1140,0,240], [".pulse","fade",1160,0,360]];
  const FIGS=[
    {root:"#ai-mmo-case .amc-board", rows:AI},
    {root:"#ac-case .amc-board", rows:AI},
    {root:"#ru-case .amc-board", rows:[
      [".en-floor","rise",0,240,300],
      [".en-wire","fade",260,200,220], [".en-wire .wire","draw",260,260,460],
      [".en-chip","drop",340,280,320], [".en-seat","drop",300,260,240],
      [".amc-lab","fade",640,240,240], [".en-actor","drop",860,100,300],
      [".amc-tag","fade",1100,0,240], [".pulse","fade",1140,0,360]]},
    {root:"#mo-build .ms-iso", rows:[
      [".ly-zone>g","rise",0,240,300],
      [".ly-lane>*","fade",260,300,240], [".ly-core>g","fade",420,0,260], [".ly-shad>*","fade",460,260,240],
      [".ly-body>g:not([data-n=client])","drop",380,300,320], [".ly-body .sq","drop",300,260,240],
      [".ly-lbl>*","fade",680,260,240], [".ly-chipB","fade",1140,0,200]],
      flow:[1140,function(){ if(window.__noxFlow) window.__noxFlow(); }]},   /* 데이터도 구조가 선 뒤 첫 걸음부터 */
    {root:"#sh-build .ms-fig svg", rows:[
      [".grp","fade",0,0,300],
      [".nd","rise",80,420,300], [".ln","draw",420,320,420], [".lb","fade",760,220,240]]}
  ];
  const running=[];
  let flowTimer=0;
  function stop(){ running.splice(0).forEach(a=>a.cancel()); clearTimeout(flowTimer); }
  function start(fig, root){
    /* 자리를 먼저 다 재고 움직인다 — 재기와 걸기를 섞으면 그때마다 화면 계산이 다시 돈다 */
    const plan=fig.rows.map(function([q,kind,t0,span,ms]){
      const els=[...root.querySelectorAll(q)].filter(e=>e.getClientRects().length);   /* 지금 단계에 없는 조각은 자리도 없다 */
      const at=els.map(e=>{ const r=e.getBoundingClientRect(); return r.left+r.width/2-r.top-r.height/2; });   /* 왼쪽 아래일수록 먼저 */
      const lo=Math.min(...at), range=Math.max(...at)-lo || 1;
      return els.map((el,i)=>({el, kind, ms, delay:t0+(at[i]-lo)/range*span, len:kind==="draw" ? el.getTotalLength() : 0}));
    }).flat();
    for(const {el,kind,ms,delay,len} of plan){
      const frames=kind==="draw" ? [{strokeDasharray:"0 "+len},{strokeDasharray:len+" 0"}] : [FROM[kind],{}];
      running.push(el.animate(frames,{duration:ms, delay, easing:EASE, fill:"backwards"}));
    }
    if(fig.flow) flowTimer=setTimeout(fig.flow[1],fig.flow[0]);
  }
  window.__enterPlay=function(){
    stop();
    if(RM.matches) return;
    for(const fig of FIGS){
      const root=document.querySelector(fig.root);
      if(root && root.getClientRects().length) start(fig,root);
    }
    if(window.__mbkPlay) window.__mbkPlay();   /* 병목 개선은 블록 높이가 곧 값이라 mo.js 가 직접 세운다 */
  };
  window.__enterPlay();   /* 주소로 바로 열었을 때 — 첫 paint 는 이 파일보다 먼저 돈다 */
})();
