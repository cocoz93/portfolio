/* 개발 중인 게임마다 재생 위치와 일시 정지 상태를 따로 보관한다.
   3D MMORPG 탭(#p-projecth)도 같은 영상 판이라 여기서 같이 맡는다(12-01) — 판이 숨으면 멈추는 것도 같다. */
document.querySelectorAll("#p-development .bb-theatre, #p-projecth .bb-theatre").forEach(function(theatre){
  const panel = theatre.closest(".panel");
  const template = document.getElementById("dev-playback-controls");
  const player = theatre.querySelector(".bb-player");
  const video = player.querySelector("video");
  player.append(template.content.cloneNode(true));
  const toggle = player.querySelector('[data-control="toggle"]');
  const mute = player.querySelector('[data-control="mute"]');
  const full = player.querySelector('[data-control="full"]');
  mute.hidden = video.hasAttribute("data-silent");
  const seek = player.querySelector(".bb-slider");
  const time = player.querySelector(".bb-time");
  const chapters = Array.from(theatre.querySelectorAll("nav [data-sec]"));
  const historyNote = theatre.querySelector(".derby-note");
  const icons = Object.fromEntries(Array.from(player.querySelectorAll("[data-icon]"), icon => [icon.dataset.icon, icon]));
  seek.max = theatre.dataset.duration;
  let wantsPlayback = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pendingSeek = null;

  function format(seconds){
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
  }

  function updateControls(){
    const paused = video.paused || video.ended;
    icons.play.toggleAttribute("hidden", !paused);
    icons.pause.toggleAttribute("hidden", paused);
    icons.sound.toggleAttribute("hidden", video.muted);
    icons.mute.toggleAttribute("hidden", !video.muted);
    toggle.ariaLabel = paused ? (video.ended ? "다시 재생" : "재생") : "일시 정지";
    mute.ariaLabel = video.muted ? "소리 켜기" : "소리 끄기";
    full.ariaLabel = document.fullscreenElement === player ? "전체 화면 닫기" : "전체 화면";
    for (const button of [toggle, mute, full]) button.title = button.ariaLabel;

    const duration = Number.isFinite(video.duration) ? video.duration : Number(seek.max);
    const position = pendingSeek ?? video.currentTime;
    seek.max = duration;
    seek.value = position;
    seek.setAttribute("aria-valuetext", format(position));
    time.textContent = format(position) + " / " + format(Math.round(duration));
    let current = chapters[0];
    for (const chapter of chapters) {
      if (Number(chapter.dataset.sec) <= position + (video.id==="fps-film" ? .001 : .035)) current = chapter;
    }
    for (const chapter of chapters) {
      chapter.setAttribute("aria-current", String(chapter === current));
      if (historyNote) chapter.toggleAttribute("data-past", Number(chapter.dataset.sec) < Number(current.dataset.sec));
    }
    if (historyNote) {
      const next = chapters[chapters.indexOf(current) + 1];
      const start = Number(current.dataset.sec);
      const end = next ? Number(next.dataset.sec) : duration;
      const progress = end > start ? Math.max(0, Math.min(1, (position - start) / (end - start))) : 0;
      current.style.setProperty("--chapter-progress", progress.toFixed(3));
      if (historyNote.textContent !== current.dataset.note) historyNote.textContent = current.dataset.note;
    }
  }

  function syncPlayback(){
    if (panel.hidden || theatre.hidden || player.hidden || document.hidden || !wantsPlayback) {
      video.pause();
    } else {
      video.play().catch(updateControls);
    }
  }

  function seekTo(seconds){
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      video.currentTime = seconds;
    } else {
      pendingSeek = seconds;
      video.preload = "metadata";
    }
    updateControls();
  }

  function togglePlayback(){
    wantsPlayback = video.paused || video.ended;
    if (video.ended) seekTo(0);
    syncPlayback();
  }

  toggle.addEventListener("click", togglePlayback);
  video.addEventListener("click", togglePlayback);
  mute.addEventListener("click", () => { video.muted = !video.muted; });
  seek.addEventListener("input", () => seekTo(Number(seek.value)));
  full.hidden = !player.requestFullscreen && !video.webkitEnterFullscreen;
  full.addEventListener("click", () => {
    if (document.fullscreenElement === player) document.exitFullscreen().catch(updateControls);
    else if (player.requestFullscreen) player.requestFullscreen().catch(updateControls);
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  });
  for (const chapter of chapters) {
    chapter.addEventListener("click", () => {
      seekTo(Number(chapter.dataset.sec));
      wantsPlayback = true;
      syncPlayback();
    });
  }
  video.addEventListener("loadedmetadata", () => {
    if (pendingSeek !== null) {
      video.currentTime = pendingSeek;
      pendingSeek = null;
    }
    updateControls();
  });
  for (const event of ["timeupdate", "play", "pause", "volumechange", "seeked"]) {
    video.addEventListener(event, updateControls);
  }
  video.addEventListener("ended", () => { wantsPlayback = false; updateControls(); });
  document.addEventListener("fullscreenchange", updateControls);
  document.addEventListener("visibilitychange", syncPlayback);
  const observer = new MutationObserver(syncPlayback);
  for (const element of [panel, theatre, player]) observer.observe(element, {attributes:true, attributeFilter:["hidden"]});
  video.controls = false;
  player.querySelector(".bb-controls").hidden = false;
  updateControls();
  syncPlayback();
});

/* 그림체와 분위기 선택은 공용 플레이어의 구간 이동을 그대로 쓴다. */
document.querySelectorAll("#dev-fps,#dev-belt").forEach(box=>{
  const video=box.querySelector(".bb-player video"), row=box.querySelector(".bw-sc"), cells=Array.from(row.children);
  const at=cells.map(c=>Number(c.dataset.sec)).concat(Number(box.dataset.duration));
  box.querySelector(".bb-slider").before(row);
  let raf=0;
  function paint(){
    const t=video.currentTime;
    cells.forEach((c,i)=>{
      const p=Math.max(0,Math.min(1,(t-at[i])/(at[i+1]-at[i]))).toFixed(4);
      if (c.style.getPropertyValue("--p")!==p) c.style.setProperty("--p",p);
      if (video.id==="fps-film"){
        const selected=String(t+.001>=at[i] && (i===cells.length-1 || t+.001<at[i+1]));
        if(c.getAttribute("aria-current")!==selected)c.setAttribute("aria-current",selected);
      }
    });
  }
  function loop(){paint();raf=video.paused?0:requestAnimationFrame(loop)}
  video.addEventListener("play",()=>{if(!raf)raf=requestAnimationFrame(loop)});
  for(const e of ["seeked","pause","ended"])video.addEventListener(e,paint);
  paint();
});

/* 합본과 네 편 비교를 전환한다. 보이지 않는 영상은 멈춘다. */
(function(){
  const box=document.getElementById("dev-fps"), player=box.querySelector(".bb-player");
  const grid=document.getElementById("fps-grid"), change=document.getElementById("fps-layout");
  function syncGrid(){grid.hidden=box.hidden||!player.hidden}
  change.addEventListener("click",()=>{
    player.hidden=!player.hidden;
    change.setAttribute("aria-pressed",String(player.hidden));
    change.querySelector("span").textContent=player.hidden?"이어 보기":"네 편 비교";
    change.querySelector("path").setAttribute("d",player.hidden?"M2 3h16v14H2zM8 7l5 3-5 3Z":"M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z");
    syncGrid();
  });
  new MutationObserver(syncGrid).observe(box,{attributes:true,attributeFilter:["hidden"]});
  syncGrid();
})();

/* 한 화면에 여럿(R&D · 인디게임): 판이 열려 있고 화면에 들어온 칸만 튼다. 누르면 페이지 안에서 네모 창으로 크게.
   R&D 는 칸의 영상을 이어서 보여 주고 어디를 눌러도 닫힌다. 인디게임은 소개 영상 전체(data-full)를 처음부터 보여 주고,
   재생 막대가 있어 영상 위는 두고 창 밖 · ✕ · Esc 로 닫는다. */
document.querySelectorAll("#p-development .fq").forEach(function(sec){
  const panel=sec.closest(".panel"), still=matchMedia("(prefers-reduced-motion: reduce)").matches, seen=new Set();
  const tiles=Array.from(sec.querySelectorAll(".fq-t")), vid=t=>t.querySelector("video"), big=sec.querySelector(".fq-big"), bv=big.querySelector("video");
  function sync(){
    const open=!panel.hidden&&!sec.hidden&&!document.hidden;
    tiles.forEach(t=>{ const v=vid(t); if(open&&!big.open&&seen.has(t)&&!still) v.play().catch(()=>{}); else v.pause(); });
    if(open&&big.open) bv.play().catch(()=>{}); else bv.pause();
  }
  function address(key){ history.replaceState(null,"",location.pathname+location.search+"#"+key); }
  function show(t){
    const v=vid(t), full=t.dataset.full;
    bv.poster=t.dataset.poster||v.poster; bv.src=full||v.getAttribute("src"); bv.currentTime=full ? 0 : v.currentTime;
    if(!big.open) big.showModal();
    if(full) address(t.dataset.key);
    sync();
  }
  const io=new IntersectionObserver(es=>{ es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)); sync(); },{threshold:.35});
  tiles.forEach(t=>{ io.observe(t); t.addEventListener("click",()=>show(t)); });
  big.addEventListener("click",e=>{ if(!bv.controls||e.target!==bv) big.close(); });
  big.addEventListener("close",()=>{ if(sec.id==="dev-indie"&&!sec.hidden&&!panel.hidden) address("indie"); sync(); });
  document.addEventListener("visibilitychange",sync);
  const mo=new MutationObserver(()=>{ if((panel.hidden||sec.hidden)&&big.open) big.close(); sync(); }); [panel,sec].forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["hidden"]}));
  if(sec.id==="dev-indie"){
    const open=key=>{ const t=tiles.find(t=>t.dataset.key===key); if(t) show(t); };
    const read=()=>open(location.hash.slice(1));
    addEventListener("hashchange",()=>setTimeout(read)); read();   /* 탭 전환(tabs.js)이 먼저 화면을 연 다음 창을 띄운다 */
  }
});

/* 소개: 큰 화면 하나에 열 편을 차례로 튼다. 한 편이 끝나면 다음으로, 그림을 누르면 그 편으로.
   영상 둘을 번갈아 쓴다 — 다음 편의 첫 장면이 준비된 뒤에 바꿔야 검은 화면이 끼지 않는다 */
(function(){
  const sec=document.getElementById("dev-overview"), panel=sec.closest(".panel"), big=sec.querySelector(".ov-v");
  const films=Array.from(big.querySelectorAll("video")), name=big.querySelector("b"), line=big.querySelector(".ov-t span");
  const picks=Array.from(sec.querySelectorAll(".ov-n button")), still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let at=-1, front=0, wait=null, seen=false;
  const live=()=>seen&&!panel.hidden&&!sec.hidden&&!document.hidden;
  function sync(){ films.forEach((v,i)=>{ if(i===front&&live()&&!still) v.play().catch(()=>{}); else v.pause(); }); }
  function show(i){
    if(i===at) return;
    const b=picks[i], group=b.closest("section"), next=films[at<0 ? 0 : 1-front], turn=()=>{
      if(wait!==turn) return; wait=null;
      front=films.indexOf(next); films.forEach(v=>v.classList.toggle("on",v===next)); sync();
    };
    picks.forEach(x=>x.setAttribute("aria-pressed",x===b)); at=i;
    name.textContent=b.querySelector("b").textContent; line.textContent=b.dataset.d;
    big.classList.toggle("ov-r",group.classList.contains("ov-r"));
    wait=turn; next.src=b.dataset.src;
    if(next.poster) turn(); else { next.preload="auto"; next.addEventListener("loadeddata",turn,{once:true}); }
  }
  films.forEach(v=>{
    v.addEventListener("loadeddata",()=>v.removeAttribute("poster"));
    v.addEventListener("ended",()=>{ if(v===films[front]&&!wait) show((at+1)%picks.length); });
  });
  picks.forEach((b,i)=>b.addEventListener("click",()=>show(i)));
  new IntersectionObserver(es=>{ seen=es[es.length-1].isIntersecting; sync(); },{threshold:.2}).observe(big);
  document.addEventListener("visibilitychange",sync);
  const mo=new MutationObserver(sync); [panel,sec].forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["hidden"]}));
  show(0);
})();
