# Red Ads for Business

静态网站，英文默认，中文入口 `?lang=zh`。根目录 `index.html` 直接加载页面，资源使用相对路径，可用于 GitHub Pages 项目地址。

## 本地预览

```sh
python3 -m http.server 8081
```

打开 `http://localhost:8081/`。无需安装依赖或执行构建。

## GitHub Pages

仓库 Settings → Pages → Source 选择 GitHub Actions。在 Actions 选择 Publish website，手动运行工作流。工作流按 GitHub 官方 Pages 配置整理：https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## 文件

- `index.html`：页面入口。
- 根目录 JS/CSS：页面逻辑、插画和布局。
- `css/`、`js/`：原站复用样式与交互。
- `assets/`：商业页素材；`shared-assets/`：原站复用素材。
- `fonts/`：Poppins、Inter 本地字体与 OFL 许可证。

当前保留 demo 的登录、帮助中心和政策入口状态，尚未接入正式后台。
