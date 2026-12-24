# Zepp OS 表盘仓库开发约定

适用于根目录及 `watchfaces/*/`。涉及表盘设计、实现、适配或验收时，先读[表盘规范 skill](.agents/skills/zepp-watchface-spec/SKILL.md)，再读目标表盘的 `README.md`、`app.json`、`package.json`。配置以当前文件为准，不从旧二维码、包名或聊天记录推断。

## 选择工作区与设备

- 一款表盘一个 npm workspace。根目录共享 Zeus CLI 和 `package-lock.json`；不要给子包另装一套 CLI 或创建独立锁文件。
- 新建 `watchfaces/<slug>/` 时使用唯一包名和自己的 `appId`，补齐 `build`、`dev`、`preview`，更新根 README 表格，在根目录执行 `npm install` 更新锁文件。不要复制 `dist/` 或 `node_modules/`。
- 更新已有表盘时保留用户设置的 `appId`。发布新版同步更新 `app.version.code`、`app.version.name` 与子包版本；改显示名时也更新 `i18n`。设备要按实际型号、`deviceSource`、API 级别和屏幕规格适配，不因分辨率相同就复用机型配置。

## 默认语言

- 每次新建表盘，默认在**同一个安装包**内提供简体中文（`zh-CN`）和英文（`en-US`），无需用户另行指定。按手表系统语言选择盘面；默认不制作繁体中文版，繁体中文及其他未支持的语言回退到英文。
- 双语不仅指 `app.json` 的显示名，还包括所有可见文字和含字图片：指标、日期与星期、提示，以及背景、天气图集和息屏上的文字。无文字且含义相同的指针、刻度、图标可以共用。修改上述内容时同步更新两种语言。
- 交付前分别查看中英文原尺寸预览，检查长文本是否裁切，并同步生成两种语言的包内缩略图及需要交付的高清图。可参考[曜银的双语实现](watchfaces/noir-silver/README.md)。

## 在哪里改

以[野外仪表](watchfaces/field-gauge/README.md)为实现样例，不把它的尺寸或功能集当作所有表盘的要求。

| 变更 | 优先修改 | 同步核对 |
| --- | --- | --- |
| 数据格、字体位置 | `watchface/layout.mjs` | 运行时与预览共用坐标；移动格子也移动热区 |
| 系统取数、刷新、AOD | `watchface/index.js`、`watchface/spec.mjs` | 权限、空值、单位、退到后台后的清理 |
| 点击跳转 | `watchface/shortcuts.mjs` | 路由常量、固件差异、热区与系统手势 |
| 图标、字形、背景和示例图 | `tools/artwork.mjs` | 重新生成 `assets/<target>/` 与预览；不要只改生成的 PNG |
| 规则与回归 | `tools/check-spec.mjs` | 新布局、新指标或新目标要有对应断言 |

`resource/` 是设计参考，不是打包目录。保持示例数据与设备取数分离；无有效读数时显示 `--`，不把 PAI 当成身体电量，也不把风力等级标成 km/h。

## 验证与交付

在根目录执行。以下为 `field-gauge` 的实际命令；其他工作区先检查自己的 scripts 和 target。

```sh
npm ci                                      # 首次安装或按锁文件重装
npm run artwork -w field-gauge              # 布局、美术或热区切图有变时
npm run check:spec -w field-gauge
npm run build -w field-gauge
npm run preview -w field-gauge -- --target t-rex-3
```

共享工具变更再运行 `npm run build` 验证所有表盘。模拟器调试用 `npm run dev -w field-gauge`；真机扫码不依赖模拟器。Zepp App 在已绑定手表的设备页进入开发者模式，扫描本次生成的码。换目标、换 `appId` 或改包后都要生成新码。

交付时指向当前表盘的 `dist/` 产物或预览图，分别说明已做的静态检查、构建、二维码生成及真机验证。只改文档不必重建安装包。未在手表上验证的系统跳转、天气缓存、息屏或浮层效果不要写成“已通过”。
