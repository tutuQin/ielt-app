# 雅思阅读考点词背诵

这是一个纯前端 React + Vite 项目。全部词汇数据保存在 `src/vocabulary.ts`，不使用数据库，也不需要服务端渲染。

## 本地开发

```bash
npm install
npm run dev
```

当前这台 Mac 的 `Documents` 目录会被 iCloud 优化存储，可能把 `node_modules` 释放为空占位文件。因此本项目的 `node_modules` 已链接到本机缓存目录：

```text
/Users/gtkj/.cache/ielts-vocabulary-trainer/node_modules
```

这只影响当前电脑的依赖存放位置，不影响源码、构建产物或部署。换到其他电脑后正常执行 `npm install` 即可。

## 构建与部署

```bash
npm run build
```

构建结果位于 `dist/`。将 `dist` 目录中的静态文件上传到服务器，并让 Nginx 的 `root` 指向该目录即可，无需在服务器运行 Node.js。

本项目当前只有一个页面，不依赖前端路由回退。若后续加入 React Router，再为 Nginx 增加 `try_files $uri $uri/ /index.html;`。
