# 复验手册

题面编号见 [brief/README.md](brief/README.md)。下面从原始五条验收要求追到实际输入、可观察结果和归档文件。目录缩写 F 表示 [evidence/fixed/](evidence/fixed/)，L 表示 [evidence/live/](evidence/live/)。每项均须满足对应条件。

## 工程与测试对应

|原条款 / 题面|测试号与前提|操作|通过阈值|证据路径|
|---|---|---|---|---|
|1 / R1、R6|E1，只有 starter 的空工作区|npm ci、npm run build，直接打开 index.html，点 E 和 H|能见初盘，最后定位到 H，0 步，盘面不变。移除其他工程仍独立|evidence/cross/starter.json、starter.png|
|1、2 / R1|E2，两个工程分别安装、构建|分别 npm run dev，打开地址，点 EH|1280×800、1440×900 双倍像素密度、1000×700 各 HTTP 200，起始版 0 步，参考版过关。成品另点下一关、暂停、重开|evidence/environment.log|
|2 / R2–R5|T1–T7，参考版从首屏进入指定关初盘|按下表执行，含反例|七组逐步匹配，错误末步必须失败，暂停输入无效|F/steps.jsonl、F/T1.png 至 F/T7.png|
|2、3 / R2、R5、R6|K1，实时时钟|npm run live，鼠标跑全套，keys 仅用方向键、空格、Enter|11 组通过，190 条记录，鼠标及键盘均到 win|L/summary.json、L/steps.jsonl、L/keys.png|
|3 / R5、R6|J1，参考工程及正确答卷|npm test，npm test -- --target ../answer|各退出 0，11 组、190 条操作记录、988 帧，firstDiff 为空|F/summary.json、evidence/correct/summary.json|
|3、4 / R4、R6|J2，错卷|npm run cross，或按下文手动换卷|错误子进程退出 1，T4 第 3 步首差，期望 win，实际 fail，父程序核对后退出 0|evidence/mutant/summary.json、T4.png、evidence/cross/cross.json|
|3、4 / R2–R5|A1，自主试玩|按 AGENT.md 走完三关，四项分别留图|4/4 即 100/100，任何一项失分即未通过|AGENT.md 的留图清单与空白表|
|4 / R3、R4|X1，第三关正常进入|npm run exhaustive，按 R 隔开每条序列|216 条恰好 2 胜，214 负，1520 次操作及观察全匹配|evidence/all/routes.jsonl、summary.json|
|4 / R2、R5|X2，第三关初盘|reverse 依次 DA、HG、GD，replay 复演 T3|reverse 与 T4、replay 与 T3 各自终局相同，受控模式帧号也相同|F/summary.json 中 repeat 及各 cases|
|4 / R3–R5|X3，第三关初盘|edges 测 Enter、盘外、格缝、选 B 后暂停和恢复、BB、M 两次、AD 后 CD/DG/DF，重开后走错解与正确解|无空白误触，暂停保留 B，音效开关复位，横提示禁止跨行、竖换和隔格。胜负后点格锁定，失败时 Enter 和 Esc 无效，胜负后 R 均还原|F/steps.jsonl 中 test 为 edges 的行|
|4 / R4|X4，算术独立校验|两行 1+4 与 3+2，再将第二行改为 3+1|前者相等，后者不等。此小样只验证算术，三关均以每行 15 为目标|solution/judge/oracle.mjs、F/summary.json 的 arithmetic|
|5 / R7|S1，保留原包与安装后的 solution|npm run audit，npm run verify|锁定 3 个工具，14 份许可原文相同，已列发布文件摘要一致，正卷记录等同参考版|SOURCES.md、licenses/、SHA256SUMS、evidence/environment.log|

## 固定时钟逐项阈值与实测

每一项都重新打开页面，从 0 帧开始。第 1 关初盘 492/317/856，提示竖。第 2 关初盘 136/857/492，提示横后竖。第 3 关初盘 916/837/452，提示竖、横、竖。下面的行和按上、中、下排列，列和按左、中、右排列。实测帧来自 F/steps.jsonl，只列 part 为 test 的步骤。过关准备动作另标为 setup，绝无写状态跳关。

|用例 / 题面|输入及完成帧|独立期望与实测相同|截图|
|---|---|---|---|
|T1 / R2、R4|第 1 关，帧 1 点 E，帧 2 点 H|选 E 仍 0 步，交换后 492/357/816，三行均 15，第 1 步 clear|[选格](evidence/fixed/T1-picked.png)、[过关](evidence/fixed/T1.png)|
|T2 / R3、R4|第 2 关，AB 帧 19，AD 帧 35|316/857/492，行和 10、20、15，提示切竖。再得 816/357/492，三行均 15，第 2 步 clear|[T2](evidence/fixed/T2.png)|
|T3 / R3、R4|第 3 关，AD 帧 52，DE 帧 68，EH 帧 84|初始行和 16、18、11。第一步 816/937/452，行和 15、19、11。第二步 816/397/452，行和仍 15、19、11。末步 816/357/492，三行均 15，第 3 步 win|[T3](evidence/fixed/T3.png)|
|T4 / R4|第 3 关，AD 帧 52，GH 帧 68，DG 帧 84|依次 816/937/452、816/937/542、816/537/942。三行均 15，列和 22、8、15，第 3 步 win|[T4](evidence/fixed/T4.png)|
|T5 / R4|第 3 关，AD 帧 52，DE 帧 68，DG 帧 84|终盘 816/497/352，行和 15、20、10，列和虽全 15 仍须第 3 步 fail|[T5](evidence/fixed/T5.png)|
|T6 / R3|第 3 关，AB 帧 52，AE 帧 54，AG 帧 56，AA 帧 58|分别方向错误、斜邻、隔格、同格，四次各自清空选择，保留 916/837/452、0 步、竖、play|[T6](evidence/fixed/T6.png)|
|T7 / R5|第 3 关，AD 帧 52，Esc 帧 67，D 和 E 帧 68 与 69，R 帧 70|暂停后仍为 816/937/452、1 步、横、paused，重开为 916/837/452、0 步、竖、play|[暂停](evidence/fixed/T7-paused.png)、[复位](evidence/fixed/T7.png)|

## 如何判卷

- 先在 solution 运行 `npm ci`、`npm run build`、`npx playwright install chromium`。每次换卷也要在 answer 运行 `npm ci`、`npm run build`。指定目标必须是沿用题面外壳的工程根，内含 index.html 和 build/game.js。
- [run.mjs](solution/judge/run.mjs) 仅通过本机 HTTP 公开这两个运行文件。浏览器视口 1280 × 800，像素比 1。鼠标点击格心，键盘通过 Playwright keyboard.press 输入。没有关卡选择后门、状态设置 API 或测试专用过关逻辑。独立的 [oracle.mjs](solution/judge/oracle.mjs) 持有期望表，不导入游戏规则。
- 固定模式只接管动画帧调度，首个回调时刻为 0，之后按 1000/60 毫秒递进。每次输入在下一帧检查，合法交换后再逐帧核对 14 帧，覆盖 12 帧位移。帧 17、50 的 Enter 分别开始第二、三关。T3、T4、T5 的判定帧为 84，截图取动画稳定后的帧 98。穷举模式每次输入只推进一帧，检验快速连续操作。正常时钟保留浏览器调度，在真实输入后等至少 5 帧，交换再等 14 帧，记录观察帧，不将机器速度作为条件。
- 对照 canvas 的 data-state 与实际 fillText 调用，核对棋盘、行列和、选择、步数、方向、阶段、键盘光标、音效开关、画布可见性，以及绘出的中文标题、步数和行列读数。数字本体由路径绘制，图形质量另看 PNG 和 Agent 试玩，不做像素级 OCR。自动程序面向按题补规则的答卷，未设计为对抗恶意伪造浏览器接口的安全沙箱。
- 每次的 reports/<运行名>/steps.jsonl 含点击坐标、frame、through、expected、actual、ok。frames.jsonl 保存逐帧核心字段。summary.json 的 cases 保留各组末次期望和实值，出错时顶层 firstDiff 表示首个差异所在步数，frame 表示帧号。缺文件、字段、记录、截图、断言失败或超时均非零退出。固定、正常、穷举总时限分别为 90、180、240 秒。
- 穷举把同一格对的两种点击顺序视为同一动作。竖对 AD、BE、CF、DG、EH、FI，横对 AB、BC、DE、EF、GH、HI。三步有 6 × 6 × 6 种。独立枚举与浏览器均只有 AD-DE-EH 和 AD-GH-DG 胜出。行和是唯一目标，列和不限。

## 手动反例与恢复

在临时副本中复制 starter 为 answer，只用 solution/src/rules.ts 替换 answer/src/rules.ts。先确认正确答卷退出 0。再仅在该副本中将 `const solved=rows(board).every(sum=>sum===15)` 改成以下一行。

```ts
const solved=rows(board).every(sum=>sum===15) && (state.level!==3 || board==='816357492')
```

在 answer 重新执行 `npm run build`，在 solution 执行 `npm test -- --target ../answer`。T1 至 T3 应通过，T4 第 3 步必须退出 1。[错卷画面](evidence/mutant/T4.png)可见三个行和都已达标却显示“步数用尽”。[摘要](evidence/mutant/summary.json)应有 test=T4、field=phase、firstDiff=3、frame=84、expected=win、actual=fail。若仍全绿，判卷程序不合格。还原该行并重新构建即可。也可直接运行 `npm run cross`，只操作自动创建的临时副本。

## Agent 百分制

|原始验收 / 测试|独立留图条件|原始分|折算分|
|---|---|---:|---:|
|2、3、4 / T1、T2|选择及合法换格计步，前两关均通过|1|25|
|2、3、4 / T6|四次非法输入各不计步且清选|1|25|
|2、3、4 / T3、T4、T5|两种末步成功，错误末步失败|1|25|
|2、3、4 / T7|暂停中点格无效，R 完整恢复|1|25|

每项全满足才得分。4 分即 100 分通过。详见 [独立操作手册](AGENT.md)。
