import backgroundPiano from "./background-piano.mp3";
import { bindPhotoZoom, drawConnections } from "../reader-controls.js";

const files = import.meta.glob("./photos/*.jpg", { eager: true, import: "default" });
const photo = name => files[`./photos/${name}.jpg`];
const chapters = [
  {
    id: "birthday", title: "生日合影", cover: "balloons",
    body: ["蓝白气球把合影的地方围得满满当当。有人弯下腰，有人抬起一只脚。几张照片挨在一起看，热闹全在这些小动作里。"],
    photos: [
      ["together", "蓝白气球前的三人合影"],
      ["balloons", "气球前张开手臂的两个人"],
      ["friends", "一排孩子在生日布景前合影"],
    ],
  },
  {
    id: "cakes", title: "蛋糕前", cover: "wish",
    body: ["愿望藏在合拢的掌心里，笑脸映在烛光里。翻到这一页，生日还是甜的。"],
    photos: [
      ["wish", "戴着金色纸皇冠的孩子在蛋糕前许愿"],
      ["cakes", "暖色灯光下的蛋糕和桌边合影"],
    ],
  },
  {
    id: "stage", title: "台前的模样", cover: "piano",
    body: ["红色的舞台上，她坐在三角钢琴前，双手落在琴键上，神情专注。"],
    photos: [
      ["piano", "红色舞台上，孩子坐在三角钢琴前弹琴"],
      ["poster", "站在演出海报旁的女孩摊开手掌"],
    ],
  },
  {
    id: "mountains", title: "到山里去", cover: "meadow",
    body: ["远山一层层淡下去，草色一直铺到山脚。躺在草地里，抬眼就是一大片天。"],
    photos: [
      ["picnic", "山林前铺着野餐垫，戴帽子的人朝镜头比耶"],
      ["meadow", "草地里的人枕着双手，远处山峦连绵"],
    ],
  },
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const pad = value => String(value).padStart(2, "0");
const photos = Object.fromEntries(chapters.flatMap(chapter => chapter.photos.map(([id, alt]) => [
  id, { data: photo(id), alt },
])));
const board = $("#board-view");
const reader = $("#reader-view");
const coverId = "together";
const cardImage = photo("timetag-cover");
const visited = new Set();
let current = 0;

$("#hero-image").src = photo(coverId);
$$(".cover-image").forEach(img => { img.src = cardImage; });
$("#download-cover").href = cardImage;
$("#stats").innerHTML = [[chapters.length, "相册章节"], [Object.keys(photos).length, "家庭照片"], [1, "收藏卡"]]
  .map(([value, label]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join("");

function renderBoard() {
  $("#cards").innerHTML = chapters.map((chapter, index) => {
    return `<button class="node-card${visited.has(chapter.id) ? " is-read" : ""}" data-node="${chapter.id}" aria-label="第 ${index + 1} 章，${chapter.title}">
      <span class="node-index">${pad(index + 1)}</span>
      <div class="card-top"><span>家庭相册</span></div>
      <div class="card-visual"><img src="${photo(chapter.cover)}" alt="" loading="lazy"></div>
      <div class="card-copy"><h3>${chapter.title}</h3>
        <div class="card-bottom"><span>打开这一章</span><b aria-hidden="true">↗</b></div>
      </div>
    </button>`;
  }).join("");
  $("#read-count").textContent = `${visited.size} / ${chapters.length} 已读`;
  $("#start-reading").innerHTML = `${visited.size ? "接着读" : "翻开相册"} <span aria-hidden="true">↗</span>`;
  requestAnimationFrame(drawConnections);
}

function photoFigure(id, className) {
  const { data, alt } = photos[id];
  return `<figure class="${className}">
    <button type="button" class="story-image-button" data-zoom="${id}" aria-label="放大照片：${alt}">
      <img src="${data}" alt="${alt}">
    </button>
  </figure>`;
}

function render() {
  const id = location.hash.slice(1);
  const index = chapters.findIndex(chapter => chapter.id === id);
  const wasReading = !reader.hidden;
  const chapter = chapters[index];
  reader.hidden = !chapter;
  board.hidden = !!chapter;
  $("#bgm-widget").classList.toggle("is-reading", !!chapter);
  if (!chapter) {
    renderBoard();
    if (id === "chapters") {
      const card = $$(".node-card")[current];
      card.scrollIntoView({ block: "center", behavior: "instant" });
      if (wasReading) card.focus({ preventScroll: true });
    } else if (id === "cover" || wasReading) {
      window.scrollTo(0, 0);
    }
    return;
  }

  current = index;
  visited.add(id);
  const cover = chapter.photos[0][0];
  const next = chapters[index + 1];
  const prev = chapters[index - 1];
  const paragraphs = chapter.body.map(text => `<p>${text}</p>`).join("");
  $("#reader-content").innerHTML = `<article id="chapter-content" class="story-layout" aria-label="${chapter.title}" tabindex="-1">
    ${photoFigure(cover, "story-figure")}
    <div class="story-copy">
      <div class="body-copy">${paragraphs}</div>
      ${chapter.photos.slice(1).map(([image]) => photoFigure(image, "chapter-photo")).join("")}
    </div>
  </article>`;
  $("#node-count").textContent = `${pad(index + 1)} / ${chapters.length}`;
  $("#prev-node").disabled = !prev;
  $("#prev-label").textContent = prev?.title ?? "上一章";
  $("#next-hint").textContent = next ? "下一章" : "已读完";
  $("#next-label").textContent = next?.title ?? "回到目录";
  $("#prev-node").setAttribute("aria-label", prev ? `上一章，${prev.title}` : "已是第一章");
  $("#next-node").setAttribute("aria-label", next ? `下一章，${next.title}` : "完成阅读，回到目录");
  $("#dock-dots").innerHTML = chapters.map(({ id: chapterId }) =>
    `<span class="dock-dot${visited.has(chapterId) ? " read" : ""}${chapterId === id ? " active" : ""}"></span>`,
  ).join("");
  window.scrollTo(0, 0);
  $("#chapter-content").focus({ preventScroll: true });
}

function turnPage(step) {
  const target = chapters[current + step];
  if (target || step > 0) location.hash = target?.id ?? "chapters";
}

$("#cards").addEventListener("click", event => {
  const card = event.target.closest("[data-node]");
  if (card) location.hash = card.dataset.node;
});
$("#start-reading").addEventListener("click", () => { location.hash = chapters[current].id; });
$("#back-board").addEventListener("click", () => { location.hash = "chapters"; });
$('[data-action="home"]').addEventListener("click", () => {
  location.hash = "cover";
  if (reader.hidden) window.scrollTo(0, 0);
});
$("#prev-node").addEventListener("click", () => turnPage(-1));
$("#next-node").addEventListener("click", () => turnPage(1));
$('[data-action="share-demo"]').addEventListener("click", () => $("#share-simulator").showModal());
$("#share-sim-close").addEventListener("click", () => $("#share-simulator").close());
$("#zoom-dialog .close-dialog").addEventListener("click", () => $("#zoom-dialog").close());
$$("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

window.addEventListener("keydown", event => {
  if (reader.hidden || $("dialog[open]") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape") location.hash = "chapters";
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    turnPage(event.key === "ArrowRight" ? 1 : -1);
  }
});
window.addEventListener("hashchange", render);
window.addEventListener("resize", () => requestAnimationFrame(drawConnections));
$("#cards").addEventListener("load", drawConnections, true);
document.fonts.ready.then(drawConnections);

const audio = $("#background-music");
const musicButton = $("#play-pause");
const musicStatus = $("#music-status");
audio.src = backgroundPiano;
audio.volume = 0.25;

function syncMusicButton() {
  const playing = !audio.paused && !audio.error;
  const label = playing ? "暂停背景音乐" : "播放背景音乐";
  $("#bgm-widget").classList.toggle("is-playing", playing);
  $("#play-icon").textContent = playing ? "Ⅱ" : "▶";
  musicButton.setAttribute("aria-label", label);
  musicButton.title = label;
}

async function startMusic() {
  musicStatus.textContent = "";
  try {
    if (audio.error) audio.load();
    await audio.play();
  } catch (error) {
    if (error.name !== "AbortError") musicStatus.textContent = "播放失败，请重试。";
  }
}

audio.addEventListener("play", syncMusicButton);
audio.addEventListener("pause", syncMusicButton);
audio.addEventListener("error", () => {
  musicStatus.textContent = "播放失败，请重试。";
  syncMusicButton();
});
musicButton.addEventListener("click", () => {
  if (audio.paused || audio.error) startMusic();
  else audio.pause();
});
document.addEventListener("click", event => {
  if (!musicButton.contains(event.target)) startMusic();
}, { once: true });

bindPhotoZoom(photos);
render();
