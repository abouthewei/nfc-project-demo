# 王红波先生家庭纪念册

**岁岁相伴·此生天天好风景**

收录生日合影、蛋糕前、台前的模样和到山里去四章，共九张照片。阅读页支持前后翻章和照片放大。背景钢琴曲在首次点击后开始播放，也可以用右下角的音符按钮控制。页底的 TimeTag 收藏卡可以预览和下载。

[在线纪念册](https://abouthewei.github.io/nfc-project-demo/family-album/)

## 本地预览

在本目录安装依赖并启动开发预览。

```sh
npm ci
npm run dev
```

## 构建与测试

```sh
npm run build
npm run test:sites
npm run preview
```

GitHub Pages 使用 `dist/client/`。同一次构建也会生成 Sites 使用的 `dist/server/index.js` 和 `dist/.openai/hosting.json`。
