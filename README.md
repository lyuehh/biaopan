# Zepp OS 表盘集合

采用 npm workspaces。`watchfaces/*/` 下每个子目录都是一个独立的 Zeus 项目，有自己的 `app.json`、表盘入口、资源和 `dist/`。仓库根目录统一管理 Zeus CLI 版本和 `package-lock.json`。

## 表盘

| 工作区 | 表盘 | 目标设备 |
| --- | --- | --- |
| `field-gauge` | [野外仪表](watchfaces/field-gauge/README.md) | Amazfit T-Rex 3（480 × 480） |
| `meridian-dial` | [子午仪](watchfaces/meridian-dial/README.md) | Amazfit T-Rex 3（480 × 480） |
| `noir-silver` | [曜银](watchfaces/noir-silver/README.md) | Amazfit T-Rex 3（480 × 480） |

## 常用命令

在仓库根目录执行：

```sh
npm ci                            # 安装所有表盘的依赖
npm run build                     # 构建全部表盘
npm run build -w field-gauge       # 只构建指定表盘
npm run dev -w field-gauge         # 在已启动的对应机型模拟器中调试
npm run preview -w field-gauge     # 生成真机扫码预览
```

每次构建的 `.zab` 安装包在对应表盘的 `dist/` 中，不会与其他表盘混放。

## 新增表盘

1. 在 `watchfaces/<新名称>/` 放入新的 Zeus 表盘项目，也可复制 `field-gauge` 作为起点（跳过 `dist/` 和 `node_modules/`）。
2. 在新目录创建或修改 `package.json`，使用唯一的 `name`，保留 `build`、`dev`、`preview` 三个脚本，分别执行 `zeus build`、`zeus dev`、`zeus preview`。
3. 在 `app.json` 设置新表盘自己的 `appId`、显示名称（含 `i18n`）和目标设备，替换入口代码与素材。使用不同 `appId` 可以避免安装时覆盖已有表盘。
4. 回到根目录执行 `npm install` 更新共享锁文件，再运行 `npm run build -w <新名称>`。工作区会自动匹配，不必修改根构建脚本。
