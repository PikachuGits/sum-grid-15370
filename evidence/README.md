# 实测证据

以下均来自本地真实 Chromium 的 Playwright 操作。每组保留原始 JSON 日志，图片精选自对应运行。完整截图集可复跑生成。路径中的 reports 名称对应当次运行，归档按用途重命名目录。日志不包含玩家资料。

|位置|来源与解读|
|---|---|
|[environment.log](environment.log)|两工程分别安装、构建、启动，三种窗口和像素比的 EH 实测，另含成品界面按钮、许可核验。打印的本机端口只对当次运行有效。|
|[fixed/](fixed/)|npm test 的 [终端输出](fixed/console.log)、[逐次期望与实值](fixed/steps.jsonl)、[逐帧记录](fixed/frames.jsonl)、[摘要](fixed/summary.json)。T1-start 为初盘，T1-picked 为选中 E，T7-paused 为暂停。T1 至 T7 为各项终态。|
|[live/](live/)|正常时钟。键鼠路线及纯键盘路线见 [操作记录](live/steps.jsonl)，[T4](live/T4.png) 和 [keys](live/keys.png) 分别为两种输入的结局。|
|[all/](all/)|浏览器穷举 216 局，按 R 隔开，查看 [每条路线](all/routes.jsonl) 与 [摘要](all/summary.json)。|
|[cross/](cross/)|starter 独立目录运行，见 [点击记录](cross/starter.json) 和 [定位画面](cross/starter.png)。[换卷对比](cross/cross.json) 保存两次运行名及退出码。|
|[correct/](correct/)|隔离 starter 只替换规则后的正确答卷。与 fixed 的两份 JSONL 逐字节一致。|
|[mutant/](mutant/)|故意限制第三关只认第一种答案。见 [首差](mutant/summary.json)、[轨迹](mutant/steps.jsonl) 和 [矛盾画面](mutant/T4.png)。此处的失败是检验判卷能力的预期结果。|

steps.jsonl 每行一项，open 也记一条。test 是测试号，part 区分进关准备 setup 和正式输入 test。click 是画布逻辑坐标，横坐标在前，纵坐标在后。frame 为观察帧，through 为本操作最后一个观察帧。expected 与 actual 分别为期望与实值。rows 从上到下，columns 从左到右。steps 是当前关已用步数，hint 是下一次方向，selected 是已选字母，focus 是键盘光标。display 保存来自画布绘制调用的步数文字、行列数字和可见性，title 为画布大标题。ok 表示本次比对结果。

frames.jsonl 的 idle 表示无新输入的观察帧。固定模式每帧检查，正常时钟每次操作采样。summary.json 的 firstDiff 是首差步数，成功时为空。step 计数在切关、重开后归零，帧号只在重新打开页面时归零。
