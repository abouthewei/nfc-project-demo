import { drawConnections, bindPhotoZoom } from "./reader-controls.js";
export function mountStoryReader(DATA, { imageLabel = "WOWNOW", startLabel = "探索 WowNow", chapterLinks = false } = {}) {
  const { book, assets } = DATA;
  const recordImage = "media/record.png";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const nodes = Object.fromEntries(book.nodes.map((n) => [n.id, n]));
  const STORE = "echo-read-" + DATA.id + "-v2";
  const saved = {};
  let state = {
    current: nodes[saved.current] ? saved.current : book.nodes[0].id,
    view: "board",
    visited: new Set(
      Array.isArray(saved.visited) ? saved.visited.filter((x) => nodes[x]) : [],
    ),
  };
  const order = () => book.order;
  let boardScroll = 0,
    raf = 0,
    lyricIndex = -1,
    ctx = null,
    source = null,
    analyser = null,
    samples = null,
    drawFrame = 0,
    lastFrame = 0,
    toastTimer = 0,
    seekDragging = false;
  const audio = $("#tribute-video"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  let audioSaved =
    saved.media === DATA.musicId ? Number(saved.audioTime) || 0 : 0;
  const asset = (key) => assets[key]?.data || "";
  function save() {}
  function formatTime(t) {
    if (!Number.isFinite(t)) return "0:00";
    const n = Math.floor(Math.max(0, t));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  }
  function notify(s) {
    const t = $("#toast");
    t.textContent = s;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2800);
  }
  function modal(el) {
    if (!el.open) el.showModal();
  }
  function closeModal(el) {
    el.close();
  }
  function ext(label, url, cls = "") {
    return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  }
  const courtSVG =
    '<svg class="court-symbol" viewBox="0 0 220 150" aria-hidden="true"><rect x="15" y="5" width="190" height="140" rx="2" fill="none" stroke="currentColor"/><path d="M15 75H205M65 5V42Q110 113 155 42V5M65 145V108Q110 37 155 108V145M85 5V30H135V5M85 145V120H135V145" fill="none" stroke="currentColor"/><circle cx="110" cy="75" r="24" fill="none" stroke="currentColor"/><circle cx="110" cy="18" r="4" fill="none" stroke="currentColor"/><circle cx="110" cy="132" r="4" fill="none" stroke="currentColor"/></svg>';
  audio.loop = true;
  let backgroundMusic = false,
    resumeBgm = false,
    musicError = false,
    defaultMusicPending = false;
  const neutralSVG =
    '<svg class="court-symbol" viewBox="0 0 220 150" aria-hidden="true"><rect x="15" y="5" width="190" height="140" rx="2" fill="none" stroke="currentColor"/><path d="M35 110Q65 5 110 75T185 40" fill="none" stroke="currentColor" stroke-dasharray="4 5"/><circle cx="35" cy="110" r="5" fill="currentColor"/><circle cx="185" cy="40" r="5" fill="currentColor"/></svg>';
  function card(n, i) {
    const read = state.visited.has(n.id) ? " is-read" : "";
    const image =
        n.kind === "text"
          ? n.visualImage || asset(n.image) || DATA.coverMaster || DATA.cover
          : n.visualImage || asset(n.image) || "",
      tag = {
        text: "THE BEGINNING",
        image: imageLabel,
        video: "IN MOTION",
        audio: "A VOICE TO KEEP",
      }[n.kind];
    if (["audio", "video"].includes(n.kind))
      return `<button class="node-card media-node-card media-node-${n.kind}${read}" data-node="${esc(n.id)}" aria-label="节点 ${i + 1}，${esc(n.title)}">${(n.kind === "audio" ? n.audioArtwork : n.mediaPoster) ? `<img class="media-card-background" src="${esc(n.kind === "audio" ? n.audioArtwork : n.mediaPoster)}" alt="" loading="lazy">` : ""}<span class="node-index">${String(i + 1).padStart(2, "0")}</span><div class="media-card-copy"><div class="media-card-kicker">${n.kind === "audio" ? "YOUR SOUND / AUDIO ARCHIVE" : "YOUR FILM / VIDEO ARCHIVE"}</div><h3>${esc(n.title)}</h3><div class="media-card-subtitle">${n.kind === "audio" ? "A VOICE TO KEEP" : "STORIES IN MOTION"}</div>${n.mediaCaption ? `<p>${esc(n.mediaCaption)}</p>` : ""}<div class="media-card-action"><span class="media-play-icon" aria-hidden="true">▶</span><span>${n.kind === "audio" ? "进入音乐节点" : "进入视频节点"}</span><small>${formatTime(n.mediaDuration)}</small></div></div><div class="media-card-art">${n.kind === "audio" ? `<div class="media-record-wrap"><img class="media-record-image" src="${recordImage}" alt="">${n.audioArtwork ? `<img class="media-record-label" src="${esc(n.audioArtwork)}" alt="歌曲封面">` : ""}</div>` : n.mediaPoster ? `<img class="media-video-poster" src="${esc(n.mediaPoster)}" alt="视频首帧">` : `<div class="media-video-placeholder" aria-hidden="true">${neutralSVG}</div>`}</div></button>`;

    return `<button class="node-card node-${esc(n.visualClass || n.id)}${read}" data-node="${esc(n.id)}" aria-label="节点 ${i + 1}，${esc(n.title)}"><span class="node-index">${String(i + 1).padStart(2, "0")}</span><div class="card-top"><span>${esc(tag || imageLabel)}</span><span>${esc(n.year)}</span></div><div class="card-visual"><img src="${esc(image)}" alt="" loading="lazy"><span class="archive-badge">${esc(n.visualLabel || "故事封面")}</span><span class="visual-label">${esc(n.statLabel)}</span></div><div class="card-copy"><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p><div class="card-bottom"><span>${n.kind === "video" ? "▶ 观看片段" : n.kind === "audio" ? "♫ 听听声音" : esc(n.date) || "打开这一站"}</span><b>↗</b></div></div></button>`;
  }
  function renderBoard() {
    $("#cards").innerHTML = order()
      .map((id, i) => card(nodes[id], i))
      .join("");
    $("#read-count").textContent =
      `${state.visited.size} / ${book.nodes.length} 已读`;
    const start = $("#start-reading");
    start.innerHTML = state.visited.has(state.current)
      ? "接着上次，继续读 <span>↗</span>"
      : `${esc(startLabel)} <span>↗</span>`;
    requestAnimationFrame(drawConnections);
  }
  function stopReplays() {}
  function story(n) {
    const media = (n.assetIds || []).map((id) => ({ id, ...assets[id] }));
    const extras = media
      .filter((a) => a.id !== n.image || a.id === "gift")
      .map((a) =>
        a.id === "tag-video"
          ? `<section class="chapter-video-section"><h3>${esc(a.title || "")}</h3>${{ "tag-video": "\u003cdiv class='chapter-video-copy'>\u003ch4>TimeTag，是 WowNow 的核心产品\u003c/h4>\u003cp>每一枚 TimeTag 都是独一无二的个人艺术品。它以锌合金制作，可呈现 2.5D 浮雕与 UV 彩色打印效果，背面可磁吸，并内置支援资料写入与读取的 NFC 晶片。\u003c/p>\u003cp>封面可按你的想法定制，并可写入照片、影片、音乐、网页连结或宠物身份牌内容。用手机轻触铭章背面，即可读取与它连结的数字内容。\u003c/p>\u003cp>TimeTag 的 NFC 部分内容可按需设定保密权限：可限制他人查看，或者仅自己可见；内容可长期保存，并支援编辑或替换。\u003c/p>\u003c/div>" }[a.id] || ""}<video controls playsinline preload="metadata" poster="${esc(a.poster)}" src="${esc(a.data)}" aria-label="${esc(a.title || n.title)}"></video>${a.caption ? `<p>${esc(a.caption)}</p>` : ""}<small class="media-error" role="status"></small></section>`
          : a.kind === "image"
            ? `<figure class="chapter-photo chapter-${esc(a.id)}">${a.id === "forge" ? '\u003ca class="timeforge-models" href="media/timeforge-models-cropped.png" target="_blank" rel="noopener" aria-label="放大查看 TimeForge 三款设备">\u003cimg src="media/timeforge-models-cropped.png" alt="TimeForge 三款设备：WowNow 0.5B、Max、One" loading="lazy">\u003c/a>' : `<div class="chapter-image-wrap"><button class="story-image-button" data-zoom="${esc(a.id)}" aria-label="放大图片"><img src="${esc(a.data)}" alt="${esc(a.caption || a.name)}" loading="lazy"></button></div>`}<figcaption>${{ craft: '\u003col class="craft-stage-labels" aria-label="铭章制作步骤">\u003cli>\u003cspan>01\u003c/span>\u003cstrong>选材\u003c/strong>\u003c/li>\u003cli>\u003cspan>02\u003c/span>\u003cstrong>CNC 精雕\u003c/strong>\u003c/li>\u003cli>\u003cspan>03\u003c/span>\u003cstrong>UV 赋色\u003c/strong>\u003c/li>\u003cli>\u003cspan>04\u003c/span>\u003cstrong>NFC 写入\u003c/strong>\u003c/li>\u003cli>\u003cspan>05\u003c/span>\u003cstrong>成品\u003c/strong>\u003c/li>\u003c/ol>' }[a.id] || ""}<h3>${esc(a.title || "")}</h3>${a.caption ? `<p>${esc(a.caption)}</p>` : ""}${a.credit ? `<span>${esc(a.credit)}</span>` : ""}</figcaption>${{ pet: '\u003cdiv class="chapter-image-panel">\u003cp>15 分钟完成定制：在小程序中选择宠物模板，借助 AI 快速生成定制封面，实体产品制作仅需 15 分钟；宠物走失时，可使用宠物身份牌 NFC 模板并填写资讯，扫描 NFC 即可读取资讯，快速联络主人。\u003c/p>\u003c/div>', ip: '\u003cdiv class="chapter-image-panel">\u003cp>TimeTag 可以成为独具特色的 IP 潮玩，也可以成为独一无二的数字藏品。IP 粉丝可以通过照片标签、纪念币等形式与 IP 互动，让 IP 世界更贴近；通过 NFC 探索 IP 角色故事或体验 H5 互动游戏，进一步走近 IP，建立更深层的情感连接。\u003c/p>\u003c/div>', photo: '\u003cdiv class="chapter-image-panel">\u003cp>让照片成为可触摸的记忆：使用照片打印模式，或借助 WowNow 平台的 AI 创作不同风格，将 TimeTag 打造成各式磁贴，一件即可定制，无最低起订量；还可以将照片背后的珍贵故事写入 NFC，用于收藏或纪念，让回忆始终随身相伴。\u003c/p>\u003c/div>', profile: '\u003cdiv class="chapter-image-panel profile-panel">\u003csection>\u003ch4>让作品与联络方式，一触即达\u003c/h4>\u003cp>把作品集、职业主页、网站或电子邮件连接到一枚 TimeTag，见面时轻触即可交换资讯；也可连结 LinkedIn 个人主页或公司网站，展示自己并发掘合作机会。\u003c/p>\u003c/section>\u003c/div>', box: "\u003cdiv class='chapter-image-panel box-panel'>\u003csection>\u003ch4>TimeTag 专属互动盒\u003c/h4>\u003cp>你可以将它理解为一台「实体卡片播放器」：轻轻一碰，即可解锁影片、音乐与 AI 互动，让转瞬即逝的记忆化为可触可感的体验。\u003c/p>\u003c/section>\u003csection>\u003cp>这款硬件承载着「情感 × 记忆 × 数字内容」的体验，为情感连接提供随时可用的交互入口，是 WowNow 生态中连接实体触碰与数字生活的枢纽。\u003c/p>\u003c/section>\u003c/div>" }[a.id] || ""}${{ spec: '\u003csection class="subsection-specification time-tag-specification" aria-label="TimeTag 产品规格">\u003cp class="specification-hint">左右滑动查看完整规格\u003c/p>\u003cdiv class="specification-table-scroll" tabindex="0" aria-label="可左右滑动查看 TimeTag 产品规格">\u003ctable class="specification-table">\u003cthead>\u003ctr>\u003cth>类别\u003c/th>\u003cth>尺寸\u003c/th>\u003cth>材料\u003c/th>\u003cth>工艺\u003c/th>\u003cth>元器件\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>吊坠 TimeTag\u003c/td>\u003ctd>28 × 3 mm\u003c/td>\u003ctd>锌合金／亚镍色\u003c/td>\u003ctd>压纹＋UV\u003c/td>\u003ctd>抗金属 NFC\u003c/td>\u003c/tr>\u003ctr>\u003ctd>圆形 TimeTag\u003c/td>\u003ctd>46 × 3 mm\u003c/td>\u003ctd>锌合金／亚镍色\u003c/td>\u003ctd>压纹＋UV\u003c/td>\u003ctd>抗金属 NFC＋磁吸\u003c/td>\u003c/tr>\u003ctr>\u003ctd>方形 TimeTag\u003c/td>\u003ctd>50 × 50 × 3 mm\u003c/td>\u003ctd>锌合金／亚镍色\u003c/td>\u003ctd>压纹＋UV\u003c/td>\u003ctd>抗金属 NFC＋磁吸\u003c/td>\u003c/tr>\u003ctr>\u003ctd>长方形 TimeTag\u003c/td>\u003ctd>54 × 85.6 × 3 mm\u003c/td>\u003ctd>锌合金／亚镍色\u003c/td>\u003ctd>压纹＋UV\u003c/td>\u003ctd>抗金属 NFC＋磁吸\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/section>', forge: '\u003csection class="subsection-specification timeforge-specification" aria-label="TimeForge 设备规格">\u003cp class="specification-hint">左右滑动查看完整规格\u003c/p>\u003cdiv class="specification-table-scroll" tabindex="0" aria-label="可左右滑动查看 TimeForge 设备规格">\u003ctable class="specification-table">\u003cthead>\u003ctr>\u003cth>型号\u003c/th>\u003cth>工位\u003c/th>\u003cth>尺寸（mm）\u003c/th>\u003cth>重量\u003c/th>\u003cth>产品仓容量\u003c/th>\u003cth>制作时间\u003c/th>\u003cth>颜色\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>WowNow 0.5B\u003c/td>\u003ctd>单工位\u003c/td>\u003ctd>约 1800 × 2170 × 1300\u003c/td>\u003ctd>—\u003c/td>\u003ctd>最多 40 件\u003c/td>\u003ctd>约 5–18 分钟\u003c/td>\u003ctd>黑色\u003c/td>\u003c/tr>\u003ctr>\u003ctd>WowNow Max\u003c/td>\u003ctd>双工位\u003c/td>\u003ctd>约 1638 × 2080 × 1326\u003c/td>\u003ctd>600 kg\u003c/td>\u003ctd>最多 120 件\u003c/td>\u003ctd>约 4–18 分钟\u003c/td>\u003ctd>黑色／白色\u003c/td>\u003c/tr>\u003ctr>\u003ctd>WowNow One\u003c/td>\u003ctd>单工位\u003c/td>\u003ctd>约 1450 × 2043 × 1100\u003c/td>\u003ctd>500 kg\u003c/td>\u003ctd>最多 180 件\u003c/td>\u003ctd>约 4–18 分钟\u003c/td>\u003ctd>黑色／白色\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003cp class="specification-note">三款设备均使用 220 V AC、50 Hz、1.6 kW，支援 5G、Wi-Fi 与乙太网。\u003c/p>\u003c/section>', process: '\u003csection class="process-steps" aria-label="从灵感到现实的三个步骤">\u003cdiv class="process-step">\u003cspan class="process-step-number">01\u003c/span>\u003ch4>AI 驱动的线上创意生成\u003c/h4>\u003cp>输入文字、图片或语音，AI 即时生成个性化设计。\u003c/p>\u003c/div>\u003cdiv class="process-step">\u003cspan class="process-step-number">02\u003c/span>\u003ch4>线下即时制作\u003c/h4>\u003cp>TimeForge 完成雕刻、UV 打印与 NFC 写入；凭六位取货码于现场领取。\u003c/p>\u003c/div>\u003cdiv class="process-step">\u003cspan class="process-step-number">03\u003c/span>\u003ch4>NFC 互动数字体验\u003c/h4>\u003cp>手机轻触 TimeTag，即可开启照片、影片、音乐等数字内容，并可延伸 AI 互动。\u003c/p>\u003c/div>\u003c/section>' }[a.id] || ""}</figure>${{ origin: "\u003cdiv class='prm-stats'>\u003cdiv>\u003cstrong>1\u003c/strong>\u003cspan>总部基地\u003c/span>\u003c/div>\u003cdiv>\u003cstrong>6\u003c/strong>\u003cspan>研发中心\u003c/span>\u003c/div>\u003cdiv>\u003cstrong>5\u003c/strong>\u003cspan>制造基地\u003c/span>\u003c/div>\u003cdiv>\u003cstrong>16\u003c/strong>\u003cspan>现场服务\u003c/span>\u003c/div>\u003c/div>\u003cdiv class='prm-regions'>\u003ch3>① 北美\u003c/h3>\u003cp>在美国与墨西哥建立分布式研发、制造及服务网络，支援本地交付与客户服务。\u003c/p>\u003ch3>② 欧洲\u003c/h3>\u003cp>以德国慕尼黑为核心，连接区域研发与服务。\u003c/p>\u003ch3>③ 亚太\u003c/h3>\u003cp>依托珠海总部，联动广深、沪苏及东南亚的制造与服务基地。\u003c/p>\u003c/div>" }[a.id] || ""}`
            : `<div class="chapter-media"><${a.kind === "video" ? "video" : "audio"} controls playsinline preload="metadata" src="${esc(a.data)}"></${a.kind === "video" ? "video" : "audio"}>${a.title && a.title !== n.title ? `<h3>${esc(a.title)}</h3>` : ""}${a.id !== n.descriptionAssetId && a.caption ? `<p>${esc(a.caption)}</p>` : ""}<small class="media-error" role="status"></small></div>`,
      )
      .join("");
    const figure =
      n.kind === "video"
        ? ""
        : n.kind === "audio" && n.audioArtwork
          ? `<figure class="story-figure audio-artwork-figure"><img src="${esc(n.audioArtwork)}" alt="用户上传的歌曲封面"></figure>`
          : asset(n.image)
            ? `<figure class="story-figure"><button class="story-image-button" data-zoom="${esc(n.image)}" aria-label="放大${esc(n.title)}的照片"><img src="${esc(asset(n.image))}" alt="${esc(n.caption || n.title)}"></button><figcaption>${esc(n.caption || "")}${n.credit ? `<span>${esc(n.credit)}</span>` : ""}</figcaption></figure>`
            : `<div class="story-figure text-poster">${neutralSVG}<strong>${esc(n.stat)}</strong><span>${esc(n.statLabel)}</span></div>`;
    const layoutClass =
      n.kind === "video" ? "story-layout story-video-layout" : "story-layout";
    return `<article class="${layoutClass}" aria-labelledby="story-title">${figure}<div class="story-copy"><div class="eyebrow">${esc(n.date || "STORY ARCHIVE")} / ${n.kind === "text" ? "THE BEGINNING" : esc(imageLabel)}</div><h2 id="story-title" tabindex="-1">${esc(n.title)}</h2>${n.en ? `<div class="story-en">${esc(n.en)}</div>` : ""}${n.summary && n.summary !== n.title && !n.body.includes(n.summary) ? `<div class="story-summary">${esc(n.summary)}</div>` : ""}<div class="story-stat"><strong>${esc(n.stat)}</strong><span>${esc(n.statLabel)}</span></div><div class="body-copy chapter-intro">${({ "node-gift": "WowNow 提供礼品定制、IP 与艺术家合作、设备代理，以及场地租赁与收益分成，让不同合作伙伴选择合适的参与方式。" }[n.id] ? [{ "node-gift": "WowNow 提供礼品定制、IP 与艺术家合作、设备代理，以及场地租赁与收益分成，让不同合作伙伴选择合适的参与方式。" }[n.id]] : n.body).map((p) =>
      typeof p === "string"
        ? `<p>${esc(p)}</p>`
        : `<section><h3>${esc(p.heading)}</h3><p>${esc(p.text)}</p></section>`,
    ).join("")}</div>${{ "node-tag": "\u003cp class='brand-web-cta'>\u003ca href='https://mywownow.hk/?lang=zh-HK' target='_blank' rel='noopener noreferrer'>前往 WowNow 网站体验 ↗\u003c/a>\u003cspan>随时随地开始创作，无需下载应用。\u003c/span>\u003c/p>", "node-gift": "" }[n.id] || ""}${extras}${{ "node-markets": "", "node-applications-overview": "" }[n.id] || ""}<div class="node-links">${n.links.map((l) => ext(l.label, l.url)).join("")}</div></div></article>`;
  }
  function stopChapterMedia() {
    $$("#reader-content video,#reader-content audio").forEach((m) => m.pause());
  }
  bindPhotoZoom(assets);
  $("#reader-content").addEventListener(
    "play",
    (e) => {
      if (!e.target.matches("video,audio")) return;
      resumeBgm = backgroundMusic && (resumeBgm || !audio.paused);
      audio.pause();
      syncMusic();
      $$("#reader-content video,#reader-content audio").forEach((m) => {
        if (m !== e.target) m.pause();
      });
    },
    true,
  );
  for (const event of ["pause", "ended", "error"])
    $("#reader-content").addEventListener(
      event,
      (e) => {
        if (e.target.matches("video,audio")) resumeAfterMedia();
      },
      true,
    );
  $("#reader-content").addEventListener(
    "error",
    (e) => {
      if (e.target.matches("video,audio")) {
        const hint = e.target.parentElement.querySelector(".media-error");
        if (hint)
          hint.textContent = "此媒体无法在当前浏览器播放，请检查文件格式。";
      }
    },
    true,
  );
  function updateDock() {
    const idx = order().indexOf(state.current),
      len = order().length;
    $("#node-count").textContent =
      `${String(idx + 1).padStart(2, "0")} / ${len}`;
    $("#prev-node").disabled = idx === 0;
    $("#prev-label").textContent =
      idx > 0 ? nodes[order()[idx - 1]].title : "上一站";
    $("#next-hint").textContent = idx === len - 1 ? "这一程，读完了" : "下一站";
    $("#next-label").textContent =
      idx === len - 1 ? "回到白板" : nodes[order()[idx + 1]].title;
    $("#next-node").setAttribute(
      "aria-label",
      idx === len - 1
        ? "完成阅读，回到白板"
        : `下一站，${nodes[order()[idx + 1]].title}`,
    );
    $("#prev-node").setAttribute(
      "aria-label",
      idx > 0 ? `上一站，${nodes[order()[idx - 1]].title}` : "已是第一站",
    );
    $("#dock-dots").innerHTML = order()
      .map(
        (id) =>
          `<span class="dock-dot${state.visited.has(id) ? " read" : ""}${id === state.current ? " active" : ""}"></span>`,
      )
      .join("");
  }
  function go(id, options = {}) {
    if (!nodes[id]) return;
    if (chapterLinks && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    if (chapterLinks) document.title = nodes[id].title + " · " + DATA.title;
    stopReplays();
    stopChapterMedia();
    if (state.view === "board") boardScroll = window.scrollY;
    state.current = id;
    state.view = "reader";
    state.visited.add(id);
    save();
    $("#board-view").hidden = true;
    $("#reader-view").hidden = false;
    const n = nodes[id];
    $("#reader-content").hidden = false;
    $("#reader-content").innerHTML = story(n);
    $("#bgm-widget").classList.add("is-reading");
    $("#node-extra").innerHTML = "";
    if (
      (n.type === "story" || n.id === book.nodes[0].id) &&
      book.timeline.length
    )
      $("#node-extra").innerHTML =
        `<div class="timeline">${book.timeline.map((t) => `<div class="timeline-item"><strong>${esc(t.year)}</strong><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join("")}</div>`;
    updateDock();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!options.noFocus) $("#story-title")?.focus({ preventScroll: true });
  }
  function backBoard(toCover = false, updateHash = true) {
    if (chapterLinks) {
      const hash = toCover === true ? "#cover" : "#chapters";
      if (updateHash && location.hash !== hash) history.pushState(null, "", hash);
      document.title = DATA.title + " · 个人名片";
    }
    stopReplays();
    stopChapterMedia();
    $("#bgm-widget").classList.remove("is-reading");
    state.view = "board";
    $("#reader-view").hidden = true;
    $("#board-view").hidden = false;
    renderBoard();
    save();
    requestAnimationFrame(() => {
      const card = $(`[data-node="${state.current}"]`);
      if (toCover === true) window.scrollTo({ top: 0, behavior: "instant" });
      else if (card) {
        card.scrollIntoView({ block: "center", behavior: "instant" });
        card.focus({ preventScroll: true });
      } else window.scrollTo({ top: boardScroll, behavior: "instant" });
    });
  }
  function next() {
    const a = order(),
      i = a.indexOf(state.current);
    i < a.length - 1 ? go(a[i + 1]) : backBoard();
  }
  function prev() {
    const a = order(),
      i = a.indexOf(state.current);
    if (i > 0) go(a[i - 1]);
  }
  function showCredits() {
    $("#credits-body").innerHTML =
      `<p>${esc(book.editorialNote)}</p><p>${esc(book.mediaNote)} 阅读进度保存在当前浏览器。</p><div class="credit-item"><h3>用户素材</h3><p>文字和媒体由创作者提供；未提供作者或授权信息的素材不会自动获得授权标签。</p></div>${book.credits.map((c) => `<div class="credit-item"><h3>${esc(c.author)} · ${esc(c.license)}</h3><p>${esc(c.title || "")}</p>${/^https?:\/\//.test(c.source || "") ? ext("素材来源", c.source) : ""}${/^https?:\/\//.test(c.license_url || "") ? ext("许可说明", c.license_url) : ""}</div>`).join("")}${DATA.musicVideo ? `<div class="credit-item"><h3>${DATA.musicGenerated ? "AI 生成配乐" : "用户上传配乐"}</h3><p>${esc(DATA.musicPrompt || "未提供生成描述")}</p></div>` : ""}<div class="credit-item"><h3>模板与字体</h3><p>结构来自创作者提供的 NODE HTML。Anton、Noto Sans SC、Noto Serif SC 使用 SIL Open Font License；Latin Modern Roman 使用 GUST Font License。保留参考嵌入的字体子集，新字符使用系统字体。</p></div>`;
    modal($("#credits-dialog"));
  }
  async function playMusic() {
    if (!DATA.musicVideo) return;
    audio.loop = true;
    defaultMusicPending = false;
    backgroundMusic = true;
    resumeBgm = false;
    musicError = false;
    stopChapterMedia();
    if (audio.ended) audio.currentTime = 0;
    $("#music-status").textContent = "";
    $("#bgm-widget").classList.add("is-loading");
    try {
      await audio.play();
    } catch {
      backgroundMusic = false;
      musicError = true;
      $("#music-status").textContent = "播放失败，点击音乐按钮重试。";
    } finally {
      $("#bgm-widget").classList.remove("is-loading");
      syncMusic();
    }
  }
  function pauseMusic() {
    backgroundMusic = false;
    resumeBgm = false;
    audio.pause();
    audioSaved = audio.currentTime;
    save();
    syncMusic();
  }
  function toggleMusic() {
    !audio.paused || resumeBgm ? pauseMusic() : playMusic();
  }
  function syncMusic() {
    const widget = $("#bgm-widget"),
      active = !audio.paused,
      waiting = resumeBgm && backgroundMusic;
    widget.classList.toggle("is-playing", active);
    widget.hidden = !DATA.musicVideo;
    $("#music-time").textContent = formatTime(audio.currentTime);
    $("#music-duration").textContent = formatTime(
      audio.duration || assets.music?.duration || 0,
    );
    $("#play-icon").textContent = musicError
      ? "↻"
      : active || waiting
        ? "Ⅱ"
        : "▶";
    const label = musicError
      ? "重试背景音乐"
      : waiting
        ? "关闭背景音乐（媒体播放中）"
        : active
          ? "暂停背景音乐"
          : "播放背景音乐";
    $("#play-label").textContent = label;
    $("#play-pause").setAttribute("aria-label", label);
    $("#play-pause").setAttribute("aria-pressed", String(active || waiting));
    $("#play-pause").title = label;
  }
  function resumeAfterMedia() {
    queueMicrotask(() => {
      if (
        !backgroundMusic ||
        !resumeBgm ||
        $$("#reader-content video,#reader-content audio").some(
          (m) => !m.paused && !m.ended,
        )
      )
        return;
      resumeBgm = false;
      audio.play().catch(() => {
        backgroundMusic = false;
        musicError = true;
        $("#music-status").textContent = "点击音乐按钮继续播放。";
        syncMusic();
      });
    });
  }
  const stats = $("#stats");
  if (stats) {
    stats.innerHTML = book.stats
      .map(
        (s) =>
          `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`,
      )
      .join("");
  }
  if (asset(book.hero)) $("#hero-image").src = asset(book.hero);
  else $("#hero-image").hidden = true;
  $$(".cover-image").forEach(
    (img) => (img.src = DATA.coverMaster || asset(book.hero)),
  );

  $("#download-cover").href = DATA.coverMaster || "";
  if (DATA.musicVideo) {
    audio.src = DATA.musicVideo;
    audio.volume = 0.25;
    audio.loop = true;
  }
  $("#cards").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-node]");
    if (btn) go(btn.dataset.node);
  });
  $("#start-reading").addEventListener("click", () =>
    go(state.visited.has(state.current) ? state.current : order()[0]),
  );
  $("#back-board").addEventListener("click", backBoard);
  $("#prev-node").addEventListener("click", prev);
  $("#next-node").addEventListener("click", next);
  $$("[data-action]").forEach((b) =>
    b.addEventListener("click", () => {
      const action = b.dataset.action;
      if (action === "home") {
        if (state.view === "reader") backBoard(chapterLinks);
        else
          window.scrollTo({
            top: 0,
            behavior: motion.matches ? "instant" : "smooth",
          });
      } else if (action === "cover") modal($("#cover-dialog"));
      else if (action === "credits") showCredits();
    }),
  );
  $$("dialog").forEach((d) => {
    d.querySelector(".close-dialog")?.addEventListener("click", () =>
      closeModal(d),
    );
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom)
      )
        closeModal(d);
    });
  });
  $("#play-pause").addEventListener("click", toggleMusic);
  audio.addEventListener("loadedmetadata", () => {
    if (audioSaved > 0 && audioSaved < audio.duration)
      audio.currentTime = audioSaved;
    syncMusic();
  });
  for (const event of ["timeupdate", "seeked", "play", "pause"])
    audio.addEventListener(event, syncMusic);
  audio.addEventListener("pause", save);
  audio.addEventListener("waiting", () =>
    $("#bgm-widget").classList.add("is-loading"),
  );
  for (const event of ["canplay", "playing", "pause", "error"])
    audio.addEventListener(event, () =>
      $("#bgm-widget").classList.remove("is-loading"),
    );
  audio.addEventListener("error", () => {
    backgroundMusic = false;
    resumeBgm = false;
    musicError = true;
    $("#music-status").textContent = "配乐读取失败，点击按钮重试。";
    syncMusic();
  });
  let resizeDelay;
  window.addEventListener("resize", () => {
    clearTimeout(resizeDelay);
    resizeDelay = setTimeout(() => {
      drawConnections();
    }, 100);
  });
  function attemptDefaultMusic() {
    if (!DATA.musicVideo) return;
    audio.loop = true;
    audio
      .play()
      .then(() => {
        defaultMusicPending = false;
        backgroundMusic = true;
        musicError = false;
        syncMusic();
      })
      .catch(() => {
        defaultMusicPending = true;
        backgroundMusic = false;
        syncMusic();
      });
  }
  function unlockDefaultMusic(event) {
    if (!defaultMusicPending || event.target?.closest?.("#play-pause")) return;
    defaultMusicPending = false;
    playMusic();
  }
  document.addEventListener("pointerdown", unlockDefaultMusic, true);
  document.addEventListener("keydown", unlockDefaultMusic, true);

  window.addEventListener("pagehide", () => {
    pauseMusic();
    stopChapterMedia();
    save();
  });
  window.addEventListener("keydown", (e) => {
    if (
      $$("dialog[open]").length ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    if (state.view === "reader") {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        backBoard();
      }
    }
  });
  renderBoard();
  syncMusic();
  attemptDefaultMusic();
  $("#cards").addEventListener("load", drawConnections, true);
  document.fonts?.ready.then(() => {
    drawConnections();
  });
  if (chapterLinks) {
    const followHash = () => {
      const id = location.hash.slice(1);
      if (Object.hasOwn(nodes, id)) go(id);
      else if (state.view === "reader") backBoard(id !== "chapters", false);
      else if (id === "chapters") document.querySelector(".whiteboard").scrollIntoView();
    };
    window.addEventListener("hashchange", followHash);
    followHash();
  }
}
