# 方格密码盘 · 原生 Canvas 2D 解谜开发题

|原始验收条款|交付文件与复验命令|输入、阈值与边界|本版实测|
|---|---|---|---|
|1. 一道完整的「解谜闯关·浏览器原生 Canvas/WebGL」题：原始需求、起始工程/素材、运行环境、参考成品齐全。|[原题](brief/README.md)、[起始工程](starter/)、[成品](solution/)、两套 package-lock.json、.nvmrc。两工程分别执行 `npm ci`、`npm run build`、`npm run dev`。|两边均须首屏可见、HTTP 200。隔离 starter 后点 EH 只定位，成品点 EH 应过关。|[环境实测](evidence/environment.log)中每边 3 种视口均返回 200，起始版 0 步，参考版 1 步。另见[独立文件打开](evidence/cross/starter.png)。|
|2. 参考工程能在所述环境运行，游戏可玩、任务可验收。|[规则](solution/src/rules.ts)、[渲染](solution/src/draw.ts)。在 solution 装好 Chromium 后运行 `npm run live`。|鼠标走 EH → Enter → AB、AD → Enter → AD、GH、DG，另走纯键盘。末步正确先胜，错步用尽判负。暂停不可换格，R 必须复位。|[正常时钟](evidence/live/summary.json) 190 条观测全过。鼠标获胜，键盘也完成三关。T5 负，T7 恢复第三关 0 步。|
|3. 至少一种验收材料（可执行测试或 Agent 试玩含 rubric），两种更佳。|[验收程序](solution/judge/run.mjs)、[Agent 手册](AGENT.md)。在 solution 运行 `npm test`、`npm run cross`。|T1–T7 和扩展用例须全过，正确答卷退出 0，限定终盘的错卷须在 T4 退出 1。Agent 四项各 1 分，须 4/4。|[受控回放](evidence/fixed/summary.json) 11 组通过，190 条操作记录，988 帧。[换卷](evidence/cross/cross.json)符合预期。Agent 评分留给实际试玩者。|
|4. 每项验收对应原始需求，有明确达标条件。|[需求映射](ACCEPTANCE.md)、[独立期望](solution/judge/oracle.mjs)。在 solution 运行 `npm run exhaustive`、`npm run verify`。|第三关竖、横、竖，各 6 个无向相邻对。216 条路线恰好 2 胜，列和不等也须接受。非法配对须清选择、零消耗。|[穷举记录](evidence/all/routes.jsonl) 2 胜、214 负。T4 列和从左至右为 22、8、15，获胜。T6 四次非法操作均未计步。|
|5. 附工程与素材来源及授权说明。|[来源清单](SOURCES.md)、[授权](LICENSE)、[许可副本](licenses/)。在 solution 运行 `npm run audit`，用 `npm run verify` 复核原包。|两锁全部直接与间接条目必须有版本、来源、许可，副本与已安装文件完全一致。不得遗漏嵌入组件的声明。|[核验日志](evidence/environment.log)列出 3 个不同工具包、14 份逐字节一致的许可及声明。无外部运行时资源。|

![选中 E 后，高亮上下相邻的 B、H，右侧显示当前三行和](evidence/fixed/T1-picked.png)

## 先玩一局

桌面 Chromium 打开 [solution/index.html](solution/index.html) 即可离线游玩。首屏已开局。看左下发光的方向牌，依次点击相邻的两个数字，让右侧三个行和都变为 15。横换不改变当前行和，能给下一次竖换安排合适的数字。底部列和只供观察。

- 鼠标点格，或方向键移光标、空格点格。两次点击无需拖动。青色底是首选格，亮边提示合法邻居。
- Enter 进入下一关，Esc 暂停或继续，R 重开本关，M 开关音效。也可点左侧结算按钮或底栏按键。最终胜利会看到帆船归航。刷新页面重走三关。
- 只发题时复制 **brief/ 和 starter/**。答题者按 [题面](brief/README.md) 完成 [规则入口](starter/src/rules.ts)。评测方保留其余内容。两工程代码相互独立，均含预构建脚本。

## 从源代码重建

实测 macOS arm64，Node.js 22.22.3，npm 10.9.8，TypeScript 5.8.3，Playwright 1.66.0，Chromium 160.0.8195.19。需可写目录、本机回环端口、桌面 Chromium、中文系统字体、鼠标与键盘。初次安装需可访问 npm 和 Playwright 浏览器下载源，已有匹配缓存可复用。无账号、后端或线上资源需求。

从仓库根开两个终端，各运行一组。服务默认由系统分配端口，打印本机地址。停止服务用 Ctrl+C，改代码后重跑构建并刷新。

```sh
cd starter
npm ci
npm run build
npm run dev
```

```sh
cd solution
npm ci
npm run build
npm run dev
```

## 评测参考工程

以下命令从已安装、已构建的 solution 目录执行。验收程序自行启动和关闭本地服务，无须保留 dev 进程。每次回放会创建新的 `reports/<run>/`。如需核对发布包完整性，请在修改源码及文档前执行 verify。

```sh
npx playwright install chromium
npm test
npm run live
npm run exhaustive
npm run cross
npm run audit
npm run verify
```

|命令|检查内容|结果位置|
|---|---|---|
|`npm test`|按 60 Hz 逐帧放行 requestAnimationFrame，真鼠标点击、真键盘事件，比较每一帧|steps.jsonl、frames.jsonl、summary.json、各测试 PNG|
|`npm run live`|浏览器正常时钟，按操作采样，包含纯键盘全程|同上，帧号随机器负载变化|
|`npm run exhaustive`|从第三关初盘实跑全部 216 条路线，局间按 R|另有 routes.jsonl 和两张胜局截图|
|`npm run cross`|临时目录隔离起始版，构建正确与限制终盘的两份答卷，断言退出码和 T4 首差异|cross 目录含 starter.json、starter.png、cross.json，另有两个独立回放目录|
|`npm run audit`|两份锁文件及安装包许可副本核对|终端输出|
|`npm run verify`|比对 SHA256SUMS，检查归档步骤、帧、算术、正反例与穷举结果|终端输出，新增的本地报告不纳入原包摘要|

## 换卷

把答卷放在与 solution 同级的 answer。保留起始工程画布、输入和快照接口。仅对可信的本地工程运行安装与构建。两边都先构建，避免测试旧产物。

```sh
cd answer
npm ci
npm run build
cd ../solution
npm test
npm test -- --target ../answer
```

正确答卷两次都应退出 0。按 [反例说明](ACCEPTANCE.md) 将第三关故意限制为一种答案后重建并重跑，预期退出 1。自动化不会覆盖已有的 answer。归档证据精选自实跑，原始运行目录名只作追溯，参见 [证据索引](evidence/README.md) 和 [迭代及试玩记录](DEVELOPMENT.md)。
