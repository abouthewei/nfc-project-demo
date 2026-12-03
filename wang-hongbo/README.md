# 王红波个人名片

宁德时代首席投资官王红波的数字名片。六章依次为个人简介、早年经历、商业经历、社会活动、个人荣誉和关于宁德时代。页面支持照片放大、连续翻页和 TimeTag 名片预览及图片下载。

[在线打开名片](https://abouthewei.github.io/nfc-project-demo/wang-hongbo/)

## 本地预览

在 `wang-hongbo/` 目录运行：

```sh
npm ci
npm run dev
```

## 构建与验证

```sh
npm run build
npm run test:sites
```

静态入口为 `dist/client/index.html`。使用 `npm run preview` 可通过 HTTP 预览构建结果。GitHub Pages 工作流将这个目录发布到 `/nfc-project-demo/wang-hongbo/`。构建同时生成 Sites 工作器和托管配置。

`src/wang-hongbo/` 包含章节内容、图片和专用样式。通用样式、阅读器和看图控件位于 `src/`，共用字体和背景音乐位于 `public/media/`。
