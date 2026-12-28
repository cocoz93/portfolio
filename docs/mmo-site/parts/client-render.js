/* ═══════════ ① 클라이언트 — 콘솔 / 웹 실제 실행 녹화 ═══════════
   전에는 이 자리에서 시뮬레이션 한 벌을 돌려 캔버스 두 장에 다시 그렸다(콘솔 문자판 + 픽셀 렌더).
   규칙(맵 120×120 · 섹터 20 · 시야 = 내 섹터 ±1 · 틱 40ms)을 실물과 같게 맞춰 놨어도, 보는 사람에게
   재현은 결국 그림이다. 그래서 실제로 서버를 띄우고 두 클라이언트로 접속해 녹화한 영상으로 바꿨다.
   재현 코드(서버 틱 · 도착 지연 · 데드레커닝 · 문자판 · 픽셀 렌더 약 650줄)는 통째로 걷어냈다.

   ── 여기 남은 일 셋 ──
   ① 규격 여섯 칸, ② 판이 보일 때만 재생 — 숨은 판에서 두 영상이 돌면 화면에 없는 그림에 디코딩을 쓴다,
   ③ 이 화면으로 들어올 때마다 진입 애니를 처음부터(1-1 이 웨이브를 다시 트는 것과 같은 자리).
   판 크기·이름표 자리 계산은 전부 CSS 가 한다(히어로 66.6% 의 근거는 CSS 쪽 주석 참고).
   진입 애니의 길이·방향·곡선도 전부 CSS 다 — 여기는 켜고 끄는 일만 한다. */
(function(){
"use strict";
var pane=document.getElementById("p-crender");
if(!pane) return;
var vids=[document.getElementById("vd-con"),document.getElementById("vd-web")];
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ═══ 규격 세 값 ═══
   ※ 한때 여기에 칩 넷(두 화면 한 서버 · 데드레커닝 · 묶음 되풀기 · 릴레이 43줄)과 그 설명 문단이
   있었다. 눌러야 보이는 글은 안 읽힌다 — 알맹이는 통째로 노션 쪽으로 넘겼다(맨 아래 링크).
   서버 무수정·릴레이 43줄도 각주에 한 줄로 남겨 뒀다가 걷어냈다. 이 탭이 보여줄 것은 화면이다.
   값은 규격이라 각주 줄(.f)이 필요 없다. 숫자 없는 칸(.t 가지)은 '더미 부하' 가 꼬리줄로 내려가며
   쓸 곳이 없어졌지만 가지는 남겨 둔다 — 값 하나 바꾸려고 틀을 다시 짜지 않게.
   판이 놓이는 자리는 panel-client.html 이 들고 있다 — 여기는 값만 채운다.
   ※ 판 머리줄('규격 · 세 화면 공통')은 걷어냈다. 액자 머리줄이 같은 말을 이미 한다.

   ── 여섯을 셋으로 줄였다 ──
   남기는 기준은 하나다: 화면을 봐도 알 수 없는 값만 남긴다.
     · 시야 3×3     → 캡션 첫 문장이 '내 섹터와 이웃 여덟' 이라고 더 크게 말한다(중복)
     · 콘솔 화면    → 이 컷 하나의 규격이라 ② 의 이름줄 옆으로 내려보냈다
     · 더미 부하    → 숫자가 아니라 계열이 깨지던 칸. 꼬리줄의 '부하 더미를 붙이고' 뒤가 제 자리다
   셋이 빠지면서 판이 두 줄에서 한 줄로 줄고, 그 높이는 통째로 ③(덮임컷)이 가져간다 —
   이 탭에서 유일하게 결론을 말하는 컷('서버는 버텼고 화면이 덮였다')이 가장 작던 것을 되돌린다.

   ── 단위를 계통으로 맞췄다 ──
   맵만 단위가 없었다(120×120 / 20 칸 / 3×3 섹터). 셋 다 '칸' 으로 세는 값이므로 맵에 칸을 붙이고,
   섹터도 20 이 아니라 20×20 으로 적는다 — 맵 120×120 과 같은 문법이라 120÷20=6, 6×6=36 이
   눈으로 이어진다(값의 근거는 Run/bin/IOCP_ServerConfig.ini 의 Width/Height/SectorSize).
   '36개' 는 단위가 아니라 라벨로 붙인다 — 단위 자리에 '칸 · 36개' 로 두면 값이 20×20 으로
   길어진 만큼 칸 폭(약 109px)을 넘겨 '36개' 만 아랫줄로 접힌다(1440px 창에서 확인). */
(function(){
  var rows=[["맵","120×120","칸"],
            ["섹터 36개","20×20","칸"],
            ["서버 틱","40","ms"]];
  var d=document.getElementById("d-render");
  rows.forEach(function(r){
    var t=document.createElement("div"); t.className="cl-tile";
    t.innerHTML='<div class="l"></div><div class="v"></div>';
    t.querySelector(".l").textContent=r[0];
    var v=t.querySelector(".v");
    if(r[1]==null){
      var s=document.createElement("span"); s.className="t"; s.textContent=r[2]; v.appendChild(s);
    }else{
      var n=document.createElement("span"); n.className="n"; n.textContent=r[1]; v.appendChild(n);
      if(r[2]){ var u=document.createElement("span"); u.className="u"; u.textContent=r[2]; v.appendChild(u); }
    }
    d.appendChild(t);
  });
})();

/* ═══ 재생 — 판이 보이는 동안만 ═══
   창구 이름(__crenderPlay)은 그대로 뒀다 — 상위 탭 그리기(paint)가 이미 이 이름으로 부른다.
   멈춤은 탭 쪽에 새 호출을 심지 않고, 판의 hidden 이 바뀌는 것을 여기서 직접 본다. */
function kick(v){ var p=v.play(); if(p&&p["catch"]) p["catch"](function(){}); }
function play(){ if(RM) return; vids.forEach(kick); }
function stop(){ vids.forEach(function(v){ if(!v.paused) v.pause(); }); }

/* ═══ 진입 — 판이 제 자리에서 창처럼 열린다 ═══
   ENTER 는 맨 뒤 요소가 끝나는 시각이다(CSS 의 .cr-foot 지연 .46s + 길이 .48s).
   그 뒤에 .cr-in 을 떼는 것은 will-change 로 띄워 둔 레이어를 내리기 위해서다
   (영상 판 둘이 GPU 메모리를 계속 물지 않게).
   ※ 한때는 이유가 하나 더 있었다 — 판이 액자 밖에서 미끄러져 들어오던 시절에는 그동안
     액자가 판을 잘라 줘야 해서, 애니가 끝나면 그 overflow 를 되돌려 컷의 그림자를 살렸다.
     제자리에서 커지는 지금은 밖으로 나가는 것이 없어 자를 일 자체가 없다.
   CSS 를 고쳐 길이를 바꾸면 이 숫자도 같이 고칠 것. */
var ENTER=940+140, enterTimer=0;
function enter(){
  if(RM) return;
  pane.classList.remove("cr-in");
  void pane.offsetWidth;          /* 뗐다 붙이는 것을 브라우저가 인식하도록 강제 리플로우 */
  pane.classList.add("cr-in");
  clearTimeout(enterTimer);
  enterTimer=setTimeout(function(){ pane.classList.remove("cr-in"); }, ENTER);
}
/* 탭 전환 코드가 이 이름으로 부른다 — 영상 깨우기와 진입 애니가 한 창구를 쓴다.
   판의 hidden 을 보는 아래 MutationObserver 에는 안 얹는다: 그쪽은 tabs.js 가 hidden 을
   내리는 순간 따로 한 번 더 돌아서, 얹으면 같은 애니가 두 번 시작한다. */
/* ── 탭 진입은 '장전' 만 한다 ──
   판은 1-2 맨 아래 결과 판이라(2026-10-27 · 그 전엔 1-1 구조도 아래 · 12-18 2D MMO 의 따로 선 보기 · 12-29 부터 2D MMO 소개 아래) 탭에 들어온 순간 화면 밖이었다.
   그때 재생·진입 애니를 걸면 영상 둘이 안 보이는 데서 디코딩하며 위 병목 지도 전환 애니와 겹치고,
   진입 애니는 내려왔을 땐 이미 끝나 있다. 그래서 탭 진입은 '장전' 만 하고, 판이 화면에 걸리는 순간
   (threshold 0 — 첫 줄이 들어오자마자) 재생과 진입을 같이 건다.
   화면 밖으로 나가면 영상은 멈춘다. IntersectionObserver 가 없으면 예전처럼 바로 재생한다. */
var armed=false, io=null;
if(window.IntersectionObserver){
  io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting && !pane.hidden){ play(); if(armed){ armed=false; enter(); } }
      else stop();
    });
  },{threshold:0});
  io.observe(pane);
}
window.__crenderPlay=function(){
  if(!io){ play(); enter(); return; }
  armed=true;
  /* 이미 화면에 걸려 있으면 교차 변화가 없어 콜백이 안 온다 — 다시 붙여 지금 상태를 한 번 받는다 */
  io.unobserve(pane); io.observe(pane);
};
if(window.MutationObserver){
  new MutationObserver(function(){ if(pane.hidden) stop(); else if(!io) play(); })
    .observe(pane,{attributes:true,attributeFilter:["hidden"]});
}
/* 저절로 도는 영상은 멈출 방법이 있어야 한다 — 컨트롤 바는 화면을 어지럽히므로 화면 자체를 누르게 한다.
   (움직임을 줄이도록 설정한 방문자에게는 자동재생을 안 걸지만, 눌러서 보는 길은 남긴다) */
vids.forEach(function(v){ v.addEventListener("click",function(){ if(v.paused) kick(v); else v.pause(); }); });
/* 첫 로드에 이 탭이 열려 있는 경우(딥링크 #crender). tabs.js 는 이 조각보다 먼저라
   그때의 paint() 는 __crenderPlay 를 아직 못 찾는다 — wave.js 가 같은 이유로 스스로 한 번
   재생하는 것과 같은 자리다. */
if(!pane.hidden) window.__crenderPlay();

/* 내려가는 단추(12-29) — 이 판이 아직 화면 아래쪽에 있을 때만 켠다. 자리는 본문 가운데(왼쪽 목차를 뺀 폭)다 */
var intro=document.getElementById("p-intro"), dn=document.getElementById("mm-dn"), go=dn.querySelector("button");
function cue(){
  var on=!intro.hidden && pane.getBoundingClientRect().top>innerHeight*.72;
  dn.classList.toggle("on",on);
  if(on){ var r=intro.getBoundingClientRect(); go.style.left=(r.left+r.width/2)+"px"; }
}
go.addEventListener("click",function(){ pane.scrollIntoView({block:"start",behavior:RM?"auto":"smooth"}); });
addEventListener("scroll",cue,{passive:true});
new ResizeObserver(cue).observe(intro);   /* 창 크기와 판 여닫기를 함께 받는다 — 숨으면 폭이 0 이 된다 */
addEventListener("resize",cue);
cue();
})();
