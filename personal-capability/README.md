# 个人能力与工程实践主页

公开入口为 https://advance-technology-of-business-ai-lab.github.io/portfolio/landscape/ 。

页面默认中文。按真实工程项目重新组织内容，使用附件 ZIP 与 HTML 中的 Foogle、Pocket 和 Vantage 项目说明、系统架构、验证记录及执行步骤。参考材料的暖白底色、细分隔线与低饱和配色用于视觉设计。

## 编辑入口

- index.html 包含个人介绍、项目直达导航、三个项目的架构与验证说明、跨项目协同记录及四组技术领域。
- resume.html 为基于现有项目材料整理的中文简历，支持浏览器打印与保存 PDF。
- style.css 管理桌面、手机和打印排版。
- site.js 仅增强旧链接兼容与打印操作。
- assets/foogle-call-graph.png 和 pocket-offline-flow.png 来自用户附件。
- assets/vantage-workbench.png 为 2026-12-21 截取的 Vantage 公开合成数据演示。
- assets/capability-cn.ttf 为页面中文字符的轻量自托管字体，采用 Noto Sans SC 常规字重子集，授权见 assets/OFL.txt。

正文、项目说明、技术领域和简历直接包含在 HTML 中。顶部始终提供“返回作品集”、Foogle、Pocket、Vantage 与个人简历链接，使用当前标签页正常跳转，支持浏览器返回。

四组技术领域保留原有十三个领域的 172 个技术名称。工程验证和持续研究分别在具体项目说明中标注，简历不填充附件中缺乏验证的雇佣经历或学历凭据。

提交到 main 后，仓库根目录 .github/workflows/deploy.yml 校验脚本并部署静态页面。三个项目演示入口及旧静态图片导出链接继续可用。
