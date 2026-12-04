import { bindPhotoZoom, drawConnections } from '../reader-controls.js';
import family from './media/family.webp';
import together from './media/together.webp';
import peonies from './media/peonies.webp';
import framed from './media/framed.webp';
import cake from './media/cake.webp';
import host from './media/birthday-host.webp';
import { tributeLyrics } from './hongtu-zhumeng-lyrics.js';
import tributeCover from './media/hongtu-zhumeng-cover.png';
import tributeSong from './media/hongtu-zhumeng.mp3';
import timetagCover from './media/timetag-cover.jpg';

const paintingDetail = {
  data: peonies, alt: '画里的粉紫牡丹、两只蝴蝶与写给桐灿先生的题款',
};

const chapters = [
  {
    id: 'profile', title: '今天的寿星', en: 'THE BIRTHDAY HOST',
    data: host, caption: '家宴上的梁桐灿先生', alt: '身穿粉色上衣的梁桐灿先生站在餐桌旁笑着',
    paragraphs: [
      '梁桐灿先生是佛山建筑陶瓷行业的领军人物之一，现任广东宏宇集团有限公司董事长，曾任佛山市陶瓷行业协会会长。2024 年，他获评“广东建材20年功勋人物”，并入选佛山“40年40人”卓越贡献企业家名单。',
      '宏宇集团于 1997 年在佛山起步，从生产广场砖拓展到建筑陶瓷，也参与了石湾古镇文创园的建设。2024 年，集团获评“广东建材20年功勋企业”和“广东建材20年绿色低碳卓越单位”。',
    ],
  },
  {
    id: 'painting', title: '捧着画，合个影', en: 'A FRAMED PAINTING',
    data: framed, caption: '与牡丹画合影', alt: '梁桐灿和身旁的家人一左一右扶着画框',
    paragraphs: ['祝先生：心植菩提匠铸瓷业，稳筑基石海启新程，岁逢寿居福慧绵长'],
    detail: paintingDetail,
  },
  {
    id: 'together', title: '凑近一点', en: 'TOGETHER',
    data: together, caption: '家人站到身边', alt: '梁桐灿侧过脸，与身旁的家人贴着脸',
    paragraphs: ['有些亲昵，只在家人之间才有。生日这天，难得把这份自在也收进了相册。'],
  },
  {
    id: 'portrait', title: '蛋糕旁的合影', en: 'FAMILY PORTRAIT',
    data: family, caption: '一家人围在蛋糕旁', alt: '家人围在点着蜡烛的生日蛋糕旁合影',
    paragraphs: ['这一张要好好留着。往后再翻到它，光看这一家子的笑脸，就知道这个生日有多开心。'],
  },
  {
    id: 'birthday', title: '切蛋糕了', en: 'HAPPY BIRTHDAY',
    data: cake, caption: '梁先生在桌边切蛋糕', alt: '梁桐灿在餐桌旁拿起蛋糕刀，面前摆着生日蛋糕',
    paragraphs: ['切蛋糕啦。今天的甜，人人都有一份。祝梁先生生日快乐，福慧绵长！'],
  },
  {
    id: 'hongtu-zhumeng', title: '宏图筑梦', en: 'A VOICE TO KEEP',
    audio: tributeSong, lyrics: tributeLyrics, cover: tributeCover,
  },
];
const $ = selector => document.querySelector(selector);
const assets = Object.fromEntries(chapters.filter(chapter => chapter.data).map(chapter => [chapter.id, chapter]));
assets.peonies = paintingDetail;
const folio = i => String(i + 1).padStart(2, '0');
const visited = new Set();
let current = 0;

function board() {
  $('#cards').innerHTML = chapters.map((c,i) => c.audio ? `
    <div class="node-card media-node-card media-node-audio album-song-card${visited.has(c.id) ? ' is-read' : ''}">
      <img class="media-card-background" src="${c.cover}" alt="" loading="lazy">
      <button class="album-song-open" type="button" data-node="${c.id}" aria-label="第${i + 1}章，${c.title}"></button>
      <span class="node-index">${folio(i)}</span>
      <div class="media-card-copy">
        <div class="media-card-kicker">音乐</div><h3>${c.title}</h3>
        <div class="media-card-action"><button class="media-play-icon" type="button" data-song-play aria-label="播放《${c.title}》"></button><span>进入音乐章节 ↗</span></div>
      </div>
      <div class="media-card-art"><img class="album-song-thumbnail" src="${c.cover}" alt="" width="1254" height="1254" loading="lazy"></div>
    </div>` : `
    <button class="node-card node-m${folio(i)}${visited.has(c.id) ? ' is-read' : ''}" data-node="${c.id}" aria-label="第${i + 1}章，${c.title}">
      <span class="node-index">${folio(i)}</span><div class="card-top"><span>FAMILY ALBUM</span><span></span></div>
      <div class="card-visual"><img src="${c.data}" alt="" loading="lazy"><span class="visual-label"></span></div>
      <div class="card-copy"><h3>${c.title}</h3><div class="card-bottom"><span>打开这一章</span><b>↗</b></div></div>
    </button>`).join('');
  syncSongButton();
  $('#read-count').textContent = visited.size + ' / ' + chapters.length + ' 已读';
  $('#start-reading').innerHTML = (visited.size ? '继续阅读' : '翻开纪念册') + ' <span>↗</span>';
  requestAnimationFrame(drawConnections);
}

function photoButton(photo, id) {
  return `<button class="story-image-button" data-zoom="${id}" aria-label="放大照片，${photo.caption || photo.alt}">
    <img src="${photo.data}" alt="${photo.alt}"></button>`;
}

function readChapter(c, i) {
  current = i;
  visited.add(c.id);
  const title = `<h2 id="story-title" tabindex="-1">${c.title}</h2><div class="story-en">${c.en}</div>`;
  $('#reader-content').innerHTML = `<article class="story-layout" aria-labelledby="story-title">
    ${c.audio ? `<div class="album-song-view">
      <figure class="story-figure album-song-cover" id="song-cover-panel" role="tabpanel" aria-labelledby="song-cover-tab">
        <img src="${c.cover}" alt="《宏图筑梦》封面，题献梁桐灿先生，背景是日出与南风古灶" width="1254" height="1254">
      </figure>
      <div class="song-lyrics-panel" id="song-lyrics-panel" role="tabpanel" aria-labelledby="song-lyrics-tab" hidden>
        <img class="song-lyrics-background" src="${c.cover}" alt="">
        <div class="song-lyrics" tabindex="0" role="region" aria-label="滚动查看完整歌词">
          ${c.lyrics.map(stanza => `<p>${stanza}</p>`).join('')}
        </div>
      </div>
      <div class="song-tabs" role="tablist" aria-label="歌曲内容">
        <button type="button" role="tab" id="song-cover-tab" aria-controls="song-cover-panel" aria-selected="true">封面</button>
        <button type="button" role="tab" id="song-lyrics-tab" aria-controls="song-lyrics-panel" aria-selected="false" tabindex="-1">歌词</button>
      </div>
    </div>` : `<figure class="story-figure">${photoButton(c, c.id)}</figure>`}
    <div class="story-copy">
      ${c.audio ? `<div class="song-player" role="group" aria-label="《宏图筑梦》播放器">
        <div class="song-player-header">
          <div>${title}</div>
          <img class="song-player-cover" src="${c.cover}" alt="" width="48" height="48">
        </div>
        <div class="song-timeline">
          <div class="song-times"><span id="song-elapsed">0:00</span><span id="song-duration">–:––</span></div>
          <input type="range" id="song-progress" min="0" max="1" step="0.1" value="0" aria-label="播放进度" disabled>
        </div>
        <div class="song-player-controls">
          <button type="button" data-song-offset="-10" aria-label="后退 10 秒" disabled>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 9a8 8 0 1 1-1 6 M5 4v5h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
              <text x="12" y="16" text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="8" font-weight="700">10</text>
            </svg>
          </button>
          <button class="media-play-icon" type="button" data-song-play aria-label="播放《宏图筑梦》"></button>
          <button type="button" data-song-offset="10" aria-label="前进 10 秒" disabled>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 9a8 8 0 1 0 1 6 M19 4v5h-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
              <text x="12" y="16" text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="8" font-weight="700">10</text>
            </svg>
          </button>
        </div>
      </div><p id="song-status" role="status"></p>` : `${title}<div class="body-copy chapter-intro">${c.paragraphs.map(p => '<p>'+p+'</p>').join('')}</div>`}
      ${c.detail ? `<figure id="peonies" class="chapter-photo"><div class="chapter-image-wrap">${photoButton(c.detail, 'peonies')}</div></figure>` : ''}
    </div></article>`;
  if (c.audio) {
    song.preload = 'metadata';
    bindSongView();
    syncSongPlayer();
  }
  $('#node-count').textContent = folio(i) + ' / ' + chapters.length;
  $('#prev-node').disabled = i === 0;
  $('#prev-label').textContent = chapters[i - 1]?.title || '上一章';
  $('#next-hint').textContent = i === chapters.length - 1 ? '全册读完' : '下一章';
  $('#next-label').textContent = chapters[i + 1]?.title || '回到白板';
  $('#dock-dots').innerHTML = chapters.map((n,j) =>
    `<span class="dock-dot${visited.has(n.id) ? ' read' : ''}${j === i ? ' active' : ''}"></span>`
  ).join('');
}

function render() {
  const id = location.hash.slice(1);
  const i = chapters.findIndex(c => c.id === (id === 'peonies' ? 'painting' : id));
  if (!chapters[i]?.audio && (i >= 0 || !$('#reader-view').hidden)) song.pause();
  $('#board-view').hidden = i >= 0;
  $('#reader-view').hidden = i < 0;
  $('#bgm-widget').classList.toggle('is-reading', i >= 0);
  document.title = (i >= 0 ? chapters[i].title + ' · ' : '') + '梁桐灿先生的生日家宴';
  if (i >= 0) {
    readChapter(chapters[i], i);
    $('#story-title').focus({preventScroll:true});
  } else {
    board();
    if (id === 'contents') {
      const card = document.querySelector('[data-node="' + chapters[current].id + '"]');
      card.closest('.node-card').scrollIntoView({block:'center'});
      card.focus({preventScroll:true});
      return;
    }
  }
  if (id === 'peonies') $('#peonies').scrollIntoView();
  else window.scrollTo(0,0);
}

$('#stats').innerHTML = [[chapters.length,'个章节'],[Object.keys(assets).length,'张照片'],[1,'幅画作'],[1,'首章节歌曲']]
  .map(([value,label]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join('');
$('#cards').addEventListener('click', async e => {
  if (e.target.closest('[data-song-play]')) {
    await toggleSong($('#music-status'));
    return;
  }
  const card = e.target.closest('[data-node]');
  if (card) location.hash = card.dataset.node;
});
$('#start-reading').onclick = () => { location.hash = chapters[current].id; };
$('#back-board').onclick = () => { location.hash = 'contents'; };
$('#prev-node').onclick = () => { if (current > 0) location.hash = chapters[current-1].id; };
$('#next-node').onclick = () => { location.hash = chapters[current+1]?.id || 'contents'; };
$('[data-action="home"]').onclick = () => { location.hash = 'cover'; window.scrollTo(0,0); };
window.addEventListener('hashchange', render);
window.addEventListener('keydown', e => {
  if (e.target.matches('input, [role=tab]') || $('#reader-view').hidden || $('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
  const button = {ArrowRight:'#next-node', ArrowLeft:'#prev-node', Escape:'#back-board'}[e.key];
  if (button) { e.preventDefault(); $(button).click(); }
});
bindPhotoZoom(assets);
const saveCover = $('#share-simulator a[download]');
saveCover.href = timetagCover;
const shareCover = $('#share-cover');
const shareStatus = $('#share-status');

async function openCover() {
  shareStatus.textContent = '';
  $('#share-simulator').showModal();
  if (!navigator.canShare || !navigator.share || shareCover.onclick) return;
  try {
    const response = await fetch(timetagCover);
    if (!response.ok) return;
    const image = new File([await response.blob()], saveCover.download, { type: 'image/jpeg' });
    const shareData = { files: [image], title: '梁桐灿先生的生日家宴' };
    if (!navigator.canShare(shareData)) return;
    shareCover.hidden = false;
    shareCover.onclick = async () => {
      try { await navigator.share(shareData); }
      catch (error) {
        if (error.name !== 'AbortError') shareStatus.textContent = '分享未完成，可先保存封面。';
      }
    };
  } catch {
    // The download remains available if the preview cannot prepare a share file.
  }
}
$('[data-action="share-demo"]').onclick = openCover;
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('button').addEventListener('click', () => d.close());
  d.addEventListener('click', e => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
  });
}
const audio = $('#tribute-video');
audio.volume = 0.25;
let resumeMusic = false;

function resumeBackground() {
  if (!resumeMusic) return;
  resumeMusic = false;
  audio.play().catch(() => {});
}

const song = document.createElement('audio');
song.src = tributeSong;
song.preload = 'none';
song.hidden = true;
document.body.append(song);

function syncSongButton() {
  for (const button of document.querySelectorAll('[data-song-play]')) {
    button.classList.toggle('is-playing', !song.paused);
    button.setAttribute('aria-label', song.paused ? '播放《宏图筑梦》' : '暂停《宏图筑梦》');
  }
}

async function toggleSong(status) {
  if (!song.paused) {
    song.pause();
    return;
  }
  try {
    await song.play();
    status.textContent = '';
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = '歌曲播放失败，请重试。';
  }
}

function formatSongTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function syncSongPlayer() {
  syncSongButton();
  const progress = $('#song-progress');
  if (!progress) return;
  const duration = Number.isFinite(song.duration) ? song.duration : 0;
  progress.disabled = duration <= 0;
  for (const button of document.querySelectorAll('[data-song-offset]')) {
    button.disabled = progress.disabled;
  }
  progress.max = duration || 1;
  progress.value = song.currentTime;
  progress.style.setProperty('--song-progress', `${duration ? song.currentTime / duration * 100 : 0}%`);
  const elapsed = formatSongTime(song.currentTime);
  $('#song-elapsed').textContent = elapsed;
  $('#song-duration').textContent = duration ? formatSongTime(duration) : '–:––';
  progress.setAttribute('aria-valuetext', elapsed);
}

function bindSongView() {
  const tabs = [...document.querySelectorAll('.song-tabs [role="tab"]')];
  function selectTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    selected.focus();
  }

  for (const [index, tab] of tabs.entries()) {
    tab.onclick = () => selectTab(tab);
    tab.onkeydown = event => {
      const target = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      selectTab(tabs[target]);
    };
  }

  $('.song-player [data-song-play]').onclick = () => toggleSong($('#song-status'));
  for (const button of document.querySelectorAll('[data-song-offset]')) {
    button.onclick = () => {
      const position = song.currentTime + Number(button.dataset.songOffset);
      song.currentTime = Math.min(song.duration, Math.max(0, position));
      syncSongPlayer();
    };
  }
  $('#song-progress').oninput = event => {
    song.currentTime = event.target.valueAsNumber;
    syncSongPlayer();
  };
}

for (const eventName of ['loadedmetadata', 'durationchange', 'timeupdate']) {
  song.addEventListener(eventName, syncSongPlayer);
}
song.addEventListener('play', () => {
  resumeMusic = resumeMusic || !audio.paused;
  audio.pause();
  syncSongButton();
});
for (const eventName of ['pause', 'ended', 'error']) {
  song.addEventListener(eventName, () => {
    if (song.paused) resumeBackground();
    syncSongButton();
  });
}
$('#bgm-widget').hidden = false;
function musicState() {
  const label = audio.paused ? '播放背景音乐' : '暂停背景音乐';
  $('#bgm-widget').classList.toggle('is-playing', !audio.paused);
  $('#play-icon').textContent = audio.paused ? '▶' : 'Ⅱ';
  $('#play-label').textContent = label;
  $('#play-pause').setAttribute('aria-label', label);
  $('#play-pause').setAttribute('aria-pressed', String(!audio.paused));
}
$('#play-pause').onclick = async () => {
  if (!audio.paused) { audio.pause(); return; }
  resumeMusic = false;
  song.pause();
  try { await audio.play(); $('#music-status').textContent = ''; }
  catch { $('#music-status').textContent = '播放失败，请重试。'; }
};
audio.addEventListener('play', musicState);
audio.addEventListener('pause', musicState);
new ResizeObserver(drawConnections).observe($('#board-grid'));
document.fonts.ready.then(drawConnections);
render();
