# 野外仪表 · Field Gauge

2.4 版适配 Amazfit T-Rex 3（480 × 480）。亮屏显示时分秒，息屏仅显示原位置的时分；沿用原应用 ID，可覆盖预览旧版。

上区显示天气图标、当前温度、低温～高温、风力、湿度、海拔和气压；中区显示日期与运动量。下区的太阳与月亮两行均为左升右落，时间为设备当地时间。风力使用系统等级（WIND），不是 km/h。天气图按系统索引 0～28 编号，月相由系统驱动 30 张等尺寸切图。

顶部 `DAY` 表示今天是全年中的第几天，下方横线将它与天气区隔开。右下角 `STEP GOAL` 是当天步数与手表步数目标的百分比，超额时可超过 100%，目标未设置或读数不可用时显示 `--`。

心率左侧的人体加闪电表示身体电量，绑定 `BIO_CHARGE`（API 4.2 起，视固件支持），不支持时显示 `--`，不以 PAI 分数替代。顶部将当天日序 `DAY` 和全年天数 `TOTAL` 放在状态点两侧；底部将手表电池标识 `PWR` 和百分比分放在离线语音预留区两侧。

![外观预览：使用示例数据，并非设备实测](preview.png)

**数据边界**：天气图标、温度、日月升落和 HRV 均由系统表盘控件提供。无有效缓存、当天没有对应天文事件或固件不提供读数时，可能显示 `--` 或空值。若天气或日月时间不全，可先在 Zepp App 同步天气城市，再打开手表自带的天气和日月应用核对。预览图使用示例值，不会写入手表。其他传感器在亮屏时每 30 秒读取，息屏时停止轮询。

## 运行

在仓库根目录执行，使用所有表盘共享的 Zeus CLI：

```sh
npm ci
npm run build -w field-gauge
```

构建产物在 `watchfaces/field-gauge/dist/`。已装好依赖时，可跳过 `npm ci`。

- **模拟器**：启动 [Zepp OS 模拟器](https://docs.zepp.com/zh-cn/docs/guides/tools/simulator/)，选择并启动 T-Rex 3，再执行 `npm run dev -w field-gauge`。可用 `npx zeus status` 检查是否连接。
- **真机**：手机 Zepp App 绑定 T-Rex 3 并开启开发者模式。执行 `npm run preview -w field-gauge -- --target t-rex-3`，按提示登录后，用 Zepp App 设备页的开发者模式扫描新生成的二维码。

## 修改

`watchface/layout.mjs` 定义共用的数据格坐标，`watchface/index.js` 绑定设备数据，`tools/artwork.mjs` 用 SVG 和 sharp 生成刻线、图标、数字及预览。修改布局或美术后，先执行 `npm run artwork -w field-gauge`，再构建；不需要 ImageMagick。

## 规范验证

依据[官方表盘规范](https://docs.zepp.com/zh-cn/docs/watchface/specification/)，预览使用 02/08、10:09:36、8670 步、5.30 km、280 kcal、心率 86、电量 75% 等示例值；日出、日落示例均为 06:30，不影响真机取数。安装包缩略图为 324 × 324。运行时距离按系统设置显示 km 或 mi，并随数值调整小数位；高低温保留度数符号，当前温度标明 °C 或 °F。

重新生成素材后运行 `npm run check:spec -w field-gauge`，可检查图集及预览尺寸、预览图圆屏边缘与上下预留区、距离进位边界，并遍历 1,440 个时分组合，以非透明且非黑的像素核对息屏亮起面积不超过圆屏的 10%。此检查不能代替设备固件、温标切换或真实系统浮层的真机验证。

[官方 CLI 指南](https://docs.zepp.com/zh-cn/docs/guides/tools/cli/overview/)
