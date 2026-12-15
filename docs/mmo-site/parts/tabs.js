(function(){
  /* 프로젝트 전환은 상단 탭이 맡는다. 넓은 화면에서는 목차를 왼쪽에 둔다. work·projecth에는 목차가 없다.
     (옛 상위 mo(NOX 서버) · shooter(슈팅 서버)의 하위 줄은 각자 판 안에서 mo.js · intro.js 가 열었다 — 12-03 까지.)
     12-03 MO 서버 — 상위 mo 하나 아래 프로젝트(proj = nox · shooter · 셸 #mosel) 와 보기(view = intro · tech · bneck · 판 안 #mosub · #shsub 의 data-view)
     두 값을 여기서 든다. 프로젝트를 바꾸면 보기는 게임 소개부터. tech = 전체 구조 · bneck = 병목 개선(녹스만).
     (12-07 녹스 tech 를 둘로 나눴다 — 사용자 「한번에 한페이지만 노출되게끔」. 그 전엔 tech 한 화면에 전체 구조 위 · 병목 개선 아래였다)
     1-2(bneck)는 판 셋이 같이 열린다 — 병목 지도(p-bneck) · 핵심 최적화(p-optimization) · 결과(p-crender).
     (넓은 화면은 2026-11-20 부터 그중 하나만 보인다 — 아래 showBn)
     (옛 하위 optimization(1-3 핵심 최적화)은 2026-10-27 에 1-2 아래로 내렸다.)
     한때 상위 탭 'dummy'(클라이언트)와 그 아래 2-1~2-3 하위 줄이 따로 있었다. 지금은 2-1 실행 화면
     녹화(p-crender)만 남아 1-2 맨 아래 결과 판이 됐다(10-23~27 에는 1-1 구조도 아래에 붙어 있었다).
     패널은 전부 그대로 형제로 두고 보이기만 두 값의 조합으로 정한다 —
     패널을 그룹 div 로 감싸면 p-build.hidden 이 false 인 채 부모만 숨어서
     칩 애니(pBuild.hidden 검사)가 안 보이는 화면에서 계속 돈다. */
  const tabs=[].slice.call(document.querySelectorAll(".tab"));
  /* 반드시 [data-sub] 로 좁힌다 — 클라 하위 줄도 같은 .subtab 클래스라, 안 좁히면 2-1~2-3 을
     누를 때 아래 subs 클릭 핸들러까지 함께 돌아 sub = getAttribute("data-sub") = null 이 된다.
     그 순간 화면은 클라 탭이라 멀쩡해 보이지만, MMO 탭으로 돌아오면 1-1·1-2 어느 쪽도 아니어서
     두 패널이 다 숨은 빈 화면이 뜬다. */
  const subs=[].slice.call(document.querySelectorAll(".subtab[data-sub]"));
  const games=Array.from(document.querySelectorAll("#devsub [data-game]"));
  let game="burrowbound";
  const cases=Array.from(document.querySelectorAll("#aisub [data-case]"));
  let aiCase="ai";
  const subbar=document.getElementById("subtabs");
  /* 구역 필터는 이 줄의 오른쪽 끝에 살지만 1-1 화면 전용이다 —
     1-2 나 다른 상위 탭에서는 눌러도 아무 일이 없는 버튼이 되므로 숨긴다.
     줄 높이는 .subtabs 의 min-height 가 잡아 두어 숨겨도 화면이 튀지 않는다. */
  const zonebar=document.getElementById("zonebar");
  let top="work", sub="intro";   /* 첫 화면 = 히스토리(12-07 · 그 전엔 MMORPG 소개 · 11-17 전엔 전체 구조). sub 는 MMORPG 를 열 때의 기본 하위 탭 */
  let proj="nox", view="intro";   /* MO 서버 안 — 위 머리 주석 */
  const projs=[].slice.call(document.querySelectorAll("#mosel [data-proj]"));
  const views=[].slice.call(document.querySelectorAll("#mosub [data-view], #shsub [data-view]"));
  const mosel=document.getElementById("mosel");
  const pane=id=>document.getElementById(id);
  const PANES={
    nox:{intro:pane("mo-intro"), tech:pane("mo-build"), bneck:pane("mo-bneck")},
    shooter:{intro:pane("sh-intro"), tech:pane("sh-build")}
  };
  /* 하위 줄 글자를 활성 상위 탭에 물린다 — 왼쪽 끝(--tabx)이 그 탭과 같아야 소속이 보인다.
     줄 자체는 화면 폭을 다 쓴다(바닥선이 끝까지 가야 하므로) — 움직이는 건 안쪽 여백뿐이다.
     offsetLeft 는 offsetParent 에 따라 기준이 흔들려서 탭 목록과의 상대 좌표로 잰다.
     중간 폭에서만 맞춘다. 더 좁으면 왼쪽 정렬, 더 넓으면 왼쪽 목차를 쓴다. */
  const tabsNav=document.querySelector(".tabs"), wrapEl=document.querySelector(".wrap");
  const tabRow=tabsNav.closest(".tabrow");
  const SPLIT=matchMedia("(min-width:1280px)");
  const indent=matchMedia("(min-width:841px) and (max-width:1279px)");
  let previousTab=null;
  function alignTabs(){
    if(!SPLIT.matches && !indent.matches) return;
    const at=tabsNav.querySelector(".tab.act");
    if(!at) return;
    if(SPLIT.matches){
      /* 프로젝트 아이콘은 빼고 이름만 잰다. 첫 표시와 창 크기·글꼴 변경 때는 즉시 맞춘다. */
      const label=at.querySelector("b").getBoundingClientRect();
      const x=label.left-tabRow.getBoundingClientRect().left;
      tabRow.classList.toggle("slide",previousTab!==null && previousTab!==at);
      tabRow.style.setProperty("--bar-x",x+"px");
      tabRow.style.setProperty("--bar-width",label.width+"px");
      previousTab=at;
      return;
    }
    const x=at.getBoundingClientRect().left-tabsNav.getBoundingClientRect().left;
    /* 들여쓴 하위 줄이 오른쪽 끝을 넘을 때는 왼쪽 정렬한다(12-03) — 884 폭에서 「Snow Derby」가 23px 잘렸다. */
    const over=[].some.call(document.querySelectorAll(".subtabs"), function(b){
      const n=b.querySelector(".subnav"); return !!n && n.offsetWidth>0 && x+n.scrollWidth>b.clientWidth;
    });
    wrapEl.style.setProperty("--tabx", (over ? 0 : x)+"px");
  }
  addEventListener("resize", alignTabs);
  /* 폰트가 늦게 얹히면 탭 폭이 바뀌어 좌표가 어긋난다 — 딥링크(#dummy 등)로 둘째·셋째 탭이
     처음부터 활성인 경우에 실제로 틀어진다. 글꼴이 준비된 뒤 한 번 더 잰다. */
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(alignTabs);
  /* 탭을 옮기면 주소창 끝도 같이 바뀐다 — 새로고침·즐겨찾기·링크 넘기기가 보던 화면으로 돌아온다.
     아래 딥링크(읽기)의 짝이다. 읽기만 있고 쓰기가 없어서, 주소는 늘 첫 화면 하나뿐이었다.
     첫 화면(히스토리 · 12-07 전엔 MMORPG 소개)만 표시가 없다 — 기본값을 주소에 적으면 같은 화면에 주소가 둘 생긴다
     (포폴 홈에서 들어온 사람은 표시 없음, 탭 눌러 되돌아온 사람은 #work). MMORPG 소개는 이제 #intro 를 적는다.
     pushState 가 아니라 replaceState 인 까닭: 쌓으면 탭을 누른 횟수만큼 방문기록이 생겨
     들어온 페이지로 나가려면 뒤로가기를 그만큼 눌러야 한다.
     첫 paint() 에서는 부르지 않는다(booted) — 들고 들어온 주소를 그 자리에서 지우면
     노션 등에 걸어 둔 #bneck 딥링크가 통째로 무의미해진다. */
  let booted=false;
  function moHash(section){
    return (proj==="shooter" ? "shooter" : "mo")+(section==="intro" ? "" : "-"+section);
  }
  function syncHash(){
    if(!booted) return;
    const h = (top==="work")  ? ""
            : (top==="mmo")   ? (sub==="bneck" && SPLIT.matches ? bnHash(wrapEl.dataset.bn) : sub)
            : top==="development" ? game
            : top==="ai" ? aiCase
            : top==="mo" ? moHash(view)
            : top;
    /* 옛 주소 ?mo=build 는 들어올 때 한 번만 읽는다 — 남겨 두면 탭을 옮긴 뒤 새로고침했을 때 그 보기로 되돌아간다 */
    const q=new URLSearchParams(location.search); q.delete("mo");
    const search=q.toString() ? "?"+q : "";
    history.replaceState(null, "", location.pathname+search+(h ? "#"+h : ""));
  }
  /* 1-2 판 셋을 한 화면씩(2026-11-20) — 넓은 화면(1280 이상)에서는 병목 지도 · 핵심 최적화 · 실서버 화면 중
     하나만 보인다. PC 목차와 개별 링크는 해당 판을 바로 연다.
     세 판의 hidden 은 그대로 두고(1-2 면 셋 다 열림) .wrap 의 data-bn 하나로 CSS 가 나머지를 끈다(common.css 같은 날 주석) —
     hidden 을 만지면 예열(scene.js prewarm) · 녹화 재생(client-render.js) · 핵심 최적화 그림 장전(optimization.js)이
     「판이 열렸다」로 읽는 값이 같이 흔들린다. 좁은 화면은 그 CSS 가 안 걸려 예전처럼 이어 붙은 채 스크롤한다 —
     그래서 좁은 화면이면 false 를 돌려주고, 부른 쪽이 예전처럼 그 판까지 내려 준다. */
  function bnHash(id){
    if(id==="p-crender") return "crender";
    if(id==="p-optimization") return window.__optimizationHash ? window.__optimizationHash() : "optimization";
    return "bneck";
  }
  /* 넓은 화면 왼쪽에는 이동할 수 있는 목적지만 한 단계로 둔다.
     2D의 병목 개선은 좁은 화면에서만 탭이다. PC에서는 그 안의 세 판이 각각 독립 항목이다.
     실제 탭 전환과 주소 처리는 원래 단추와 showBn이 맡는다. */
  const chapters=document.getElementById("chapters");
  const groups=new Map();
  const sections=[["p-bneck","병목 지도"],["p-optimization","핵심 최적화"],["p-crender","실서버 화면"]];
  function addGroup(key, sources){
    const group=document.createElement("div");
    group.className="chapter-list";
    group.dataset.project=key;
    group.hidden=true;
    const title=document.createElement("h2");
    title.textContent=tabs.find(tab=>tab.dataset.tab===key).querySelector("b").textContent;
    group.append(title);
    const items=[];
    function add(source, label, panel){
      const button=document.createElement("button");
      button.type="button";
      button.className="chapter";
      button.textContent=label;
      const target=panel || source.getAttribute("aria-controls");
      if(target) button.setAttribute("aria-controls",target);
      else if(source.dataset.proj) button.setAttribute("aria-controls",source.dataset.proj==="shooter" ? "p-shooter" : "p-mo");
      button.addEventListener("click",function(){
        if(scrollY>0) scrollTo(0,0);
        if(!panel){ source.click(); return; }
        if(sub==="bneck") showBn(panel);
        else { sub="bneck"; paint(panel); }
      });
      group.append(button);
      items.push({button,source,panel});
    }
    sources.forEach(function(source){
      if(source.dataset.sub==="bneck") sections.forEach(([id,label])=>add(source,label,id));
      else add(source,source.textContent);
    });
    chapters.append(group);
    groups.set(key,{group,items});
  }
  addGroup("mmo",subs);
  addGroup("mo",projs);
  addGroup("ai",cases);
  addGroup("development",games);

  /* 선택 표시는 각 단추가 그린다. 창 크기와 글꼴이 바뀌어도 좌표를 다시 잴 필요가 없다. */
  function syncChapters(){
    const current=groups.get(top);
    chapters.hidden=!current;
    groups.forEach(function(entry){ entry.group.hidden=entry!==current; });
    if(!current) return;
    current.items.forEach(function({button,source,panel}){
      const on=source.classList.contains("act") && (!panel || panel===wrapEl.dataset.bn);
      if(on) button.setAttribute("aria-current","page");
      else button.removeAttribute("aria-current");
    });
  }

  /* MO 서버는 PC에서 한 게임의 설명을 이어서 읽고, 좁은 화면에서는 기존 보기 하나만 연다.
     view는 두 레이아웃에서 같은 주소와 방문 위치를 가리킨다. */
  function paintMo(){
    views.forEach(function(b){
      const on=b.dataset.view===view;
      b.classList.toggle("act",on);
      b.setAttribute("aria-selected",String(on));
    });
    for(const [name,el] of Object.entries(PANES[proj])) el.hidden=!SPLIT.matches && name!==view;
  }
  function positionMo(section=view,behavior="instant"){
    if(top!=="mo") return;
    if(SPLIT.matches && section!=="intro") PANES[proj][section].scrollIntoView({block:"start",behavior});
    else scrollTo({top:0,behavior});
  }
  /* 본문 바로가기는 다른 프로젝트의 선택을 초기화하는 hashchange 없이 문서 안에서 이동한다.
     새 탭 열기와 링크 복사는 기존 공유 주소를 그대로 사용한다. */
  document.querySelectorAll(".mo-jump").forEach(function(link){
    link.addEventListener("click",function(event){
      if(event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const section=Object.keys(PANES[proj]).find(name=>link.hash==="#"+moHash(name));
      if(!section) return;
      event.preventDefault();
      const target=PANES[proj][section];
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      positionMo(section,matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
    });
  });
  SPLIT.addEventListener("change",function(){
    if(top==="mmo" && sub==="bneck"){
      if(SPLIT.matches) scrollTo(0,0);
      else document.getElementById(wrapEl.dataset.bn).scrollIntoView({block:"start"});
      return;
    }
    if(top!=="mo") return;
    paintMo();
    alignTabs();
    positionMo();
  });
  /* 각 설명이 화면 중앙에 들어오면 공유 주소만 바꾼다. 스크롤 중 영상이나 도표를 다시 그리지 않는다. */
  addEventListener("scroll",function(){
    if(top!=="mo" || !SPLIT.matches) return;
    let next="intro";
    const panes=PANES[proj];
    if(scrollY>0){
      for(const name in panes){
        if(panes[name].getBoundingClientRect().top<=innerHeight/2) next=name;
      }
    }
    if(next!==view){ view=next; syncHash(); }
  },{passive:true});

  function showBn(id){
    const was=wrapEl.dataset.bn;
    wrapEl.dataset.bn=id;
    if(!SPLIT.matches) return false;
    syncChapters();
    if(scrollY>0) scrollTo(0,0);
    if(was===id) return true;
    /* 다른 탭 전환과 같은 0.24초 페이드(아래 탭 전환 페이드 IIFE) — 그쪽은 원래 단추를 누를 때만 걸려 여기서 직접 건다 */
    const el=document.getElementById(id);
    if(el && el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([{opacity:0},{opacity:1}],{duration:240, easing:"ease-out"});
    syncHash();
    return true;
  }
  window.__bnShow=showBn;
  function paint(bn="p-bneck"){
    /* 숨기기 '전에' 설계 씬이 화면 어디에 얼마 크기로 있었는지 잰다 — 숨긴 뒤에는 0 이 나온다.
       병목 지도가 바로 이 자리에 겹쳐 시작해야 '그림이 그대로 있다가 변한다' 가 된다.
       이 값은 곧 '1-1 에서 1-2 로 건너왔다' 는 표시이기도 하다 — 없으면 scene.js 가 전환 애니를
       통째로 건너뛴다. 그래서 조건이 둘 더 붙는다:
         booted  — 첫 paint(#bneck 딥링크로 곧장 들어온 경우)를 뺀다. 전환 애니가 하는 말은
                   '방금 보던 그 구조가 이 지도로 변한다' 인데, 그 사람은 설계 화면을 본 적이 없다.
                   남는 것은 1.9초 기다림뿐이라 지도를 바로 띄운다.
         !pb.hidden — 직전 화면이 실제로 1-1 이었을 것(클라이언트·링크 탭에서 건너오면 false). */
    const pb=document.getElementById("p-build"), sc=document.getElementById("scene");
    const fromRect=(booted && !pb.hidden && top==="mmo" && sub==="bneck" && bn==="p-bneck") ? sc.getBoundingClientRect() : null;
    tabs.forEach(function(t){ var on=(t.getAttribute("data-tab")===top);
      t.className = on ? "tab act" : "tab"; t.setAttribute("aria-selected", on?"true":"false"); });
    subs.forEach(function(t){ var on=(t.getAttribute("data-sub")===sub);
      t.className = on ? "subtab act" : "subtab"; t.setAttribute("aria-selected", on?"true":"false"); });
    subbar.hidden  = (top!=="mmo");
    if(zonebar) zonebar.hidden = !(top==="mmo" && sub==="build");
    /* 1-1 의 나가는 문은 2026-10-27 에 씬 왼쪽 아래(#p-build 안)로 내려가 판과 함께 숨는다 — 여기서 따로 끄지 않는다 */
    document.getElementById("p-build").hidden = !(top==="mmo" && sub==="build");
    document.getElementById("p-bneck").hidden = !(top==="mmo" && sub==="bneck");
    document.getElementById("p-optimization").hidden = !(top==="mmo" && sub==="bneck");   /* 1-2 아래 */
    document.getElementById("p-crender").hidden = !(top==="mmo" && sub==="bneck");   /* 1-2 맨 아래 */
    if(top==="mmo" && sub==="bneck") wrapEl.dataset.bn=bn;
    document.getElementById("p-intro").hidden = !(top==="mmo" && sub==="intro");
    document.getElementById("p-mo").hidden    = !(top==="mo" && proj==="nox");
    document.getElementById("p-shooter").hidden = !(top==="mo" && proj==="shooter");
    if(mosel) mosel.hidden = (top!=="mo");
    projs.forEach(function(b){ const on=(b.dataset.proj===proj); b.classList.toggle("act",on); b.setAttribute("aria-selected",on?"true":"false"); });
    if(top==="mo") paintMo();
    document.getElementById("p-projecth").hidden = (top!=="projecth");
    document.getElementById("p-ai").hidden = (top!=="ai");
    selectPage(cases,"case",aiCase);
    document.getElementById("p-development").hidden = (top!=="development");
    selectPage(games,"game",game);
    document.getElementById("p-work").hidden  = (top!=="work");   /* 히스토리(12-07 · 처음 이름 작업 현황) */
    syncChapters();
    alignTabs();   /* 활성 탭이 방금 바뀌었으니 하위 줄 들여쓰기도 그 탭에 맞춘다(12-03 판 여닫기 뒤로 옮김 — 넘침은 보이는 하위 줄로 잰다) */
    if(window.__optimizationVisibility)window.__optimizationVisibility(top==="mmo"&&sub==="bneck");
    /* 구조도 화면으로 올 때마다 구역 강조는 전체로 — 켜 둔 구역을 들고 다니지 않는다 */
    if(top==="mmo" && sub==="build" && window.resetZone) window.resetZone();
    /* 이 화면으로 (다시) 들어올 때는 첫 로드와 똑같이 '구조가 먼저 서고 데이터가 흐른다' 를 다시 보여준다.
       그냥 흐름만 되살리면, 돌아온 순간 칩이 이미 화면 한복판을 지나가고 있다 —
       무엇이 어디서 출발해 어디로 가는지가 이 그림의 요지인데 그 시작을 놓치게 된다.
       __scenePlay 가 흐름 정지 → 처음으로 되돌리기 → 등장 웨이브 → 웨이브가 끝난 뒤 흐름 시작까지 한다.
       첫 로드에서는 이 IIFE 가 웨이브 IIFE 보다 먼저라 __scenePlay 가 아직 없다 —
       그때는 웨이브 IIFE 가 스스로 한 번 재생하므로 흐름만 켜 두면 된다(이중 재생 없음). */
    if(top==="mmo" && sub==="build"){
      if(window.__scenePlay) window.__scenePlay();
      else if(window.__flowStart) window.__flowStart();
    }
    /* 병목 지도로 들어올 때마다 '설계 → 청사진' 전환 애니를 처음부터.
       설계 씬이 있던 자리를 넘겨줘야 그 자리에 그대로 겹친 채 시작한다(위에서 숨기기 전에 재 뒀다) */
    if(top==="mmo" && sub==="bneck" && window.playBneckIntro) window.playBneckIntro(fromRect);
    /* 두 실행 녹화는 숨은 동안 멈춰 있다(화면에 없는 그림을 디코딩할 이유가 없다).
       1-2 로 들어올 때 장전해 두면, 맨 아래 결과 판까지 내려와 화면에 걸리는 순간
       client-render.js 가 재생과 진입 애니를 건다. */
    if(top==="mmo" && sub==="bneck" && window.__crenderPlay) window.__crenderPlay();
    syncHash();
  }
  function selectPage(buttons,key,value){
    for(const button of buttons){
      const on=button.dataset[key]===value;
      button.classList.toggle("act",on);
      if(on) button.setAttribute("aria-current","page"); else button.removeAttribute("aria-current");
      document.getElementById(button.getAttribute("aria-controls")).hidden=!on;
    }
  }
  /* 고정 탭은 개발 이력 아래에서도 누를 수 있다. 같은 탭을 다시 눌러도 첫 화면으로 돌아간다. */
  tabs.forEach(function(t){ t.addEventListener("click",function(){
    if(scrollY>0) scrollTo(0,0);
    top=t.getAttribute("data-tab");
    if(top==="mo" && SPLIT.matches) view="intro";
    paint(top==="mmo" && sub==="bneck" ? wrapEl.dataset.bn : undefined);
  }); });
  subs.forEach(function(t){ t.addEventListener("click",function(){
    /* 병목 개선의 고정 하위 줄에서 나갈 때 다음 판도 처음부터 보인다. */
    if(scrollY>0) scrollTo(0,0);
    top="mmo"; sub=t.getAttribute("data-sub"); paint();
  }); });
  games.forEach(button=>button.addEventListener("click",()=>{top="development"; game=button.dataset.game; paint();}));
  cases.forEach(button=>button.addEventListener("click",()=>{top="ai"; aiCase=button.dataset.case; paint();}));
  projs.forEach(function(b){ b.addEventListener("click",function(){
    top="mo";
    if(SPLIT.matches || proj!==b.dataset.proj) view="intro";
    proj=b.dataset.proj;
    paint();
  }); });
  /* 좁은 화면의 게임별 보기 단추 */
  views.forEach(function(b){ b.addEventListener("click",function(){ top="mo"; proj=b.closest("#shsub") ? "shooter" : "nox"; view=b.dataset.view; paint(); }); });
  /* 해시 딥링크 — #bneck 은 하위 탭이라 상위까지 같이 열어 준다 */
  function readAddress(){
    if(location.hash==="#snowball-derby") history.replaceState(history.state, "", "#snow-derby");
    const h0=(location.hash||"").replace("#","");
    top="work"; sub="intro"; proj="nox"; view="intro";   /* 주소 없음 = 히스토리(12-07) */
    let toOpt=false, toRender=false;
    if(h0==="intro"||h0==="build"||h0==="bneck"){ top="mmo"; sub=h0; }
    /* 옛 1-3 컨텐츠 주소(#content)는 소개 판으로 — 11-17 에 소개와 합쳐졌다 */
    else if(h0==="content"){ top="mmo"; sub="intro"; }
    /* 옛 1-3 주소(#optimization · #optimization-<그림>)는 1-2 를 열고 핵심 최적화 판까지 내려 준다 */
    else if(h0==="optimization"||h0.indexOf("optimization-")===0){ top="mmo"; sub="bneck"; toOpt=true; }
    else if(cases.some(button=>button.dataset.case===h0)){top="ai"; aiCase=h0;}
    else if(h0==="development" || games.some(button=>button.dataset.game===h0)){
      top="development"; game=h0==="development" ? "burrowbound" : h0;
    }
    /* MO 서버(12-03) — 옛 주소 #mo(녹스 소개) · #shooter(슈팅 소개) · ?mo=build#mo · ?mo=bneck#mo(옛 하위 탭 · mo.js 가 읽던 것)는 그대로 열고,
       새 주소 #mo-tech(전체 구조) · #mo-bneck(병목 개선 · 12-07 부터 따로 선 보기 — 그 전엔 같은 화면을 거기까지 내렸다) · #shooter-tech */
    else if(h0==="mo"||h0==="mo-tech"||h0==="mo-bneck"){
      top="mo"; proj="nox";
      const q=new URLSearchParams(location.search).get("mo");
      view=(h0==="mo-bneck"||(h0==="mo"&&q==="bneck")) ? "bneck" : (h0==="mo-tech"||q==="build") ? "tech" : "intro";
    }
    else if(h0==="shooter"||h0==="shooter-tech"){ top="mo"; proj="shooter"; view=(h0==="shooter-tech") ? "tech" : "intro"; }
    else if(h0==="projecth"||h0==="work"){ top=h0; }   /* 옛 #misc(링크 모음 · 12-07 뺌)는 표에 없어 첫 화면으로 간다 */
    /* 옛 클라이언트 탭 주소(#dummy · #crender · #csafe · #cload · #cenv)는 노션 등에 걸려 있을 수 있어
       전부 1-2 로 열고 맨 아래 결과 판(실행 화면 녹화)까지 내려 준다. #csafe·#cload·#cenv 는 뺀 자리였다 */
    else if(h0==="dummy"||h0==="crender"||h0==="csafe"||h0==="cload"||h0==="cenv"){ top="mmo"; sub="bneck"; toRender=true; }
    const target=toRender ? "p-crender" : toOpt ? "p-optimization" : undefined;
    paint(target);
    if(top==="mo" && SPLIT.matches && view!=="intro"){
      /* 첫 로드 때는 mo-player.js가 소개 영상을 다시 배치한 뒤에 좌표가 정해진다. */
      if(document.readyState==="complete") positionMo();
      else addEventListener("load",()=>positionMo(),{once:true});
    }
    /* 좁은 화면은 2D의 세 판을 이어 붙이므로 글꼴과 그림이 올라온 뒤 해당 위치로 이동한다. */
    if(target && !SPLIT.matches){
      const scrollToTarget=()=>document.getElementById(target).scrollIntoView({block:"start"});
      if(document.readyState==="complete") scrollToTarget();
      else addEventListener("load", scrollToTarget, {once:true});
    }
  }
  readAddress();
  addEventListener("hashchange", function(){
    /* 이력 카드에서 열면 이전 스크롤을 비운다. 최적화·실서버의 개별 위치는 readAddress가 정한다. */
    if(scrollY>0) scrollTo(0,0);
    booted=false;
    readAddress();
    booted=true;
  });
  booted=true;   /* 여기서부터는 사람이 탭을 누른 것이므로 주소를 따라가게 한다 */

})();

/* 맨 위로(2026-10-28) — 1-2 에서 하위 탭 줄이 화면 위에 붙어 있을 때만 켜고, 파란 호로 내려온 정도를 보인다.
   '붙어 있다' = 줄의 위끝이 상단 메뉴의 아래끝에 닿았고 페이지가 내려가 있다. 1-2 가 아니면 CSS 가 아예 안 그린다.
   탭을 바꾸면 스크롤 없이 페이지 길이가 바뀌므로 탭 클릭 뒤에도 한 번 다시 잰다. */
(function(){
  const btn=document.querySelector(".subtop"), bar=document.getElementById("subtabs"), nav=document.querySelector(".tabrow");
  if(!btn||!bar) return;
  const arc=btn.querySelector(".subtop-arc"), C=106.8;   /* 둘레 = 2π×17 — mmo.src.html 의 dasharray 와 같은 값 */
  let queued=false;
  function update(){
    queued=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    const p=max>0 ? Math.min(1, Math.max(0, scrollY/max)) : 0;
    btn.classList.toggle("on", scrollY>0 && bar.getBoundingClientRect().top<=nav.getBoundingClientRect().bottom+0.5);
    if(arc) arc.setAttribute("stroke-dashoffset", (C*(1-p)).toFixed(1));
  }
  function req(){ if(!queued){ queued=true; requestAnimationFrame(update); } }
  addEventListener("scroll", req, {passive:true});
  addEventListener("resize", req);
  document.addEventListener("click", function(e){ if(e.target.closest(".tab,.subtab")) setTimeout(req, 0); });
  btn.addEventListener("click", function(){
    scrollTo({top:0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  });
  update();
})();

/* 아래로(2026-10-28) — 맨 밑 결과 판(#p-crender)의 아래끝이 화면 안에 들어오기 전까지 켜 둔다.
   누르면 아직 위끝이 화면 위쪽에 안 닿은 다음 판으로 — 핵심 최적화 → 결과 판. 둘 다 지났으면 결과 판 끝으로.
   1-2 가 아니면 CSS 가 안 그리지만 잴 대상(#p-crender)이 숨어 있으면 높이가 0 이라 끄는 쪽으로 떨어진다. */
(function(){
  const btn=document.querySelector(".subdown");
  if(!btn) return;
  const last=document.getElementById("p-crender");
  const stops=["p-optimization","p-crender"].map(function(id){ return document.getElementById(id); }).filter(Boolean);
  let queued=false;
  function update(){
    queued=false;
    const r=last ? last.getBoundingClientRect() : null;
    btn.classList.toggle("on", !!r && r.height>0 && r.bottom>innerHeight+2);
    btn.classList.toggle("idle", scrollY<40);
  }
  function req(){ if(!queued){ queued=true; requestAnimationFrame(update); } }
  addEventListener("scroll", req, {passive:true});
  addEventListener("resize", req);
  addEventListener("load", req);
  document.addEventListener("click", function(e){ if(e.target.closest(".tab,.subtab")) setTimeout(req, 0); });
  btn.addEventListener("click", function(){
    const smooth=matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    /* scrollIntoView가 상단 두 줄 아래에 맞춘 판은 이미 도착한 판이다. */
    const edge=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const next=stops.find(function(el){ return el.getBoundingClientRect().top>edge+1; });
    if(next) next.scrollIntoView({block:"start", behavior:smooth});
    else if(last) last.scrollIntoView({block:"end", behavior:smooth});
  });
  update();
})();

/* 탭 전환 페이드(2026-11-20) — 원래 단추(.tabrow .tab · .subtab · .gi-it)를 누르면 새로 보이게 된 판이
   0.24초 동안 흐릿하게 나타난다. 왼쪽 목차는 원래 단추를 대신 누르므로 저절로 같이 걸린다.
   시안 넷(A 페이드 · B 떠오르기 · C 방향 밀기 · D 겹쳐 바꾸기)을 실제 판에 얹어 비교하고 A 를 골랐다(사용자 선택).
   D 는 섞이는 중간에 구조도와 게임 화면 글자가 겹쳐 보였고, A 가 이 페이지의 차분한 톤에 가장 가깝다.
   - 병목 개선으로 들어갈 때는 걸지 않는다 — 구조도가 병목 지도로 펴지는 장면(playBneckIntro)이 이미 전환이다.
     그래서 TGT 에 #p-bneck 줄기(#p-optimization · #p-crender)가 없다. 새 판을 더하면 여기도 넣을 것.
   - 새로 보이게 된 것 중 가장 바깥 것 하나만 — 상위 탭을 바꾸면 판(#p-mo) · 그 안 하위 판(#mo-intro) · 카드(.gi-card)가
     한꺼번에 보이게 되는데, 다 흐리게 하면 투명도가 곱해져 끝이 늦게 밝아진다.
   - 재는 때를 rAF 로 미룬다 — 원래 단추의 처리(판 여닫기)가 끝난 뒤, 새 판이 처음 그려지기 전에 걸어야 번쩍임이 없다.
   - 소개 판 그림은 흐리게 하지 않고 옛 그림을 위에 한 장 남겨 걷어 낸다 — 판 바탕(#05080e)이 비쳐 깜빡여 보이지 않게.
   - 움직임 줄이기 설정이면 아무것도 안 한다. */
(function(){
  const RM=matchMedia("(prefers-reduced-motion: reduce)");
  const TGT="#p-intro,#p-build,#p-mo,#p-shooter,#p-projecth,#p-ai,.ai-case,#p-development,#p-work,.mo-pane,.sh-pane,.gi-card";
  function vis(){ return [].slice.call(document.querySelectorAll(TGT)).filter(function(e){ return e.getClientRects().length>0; }); }
  let before=null;
  function run(){
    const was=before; before=null;
    const now=vis().filter(function(e){ return was.indexOf(e)<0; });
    now.forEach(function(e){
      if(now.some(function(o){ return o!==e && o.contains(e); })) return;
      e.animate([{opacity:0},{opacity:1}],{duration:240, easing:"ease-out", id:"tabfade"});
    });
  }
  function ghost(b){
    const img=b.closest(".gi").querySelector(".gi-fr img"); if(!img) return;
    const g=img.cloneNode(); g.alt=""; g.setAttribute("aria-hidden","true"); g.style.pointerEvents="none";
    img.parentNode.appendChild(g);
    requestAnimationFrame(function(){   /* 새 그림이 풀린 뒤에 걷어야 빈 바탕이 안 비친다 */
      const p=img.decode ? img.decode().catch(function(){}) : Promise.resolve();
      p.then(function(){ g.animate([{opacity:1},{opacity:0}],{duration:320, easing:"ease", fill:"forwards", id:"tabfade-img"}).onfinish=function(){ g.remove(); }; });
    });
  }
  document.addEventListener("click", function(e){
    const b=e.target.closest && e.target.closest(".tabrow .tab,.subtab,.gi-it");
    if(!b || b.classList.contains("act") || RM.matches) return;
    if(b.dataset.sub==="bneck") return;
    if(b.classList.contains("gi-it")) ghost(b);
    if(!before){ before=vis(); requestAnimationFrame(run); }
  }, true);
})();
