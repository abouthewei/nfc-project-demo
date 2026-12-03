import { bindPhotoZoom, drawConnections } from '../reader-controls.js';
import family from './media/family.webp';
import together from './media/together.webp';
import peonies from './media/peonies.webp';
import framed from './media/framed.webp';
import cake from './media/cake.webp';
import host from './media/birthday-host.webp';
import timetagCover from './media/timetag-cover.webp';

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
];
const $ = selector => document.querySelector(selector);
const assets = Object.fromEntries(chapters.map(chapter => [chapter.id, chapter]));
assets.peonies = paintingDetail;
const folio = i => String(i + 1).padStart(2, '0');
const visited = new Set();
let current = 0;

function board() {
  $('#cards').innerHTML = chapters.map((c,i) => `
    <button class="node-card node-m${folio(i)}${visited.has(c.id) ? ' is-read' : ''}" data-node="${c.id}" aria-label="第${i + 1}章，${c.title}">
      <span class="node-index">${folio(i)}</span><div class="card-top"><span>FAMILY ALBUM</span><span></span></div>
      <div class="card-visual"><img src="${c.data}" alt="" loading="lazy"><span class="visual-label"></span></div>
      <div class="card-copy"><h3>${c.title}</h3><div class="card-bottom"><span>打开这一章</span><b>↗</b></div></div>
    </button>`).join('');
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
  $('#reader-content').innerHTML = `<article class="story-layout" aria-labelledby="story-title">
    <figure class="story-figure">${photoButton(c, c.id)}</figure>
    <div class="story-copy">
      <h2 id="story-title" tabindex="-1">${c.title}</h2><div class="story-en">${c.en}</div>
      <div class="story-stat"><strong>${folio(i)}</strong><span>${c.detail ? 2 : 1} 份素材 · 一个章节</span></div>
      <div class="body-copy chapter-intro">${c.paragraphs.map(p => '<p>'+p+'</p>').join('')}</div>
      ${c.detail ? `<figure id="peonies" class="chapter-photo"><div class="chapter-image-wrap">${photoButton(c.detail, 'peonies')}</div></figure>` : ''}
    </div></article>`;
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
      card.scrollIntoView({block:'center'});
      card.focus({preventScroll:true});
      return;
    }
  }
  if (id === 'peonies') $('#peonies').scrollIntoView();
  else window.scrollTo(0,0);
}

$('#stats').innerHTML = [[chapters.length,'个章节'],[Object.keys(assets).length,'张照片'],[1,'幅画作'],[1,'首配乐']]
  .map(([value,label]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join('');
$('#cards').addEventListener('click', e => {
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
  if ($('#reader-view').hidden || $('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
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
    const image = new File([await response.blob()], saveCover.download, { type: 'image/webp' });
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
  try { await audio.play(); $('#music-status').textContent = ''; }
  catch { $('#music-status').textContent = '播放失败，请重试。'; }
};
audio.addEventListener('play', musicState);
audio.addEventListener('pause', musicState);
new ResizeObserver(drawConnections).observe($('#board-grid'));
document.fonts.ready.then(drawConnections);
render();
