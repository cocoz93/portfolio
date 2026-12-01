/* MMORPG 소개의 사진 묶음. 실제 자료와 설명은 panel-intro.html의 template에 둔다. */
(function () {
  "use strict";
  const album = document.querySelector("[data-photo-album]");
  if (!album) return;
  const element = selector => album.querySelector(selector);
  const groups = Array.from(element("template").content.querySelectorAll("section"));
  const tabs = Array.from(album.querySelectorAll("[data-album-tab]"));
  const categories = element(".album-categories");
  const thumbnails = element(".album-thumbs");
  const stage = element(".album-stage");
  const photo = stage.querySelector("img");
  const player = stage.querySelector("video");
  const playButton = element(".album-play");
  const compare = element(".album-compare");
  const paired = element(".album-pair");
  const theme = element(".album-name");
  const sectionTitle = element(".album-heading");
  const sectionIntro = element(".album-intro");
  let visibleGroups, group, slides, index;

  function stopClip() {
    player.pause();
    player.removeAttribute("src");
    if (!player.hidden) player.load();
    player.hidden = true;
    photo.hidden = false;
    playButton.hidden = !slides?.[index]?.dataset.clip;
    // 버튼 글자는 칸마다 — 연습장 시안은 「스킬 동작」, 실제 플레이 녹화는 data-clip-label 로 「플레이 영상」
    playButton.textContent = slides?.[index]?.dataset.clipLabel || "▶ 스킬 동작 재생";
  }
  function closePair() {
    paired.hidden = true;
    element(".album-layout").hidden = false;
    compare.setAttribute("aria-pressed", "false");
    compare.textContent = "두 장 비교";
  }
  function showSlide(position) {
    index = position;
    stopClip();
    closePair();
    const slide = slides[index];
    const data = slide.dataset;
    const title = slide.querySelector("h3").textContent;
    photo.src = data.src;
    photo.alt = data.alt;
    const original = element(".album-original");
    original.href = data.src;
    original.setAttribute("aria-label", title + " 사진 크게 보기 (새 창)");
    element(".album-title").textContent = title;
    element(".album-place").textContent = data.meta;
    element(".album-caption").textContent = slide.querySelector("p").textContent;
    element(".album-note").textContent = slide.querySelector("small")?.textContent || "";
    element(".album-count").textContent = (index + 1) + " / " + slides.length;
    theme.textContent = group.dataset.title;
    compare.hidden = !group.hasAttribute("data-compare") || index > 1;
    Array.from(thumbnails.children).forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
    });
    const thumb = thumbnails.children[index];
    if (thumbnails.scrollWidth > thumbnails.clientWidth) {
      thumbnails.scrollLeft = thumb.offsetLeft - (thumbnails.clientWidth - thumb.offsetWidth) / 2;
    }
  }
  function chooseGroup(nextGroup, position = 0) {
    group = nextGroup;
    slides = Array.from(group.querySelectorAll("figure"));
    Array.from(categories.children).forEach((button, i) => {
      button.setAttribute("aria-pressed", String(visibleGroups[i] === group));
    });
    thumbnails.replaceChildren();
    slides.forEach((slide, i) => {
      const button = document.createElement("button");
      button.type = "button";
      const img = document.createElement("img");
      img.src = slide.dataset.thumb;
      img.alt = "";
      img.width = 160;
      img.height = 90;
      const label = document.createElement("span");
      label.textContent = slide.querySelector("h3").textContent;
      button.append(img, label);
      button.addEventListener("click", () => showSlide(i));
      thumbnails.appendChild(button);
    });
    showSlide(position);
  }
  function chooseTab(tab) {
    element(".album-project").hidden = tab.dataset.albumTab !== "world";
    visibleGroups = groups.filter(set => set.dataset.tab === tab.dataset.albumTab);
    tabs.forEach(button => {
      button.classList.toggle("act", button === tab);
      button.setAttribute("aria-pressed", String(button === tab));
    });
    sectionTitle.textContent = tab.dataset.heading;
    sectionIntro.textContent = tab.dataset.summary;
    categories.replaceChildren();
    categories.classList.toggle("album-icon-menu", tab.dataset.albumTab === "systems");
    visibleGroups.forEach(set => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = set.dataset.title;
      const icon = set.querySelector(":scope > svg");
      if (icon) button.prepend(icon.cloneNode(true));
      button.addEventListener("click", () => chooseGroup(set));
      categories.appendChild(button);
    });
    chooseGroup(visibleGroups[0]);
  }
  function step(direction) {
    const next = index + direction;
    if (next >= 0 && next < slides.length) return showSlide(next);
    const nextGroup = visibleGroups[(visibleGroups.indexOf(group) + direction + visibleGroups.length) % visibleGroups.length];
    chooseGroup(nextGroup, direction > 0 ? 0 : nextGroup.querySelectorAll("figure").length - 1);
  }
  tabs.forEach(tab => tab.addEventListener("click", () => chooseTab(tab)));
  element(".album-prev").addEventListener("click", () => step(-1));
  element(".album-next").addEventListener("click", () => step(1));
  album.addEventListener("keydown", event => {
    if (event.target === player || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const inThumbs = thumbnails.contains(event.target);
    const inGroups = categories.contains(event.target);
    step(event.key === "ArrowRight" ? 1 : -1);
    if (inThumbs) thumbnails.children[index].focus({preventScroll:true});
    if (inGroups) categories.children[visibleGroups.indexOf(group)].focus({preventScroll:true});
  });
  let start = null;
  stage.addEventListener("pointerdown", event => {
    if (!player.hidden || event.target.closest("button") || !event.isPrimary || event.button !== 0) return;
    start = {x:event.clientX, y:event.clientY};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointercancel", () => { start = null; });
  stage.addEventListener("pointerup", event => {
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  });
  playButton.addEventListener("click", () => {
    const src = slides[index].dataset.clip;
    if (!src) return;
    player.src = src;
    player.setAttribute("aria-label", element(".album-title").textContent + (slides[index].dataset.clipLabel ? " 플레이 영상" : " 연습장 시안"));
    player.hidden = false;
    photo.hidden = true;
    playButton.hidden = true;
    player.play().catch(() => {});
  });
  player.addEventListener("ended", () => { stopClip(); playButton.focus({preventScroll:true}); });
  new MutationObserver(() => {
    if (album.closest(".panel").hidden && !player.hidden) stopClip();
  }).observe(album.closest(".panel"), {attributes:true, attributeFilter:["hidden"]});
  compare.addEventListener("click", () => {
    if (!paired.hidden) return closePair();
    stopClip();
    paired.replaceChildren();
    slides.slice(0, 2).forEach(slide => {
      const figure = document.createElement("figure");
      const anchor = document.createElement("a");
      anchor.href = slide.dataset.src;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      const img = document.createElement("img");
      img.src = slide.dataset.src;
      img.alt = slide.dataset.alt;
      anchor.appendChild(img);
      const text = document.createElement("figcaption");
      text.textContent = slide.querySelector("h3").textContent;
      figure.append(anchor, text);
      paired.appendChild(figure);
    });
    element(".album-layout").hidden = true;
    paired.hidden = false;
    compare.setAttribute("aria-pressed", "true");
    compare.textContent = "한 장씩 보기";
  });
  const view = new URLSearchParams(location.search).get("view");
  chooseTab((view === "content" && tabs.find(tab => tab.dataset.albumTab === "systems")) || tabs[0]);
})();
