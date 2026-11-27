# Count Us Down

一款極簡、貼近日常生活、100% 本機離線儲存的跨平台倒數日與每日便條 App（支援 **iOS** 與 **Android APK**）。

## 核心功能

- **極簡倒數日／正數日**：仿經典「倒數日」置頂大字＋清爽列表，支援重複週期（每週／每月／每年）、工作日計算與分類篩選。
- **每日便條（Daily Notes）**：七日快選列、垂直日期輪盤跳轉、一行速記，以及一鍵生成 **1:1 便條卡片圖片** 保存／分享。
- **卡片高度自定義與 1:1 存圖分享**：
  - 支援分別上傳並裁剪 **外框背景圖** 與 **日曆卡片底圖**（取代原本的日曆底片）。
  - 橫向可拖動連續色譜＋獨立純白／純黑快選，自訂倒數數字與日期字體顏色。
  - 一鍵匯出包含背景的 **1:1 正方形 PNG 圖片** 保存或分享。
- **五套極簡美學風格＋三語切換**：日系無印、韓系奶油、綠色清新、霓虹（NEON）、極簡黑白；統一採用思源宋體（`Noto Serif SC`，NEON 為粗黑體），支援字體大小（小／中／大）與 **繁體中文 / 简体中文 / English** 即時切換。
- **31 日動態 App 圖標**：自動對應手機日期（1–31 號）更換桌面 App 圖標。
- **本地提醒與觸感設定**：支援總通知開關、單項提醒（當天 `HH:MM` 時間輪盤／到期前自訂天數）與觸感震動回饋開關。
- **100% 本機離線儲存**：使用 `AsyncStorage` 儲存於本機，支援一鍵匯出／匯入 JSON 備份與清空資料。

## 本機開發

```bash
npm install
npx expo start -c --tunnel
```

## 打包 Android APK / iOS

```bash
# Android APK（免 Google Play 開發者帳號）
npx eas-cli build -p android --profile preview

# iOS 模擬器版
npx eas-cli build -p ios --profile ios-simulator

# iOS 實體機版（需 Apple Developer 帳號）
npx eas-cli build -p ios --profile preview
```
