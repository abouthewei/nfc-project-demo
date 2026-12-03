import { mountStoryReader } from "../story-reader.js";
import portrait from "./media/portrait.jpg";
import campus from "./media/nankai-lakeside.jpg";
import signing from "./media/hong-kong.jpg";
import honors from "./media/zero2ipo-ranking-2022.jpg";
import forum from "./media/forum.jpg";
import batteryBase from "./media/battery-base.jpg";
import card from "./media/visiting-card.jpg";

const assets = {
  campus: { data: campus, caption: "南开大学校园湖畔" },
  portrait: { data: portrait, caption: "王红波" },
  signing: { data: signing, caption: "2023 年 12 月，宁德时代与香港科技园公司签约现场" },
  honors: { data: honors, caption: "2022 年清科中国股权投资年度排名发布现场" },
  forum: { data: forum, caption: "2025 年 10 月，王红波在新开湖论坛年度峰会上演讲" },
  batteryBase: { data: batteryBase, caption: "山东时代济宁动力及储能电池生产基地" },
};

const chapters = [
  {
    id: "bio", title: "个人简介", image: "portrait",
    body: [
      "王红波，男，1969 年出生，中国香港永久性居民，南开大学会计学学士、中山大学硕士学历，持有英国特许公认会计师（ACCA）及中国注册会计师（CICPA）资格，是 ACCA 中国专家智库成员，现任宁德时代首席投资官。",
    ],
  },
  {
    id: "career", title: "早年经历", image: "campus",
    body: [
      "王红波先生毕业于南开大学会计学系，后于中山大学获得硕士学位。他持有英国特许公认会计师（ACCA）及中国注册会计师（CICPA）资格。",
      "其职业生涯早期曾任职于国家审计署驻太原特派办。此后，他加入深圳经济特区房地产集团股份有限公司，担任结算中心副经理、监事。",
    ],
  },
  {
    id: "investment", title: "商业经历", image: "signing",
    body: [
      "2003 年，王红波加入 TCL 集团股份有限公司，参与并负责集团整体上市工作。2005 年 11 月至 2010 年 12 月，他担任集团董事会秘书，负责集团融资、股权投资及管理、投资者关系和信息披露，并参与了汤姆逊彩电业务及阿尔卡特手机业务的海外并购。",
      "2005 年，飞利浦增持 TCL 集团股份，王红波表示，此举反映了飞利浦对 TCL 发展前景的信心，也将加深双方合作。2007 年，TCL 多媒体发行可转债，以改善债务结构、减轻偿债压力。",
      "2010 年 8 月，他获提名为深圳市大族激光科技股份有限公司第四届董事会独立董事候选人。此后，他曾任 TCL 创业投资有限公司董事总经理、平安财智投资管理有限公司首席投资官及招银国际资本管理（深圳）有限公司首席投资官。他于 2016 至 2021 年担任宁德时代新能源科技股份有限公司董事，也曾担任韵达控股股份有限公司董事。",
      "2023 年 2 月，他以招银国际首席投资官身份与鄂尔多斯市政府代表团座谈，介绍招银国际在新能源和先进制造领域的投资经验与合作方案。同年 12 月，他已以宁德时代首席投资官身份，代表公司与香港科技园公司签署合作备忘录。",
      "2024 年初，他出席并见证宁德时代与四川省签署全面深化战略合作协议。2025 年，他在深圳见证宁德时代与力高新能源签署战略投资协议，这是宁德时代首次在烟台布局投资。",
    ],
  },
  {
    id: "company-work", title: "社会活动", image: "forum",
    body: [
      "2016 年 3 月，王红波作为 ACCA 中国专家智库成员参加复旦大学管理学院举办的第二届财智精英论坛。",
      "2021 年 6 月，他作为投资方代表出席英诺赛科苏州一期项目量产仪式并致辞。",
      "2025 年 10 月，他在「洞见新机 与势同行」2025 新开湖论坛年度峰会上发表题为《从能源转型到第三次能源革命》的主旨演讲。",
    ],
  },
  {
    id: "honors", title: "个人荣誉", image: "honors",
    body: [
      "2020 年，入选清科中国私募股权投资家十强。",
      "2021 年，再次入选清科中国私募股权投资家十强。",
      "2022 年，连续第三年入选清科中国私募股权投资家十强。",
    ],
  },
  {
    id: "company", title: "关于宁德时代", image: "batteryBase",
    body: [
      "宁德时代新能源科技股份有限公司（Contemporary Amperex Technology Co., Limited）简称宁德时代，成立于 2011 年 12 月 16 日，总部位于福建省宁德市，法定代表人为曾毓群。公司属于电气机械和器材制造业，A 股代码为 300750，港股代码为 03750.HK。",
      { heading: "主营业务", text: "公司面向全球新能源应用提供解决方案，以全域增量战略推进零碳能源体系建设，研发覆盖电池材料和电池系统。核心业务包括动力电池、储能电池及电池回收利用产品的研发、生产、销售和售后服务。" },
      { heading: "主要产品", text: "主要产品包括动力电池系统、储能系统和锂电池材料。电池产品覆盖不同能量密度，采用磷酸铁锂、钠离子、M3P 和凝聚态等技术路线。" },
      { heading: "历史沿革", text: "创始团队于 1999 年创立消费锂电池企业 ATL，2011 年创立宁德时代。2012 年，公司与德国宝马集团达成战略合作。2018 年 6 月 11 日，公司在深交所创业板上市，2021 年 7 月发布第一代钠离子电池，2025 年在香港联交所上市。" },
      "2026 年 9 月 8 日，公司 A 股收盘跌 3.65%。10 月 20 日，公司发布天行Ⅱ「电电增程」版重卡方案。10 月 27 日，公司与保定市人民政府签署战略合作协议。",
      { heading: "所获荣誉", text: "2026 年 11 月 30 日，中国企业联合会和中国企业家协会发布 2026 中国企业 500 强榜单。宁德时代以约 4,237 亿元营业收入位列第 65 名。" },
    ],
  },
];

const nodes = chapters.map((chapter, i) => ({
  ...chapter,
  kind: "image",
  stat: String(i + 1).padStart(2, "0"),
  statLabel: `${1 + (chapter.assetIds?.length ?? 0)} 份素材 · 一个章节`,
  caption: assets[chapter.image].caption,
  links: [],
}));

const chapterCount = String(nodes.length).padStart(2, "0");
for (const display of document.querySelectorAll("[data-chapter-count]")) {
  display.textContent = chapterCount;
}

mountStoryReader({
  id: "wang-hongbo",
  title: "王红波",
  assets,
  coverMaster: card,
  musicVideo: "./media/tungart7-yesterday-204606.mp3",
  book: {
    hero: "portrait",
    nodes,
    order: nodes.map((n) => n.id),
    timeline: [],
    stats: [
      { value: String(nodes.length), label: "名片章节" },
      { value: "2", label: "会计专业资格" },
      { value: "2016", label: "出任宁德时代董事" },
      { value: "3", label: "年入选清科十强" },
    ],
  },
}, { imageLabel: "PROFILE", startLabel: "阅读个人简介", chapterLinks: true });

document.querySelector('[data-action="share-demo"]').addEventListener("click", () => {
  document.querySelector("#share-simulator").showModal();
});
