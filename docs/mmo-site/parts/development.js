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
      if (Number(chapter.dataset.sec) <= position + .035) current = chapter;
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
    if (panel.hidden || theatre.hidden || document.hidden || !wantsPlayback) {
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
  for (const element of [panel, theatre]) observer.observe(element, {attributes:true, attributeFilter:["hidden"]});
  video.controls = false;
  player.querySelector(".bb-controls").hidden = false;
  updateControls();
  syncPlayback();
});

/* FPS 한 화면: 판이 열려 있고 화면에 들어온 칸만 튼다. 누르면 페이지 안에서 크게(Esc·아무 데나 눌러 닫기) */
(function(){
  const sec=document.getElementById("dev-fps"), panel=sec.closest(".panel"), still=matchMedia("(prefers-reduced-motion: reduce)").matches, seen=new Set();
  const tiles=Array.from(sec.querySelectorAll(".fq-t")), vid=t=>t.querySelector("video"), big=sec.querySelector(".fq-big"), bv=big.querySelector("video");
  function sync(){
    const open=!panel.hidden&&!sec.hidden&&!document.hidden;
    tiles.forEach(t=>{ const v=vid(t); if(open&&!big.open&&seen.has(t)&&!still) v.play().catch(()=>{}); else v.pause(); });
    if(open&&big.open) bv.play().catch(()=>{}); else bv.pause();
  }
  const io=new IntersectionObserver(es=>{ es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)); sync(); },{threshold:.35});
  tiles.forEach(t=>{ io.observe(t); t.addEventListener("click",()=>{ const v=vid(t), at=v.currentTime; bv.poster=v.poster; bv.src=v.getAttribute("src"); bv.currentTime=at; big.showModal(); sync(); }); });
  big.addEventListener("click",()=>big.close()); big.addEventListener("close",sync); document.addEventListener("visibilitychange",sync);
  const mo=new MutationObserver(()=>{ if((panel.hidden||sec.hidden)&&big.open) big.close(); sync(); }); [panel,sec].forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["hidden"]}));
})();
