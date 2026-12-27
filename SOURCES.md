# 来源、版本与授权

## 原创部分

本题以 Tide Dial contributors 为项目署名，版本 1.0.0。交付人使用 OpenAI Codex 辅助制作 TypeScript 源码、关卡、测试、文档、原创图形、短音效和本地试玩证据。项目原创部分采用 [MIT](LICENSE)，明确允许 AI 模型训练、评测、复制、改写、加工、再发布和商业使用，分发时保留版权及许可文本。题目给定的原始需求与条款按任务用途随题引用，原有权利归提供方。第三方声明保持原许可。

- 画面完全由本题代码生成。海图、黄铜表盘、灯塔、帆船、波浪与烟花使用 Canvas 绘制。格内 1 至 9 为独立矢量字形。菜单及辅助文字调用设备已有字体，不随包分发字体文件。界面插画未使用图库、商标或外部图像生成服务。
- 音效为 Web Audio 实时生成的短时碰撞、滑动和锁扣声。没有旋律、音乐、音频采样、外部音源或音频文件。
- 关卡与操作序列为本题设计。规则无随机分支。地图纹理、星点和瓷面颗粒分别用固定初值 15370、1150、963 生成。日志和截图仅有本地模拟操作，不采集玩家信息。无生产记录、账号、凭据、遥测或远程请求。第三方许可中保留上游公开署名。
- 编译器、测试工具、Node.js、npm、Chromium 和系统字体不嵌入游戏运行文件。Node.js 22.22.3、npm 10.9.8 和 Chromium 160.0.8195.19 为复验环境，未打包其二进制。两套 build/game.js 来自本工程的五个 TS 文件，未引入工具库运行时代码。

## 锁文件核验

|依赖与作者|版本|关系|上游与分发源|授权及随附材料|
|---|---|---|---|---|
|TypeScript，Microsoft Corp.|5.8.3|starter 和 solution 的直接开发依赖|[源码](https://github.com/microsoft/TypeScript) · [锁定包](https://registry.npmjs.org/typescript/-/typescript-5.8.3.tgz)|[Apache-2.0](licenses/typescript/LICENSE.txt)、第三方声明|
|Playwright，Microsoft Corporation|1.66.0|solution 直接测试依赖|[源码](https://github.com/microsoft/playwright) · [锁定包](https://registry.npmjs.org/playwright/-/playwright-1.66.0.tgz)|[Apache-2.0](licenses/playwright/LICENSE)、NOTICE、第三方声明及 3 份内嵌许可|
|playwright-core，Microsoft Corporation|1.66.0|solution 经 Playwright 间接引入|[源码](https://github.com/microsoft/playwright) · [锁定包](https://registry.npmjs.org/playwright-core/-/playwright-core-1.66.0.tgz)|[Apache-2.0](licenses/playwright-core/LICENSE)、NOTICE、第三方声明及 3 份内嵌许可|

两份 package-lock.json 保存来源和 SHA-512 完整性值。安装后在 solution 运行 `npm run audit`，逐项核对名称、版本、分发源、直接和间接关系及 14 份许可证和声明原文。Playwright 随包提供的 .LICENSE 列出了构建时内嵌组件及其独立许可证，含 WebP 相关的 libwebp 和 Emscripten 声明。审阅这些组件请按原始声明，不对第三方内容重新授权。

## 逐文件清单

每行的“项目”即上文项目署名。判卷用例、截图和日志的来源均可通过 [复验手册](ACCEPTANCE.md) 重现。SHA256SUMS 为除其自身以外的全部发布文件提供逐文件校验值。版本号为该文件所属项目或上游软件包的版本。

|文件|作者 / 版本|来源与生成方式|许可|
|---|---|---|---|
|[.gitattributes](.gitattributes)|项目 / 1.0.0|保持原文与证据字节|MIT|
|[.gitignore](.gitignore)|项目 / 1.0.0|本题目录排除规则|MIT|
|[.nvmrc](.nvmrc)|项目 / 1.0.0|实测 Node 版本固定值|MIT|
|[ACCEPTANCE.md](ACCEPTANCE.md)|项目 / 1.0.0|本题需求与可复验阈值|MIT|
|[AGENT.md](AGENT.md)|项目 / 1.0.0|本题独立操作与评分方案|MIT|
|[DEVELOPMENT.md](DEVELOPMENT.md)|项目 / 1.0.0|本地迭代及截图复看|MIT|
|[LICENSE](LICENSE)|项目 / 1.0.0|项目授权及标准 MIT 文本|MIT|
|[README.md](README.md)|题面提供方、项目 / 1.0.0|给定五条原文及本题实测|原文随题引用，原创 MIT|
|[SHA256SUMS](SHA256SUMS)|项目 / 1.0.0|本包文件逐一计算 SHA-256|MIT|
|[SOURCES.md](SOURCES.md)|项目 / 1.0.0|人工可读的文件来源清单|MIT|
|[brief/README.md](brief/README.md)|题面提供方、项目 / 1.0.0|给定原始需求与项目补充说明|原文随题引用，原创 MIT|
|[evidence/README.md](evidence/README.md)|项目 / 1.0.0|本题说明与本地实测|MIT|
|[evidence/all/frames.jsonl](evidence/all/frames.jsonl)|项目 / 1.0.0|全路线回放，本地程序输出|MIT|
|[evidence/all/routes.jsonl](evidence/all/routes.jsonl)|项目 / 1.0.0|全路线回放，本地程序输出|MIT|
|[evidence/all/steps.jsonl](evidence/all/steps.jsonl)|项目 / 1.0.0|全路线回放，本地程序输出|MIT|
|[evidence/all/summary.json](evidence/all/summary.json)|项目 / 1.0.0|全路线回放，本地程序输出|MIT|
|[evidence/correct/frames.jsonl](evidence/correct/frames.jsonl)|项目 / 1.0.0|正确答卷回放，本地程序输出|MIT|
|[evidence/correct/steps.jsonl](evidence/correct/steps.jsonl)|项目 / 1.0.0|正确答卷回放，本地程序输出|MIT|
|[evidence/correct/summary.json](evidence/correct/summary.json)|项目 / 1.0.0|正确答卷回放，本地程序输出|MIT|
|[evidence/cross/cross.json](evidence/cross/cross.json)|项目 / 1.0.0|换卷及起始版实测，本地程序输出|MIT|
|[evidence/cross/starter.json](evidence/cross/starter.json)|项目 / 1.0.0|换卷及起始版实测，本地程序输出|MIT|
|[evidence/cross/starter.png](evidence/cross/starter.png)|项目 / 1.0.0|换卷及起始版实测，Chromium 画布截图|MIT|
|[evidence/environment.log](evidence/environment.log)|项目 / 1.0.0|npm 和开发服务实测，本地程序输出|MIT|
|[evidence/fixed/T1-picked.png](evidence/fixed/T1-picked.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T1-start.png](evidence/fixed/T1-start.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T1.png](evidence/fixed/T1.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T2.png](evidence/fixed/T2.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T3.png](evidence/fixed/T3.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T4.png](evidence/fixed/T4.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T5.png](evidence/fixed/T5.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T6.png](evidence/fixed/T6.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T7-paused.png](evidence/fixed/T7-paused.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/T7.png](evidence/fixed/T7.png)|项目 / 1.0.0|受控浏览器回放，Chromium 画布截图|MIT|
|[evidence/fixed/console.log](evidence/fixed/console.log)|项目 / 1.0.0|受控浏览器回放，本地程序输出|MIT|
|[evidence/fixed/frames.jsonl](evidence/fixed/frames.jsonl)|项目 / 1.0.0|受控浏览器回放，本地程序输出|MIT|
|[evidence/fixed/steps.jsonl](evidence/fixed/steps.jsonl)|项目 / 1.0.0|受控浏览器回放，本地程序输出|MIT|
|[evidence/fixed/summary.json](evidence/fixed/summary.json)|项目 / 1.0.0|受控浏览器回放，本地程序输出|MIT|
|[evidence/live/T4.png](evidence/live/T4.png)|项目 / 1.0.0|正常时钟回放，Chromium 画布截图|MIT|
|[evidence/live/frames.jsonl](evidence/live/frames.jsonl)|项目 / 1.0.0|正常时钟回放，本地程序输出|MIT|
|[evidence/live/keys.png](evidence/live/keys.png)|项目 / 1.0.0|正常时钟回放，Chromium 画布截图|MIT|
|[evidence/live/steps.jsonl](evidence/live/steps.jsonl)|项目 / 1.0.0|正常时钟回放，本地程序输出|MIT|
|[evidence/live/summary.json](evidence/live/summary.json)|项目 / 1.0.0|正常时钟回放，本地程序输出|MIT|
|[evidence/mutant/T4.png](evidence/mutant/T4.png)|项目 / 1.0.0|单终盘错卷回放，Chromium 画布截图|MIT|
|[evidence/mutant/frames.jsonl](evidence/mutant/frames.jsonl)|项目 / 1.0.0|单终盘错卷回放，本地程序输出|MIT|
|[evidence/mutant/steps.jsonl](evidence/mutant/steps.jsonl)|项目 / 1.0.0|单终盘错卷回放，本地程序输出|MIT|
|[evidence/mutant/summary.json](evidence/mutant/summary.json)|项目 / 1.0.0|单终盘错卷回放，本地程序输出|MIT|
|[licenses/playwright-core/LICENSE](licenses/playwright-core/LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|Apache-2.0|
|[licenses/playwright-core/NOTICE](licenses/playwright-core/NOTICE)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright-core/ThirdPartyNotices.txt](licenses/playwright-core/ThirdPartyNotices.txt)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright-core/lib/serverRegistry.js.LICENSE](licenses/playwright-core/lib/serverRegistry.js.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright-core/lib/utilsBundle.js.LICENSE](licenses/playwright-core/lib/utilsBundle.js.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright-core/lib/webp_codec.LICENSE](licenses/playwright-core/lib/webp_codec.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright-core 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright/LICENSE](licenses/playwright/LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|Apache-2.0|
|[licenses/playwright/NOTICE](licenses/playwright/NOTICE)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright/ThirdPartyNotices.txt](licenses/playwright/ThirdPartyNotices.txt)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright/lib/matchers/expect.js.LICENSE](licenses/playwright/lib/matchers/expect.js.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright/lib/transform/babelBundle.js.LICENSE](licenses/playwright/lib/transform/babelBundle.js.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|上游原文所列条款|
|[licenses/playwright/lib/transform/esmLoader.js.LICENSE](licenses/playwright/lib/transform/esmLoader.js.LICENSE)|Microsoft 及所列权利人 / 1.66.0|playwright 安装包内同相对路径原文|上游原文所列条款|
|[licenses/typescript/LICENSE.txt](licenses/typescript/LICENSE.txt)|Microsoft 及所列权利人 / 5.8.3|typescript 安装包内同相对路径原文|Apache-2.0|
|[licenses/typescript/ThirdPartyNoticeText.txt](licenses/typescript/ThirdPartyNoticeText.txt)|Microsoft 及所列权利人 / 5.8.3|typescript 安装包内同相对路径原文|上游原文所列条款|
|[solution/LICENSE](solution/LICENSE)|项目 / 1.0.0|项目授权及标准 MIT 文本|MIT|
|[solution/build/game.js](solution/build/game.js)|项目 / 1.0.0|同目录工程 src 下五个文件经 tsc 生成|MIT|
|[solution/index.html](solution/index.html)|项目 / 1.0.0|本题本地运行页面|MIT|
|[solution/judge/audit.mjs](solution/judge/audit.mjs)|项目 / 1.0.0|两套清单及许可核对|MIT|
|[solution/judge/cross.mjs](solution/judge/cross.mjs)|项目 / 1.0.0|本题分发模拟与错卷实验|MIT|
|[solution/judge/oracle.mjs](solution/judge/oracle.mjs)|项目 / 1.0.0|独立期望表、算术与穷举|MIT|
|[solution/judge/run.mjs](solution/judge/run.mjs)|项目 / 1.0.0|浏览器输入回放与逐帧比对|MIT|
|[solution/judge/verify.mjs](solution/judge/verify.mjs)|项目 / 1.0.0|本题归档文件和日志校验|MIT|
|[solution/package-lock.json](solution/package-lock.json)|项目 / 1.0.0|npm 10.9.8 根据项目清单和 npm registry 生成|MIT|
|[solution/package.json](solution/package.json)|项目 / 1.0.0|项目命令及依赖声明|MIT|
|[solution/serve.mjs](solution/serve.mjs)|项目 / 1.0.0|本题静态服务，调用 Node 标准库|MIT|
|[solution/src/art.ts](solution/src/art.ts)|项目 / 1.0.0|本题原创场景与机关外壳路径|MIT|
|[solution/src/draw.ts](solution/src/draw.ts)|项目 / 1.0.0|本题原创数字字形、盘面和反馈|MIT|
|[solution/src/levels.ts](solution/src/levels.ts)|项目 / 1.0.0|本题关卡与状态结构|MIT|
|[solution/src/main.ts](solution/src/main.ts)|项目 / 1.0.0|键鼠、计时、观测、合成音效|MIT|
|[solution/src/rules.ts](solution/src/rules.ts)|项目 / 1.0.0|本题完整规则|MIT|
|[solution/tsconfig.json](solution/tsconfig.json)|项目 / 1.0.0|本题 TypeScript 构建配置|MIT|
|[starter/LICENSE](starter/LICENSE)|项目 / 1.0.0|项目授权及标准 MIT 文本|MIT|
|[starter/build/game.js](starter/build/game.js)|项目 / 1.0.0|同目录工程 src 下五个文件经 tsc 生成|MIT|
|[starter/index.html](starter/index.html)|项目 / 1.0.0|本题本地运行页面|MIT|
|[starter/package-lock.json](starter/package-lock.json)|项目 / 1.0.0|npm 10.9.8 根据项目清单和 npm registry 生成|MIT|
|[starter/package.json](starter/package.json)|项目 / 1.0.0|项目命令及依赖声明|MIT|
|[starter/serve.mjs](starter/serve.mjs)|项目 / 1.0.0|本题静态服务，调用 Node 标准库|MIT|
|[starter/src/art.ts](starter/src/art.ts)|项目 / 1.0.0|本题原创场景与机关外壳路径|MIT|
|[starter/src/draw.ts](starter/src/draw.ts)|项目 / 1.0.0|本题原创数字字形、盘面和反馈|MIT|
|[starter/src/levels.ts](starter/src/levels.ts)|项目 / 1.0.0|本题关卡与状态结构|MIT|
|[starter/src/main.ts](starter/src/main.ts)|项目 / 1.0.0|键鼠、计时、观测、合成音效|MIT|
|[starter/src/rules.ts](starter/src/rules.ts)|项目 / 1.0.0|未完成的规则入口|MIT|
|[starter/tsconfig.json](starter/tsconfig.json)|项目 / 1.0.0|本题 TypeScript 构建配置|MIT|
