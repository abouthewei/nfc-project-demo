# 梁桐灿先生的生日家宴

家庭生日纪念册。五章依次收录人物名片、捧画留影、家人相聚、家庭合影和切蛋糕。章节照片支持放大查看。TimeTag 收藏区提供 2∶3 封面预览和下载，并在支持文件分享的浏览器上提供封面分享。

[打开纪念册](https://abouthewei.github.io/nfc-project-demo/liang-tongcan/)

## 项目结构

- `index.html` 是纪念册入口。
- `src/liang-tongcan/` 存放章节文案、照片、字体和页面样式。
- `src/styles.css` 与 `src/reader-controls.js` 提供基础样式和照片查看功能。
- `public/media/` 存放通用字体和背景音乐。

## 构建与验证

在此目录执行：

```sh
npm ci
npm run build
npm run test:sites
```

静态入口位于 `dist/client/index.html`，通过 HTTP 访问。GitHub Pages 工作流将 `dist/client/` 发布到 `/nfc-project-demo/liang-tongcan/`。纪念册有自己的翻页控件。
