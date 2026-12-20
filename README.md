# 堆堆大冒险 V6.2

直接打开单文件预览.html，或将网站部署到 GitHub Pages。终章已替换为三幕十句字幕动画。音效与存档机制沿用上一版。记忆档案可直接打开三星堆考古新发现。点击终章海报、翻转提示或圆点切换正反面，下载按钮只导出当前页。档案中的寻宝笔记支持打勾，进度保存在当前浏览器，导出图保留勾选。

## 发布

推荐使用独立发布包。将包内文件置于新仓库 main 分支根目录，包含隐藏的 .github/workflows/pages.yml。Settings → Pages → Build and deployment → Source 选择 GitHub Actions。然后 Actions → Publish game and Xinhua updates → Run workflow。首次推送时如果 Pages 尚未启用，先完成设置再手动运行。检查部署日志和 Pages 页面提供的真实网址。发布包的 index.html 已合并游戏，勿用源码目录的 index.html 单独替换。公开分发须保留署名，原始说明提及的主视觉授权仍需由项目方核对。

## 新闻目录

首次内置 2025 年 7 月 1 日起的 16 篇精选新华网文章。时间为北京时间，来源按报道标示，含馆方供稿。仅保存标题、日期、时间、来源和文章网址，不转载正文。点击条目需联网。

定时任务使用 UTC 00:00，即北京时间 08:00，可能因平台负载延迟。公开仓库长期不活跃可能暂停定时任务。默认分支必须保留工作流。先尝试在 so.news.cn 搜索“三星堆”。如被阻断、改变版式、未返回直接链接等，不绕过限制，改为在新华网首页、四川、文化、科技频道对公开标题进行关键词检索。只收录 www.news.cn 和 sc.news.cn 有效原文，按题名或地址去重，保留最新 120 条，不保证全网完整。更新时读取上次 Pages 目录合并。定时任务失败保留线上版本。手动首次部署可退回包内目录。在线页面每次打开「三星堆考古新发现」读取同目录 research.json；文件双击版只显示打包时的快照。

本机复核可在项目根目录使用 Node.js 22、curl 和 Playwright。npm install --no-save --ignore-scripts playwright@1.56.1 后 npx playwright install chromium，执行 node tools/update.cjs。已安装 Chrome 可用 LOCAL_CHROME=1 node tools/update.cjs。需要重新核对种子时，可在空目录带 tools 副本执行 node tools/update.cjs --seed。完整源码版运行 node tools/site.cjs 会重新生成快照、单文件预览和 _site 网站文件。更换发布版时请将 _site/index.html 和 _site/research.json 一并复制到发布包根目录。
