# Count Us Down

一款貼近日常生活、支援深度自定義、100% 本機離線儲存的跨平台倒數日與每日便條 App（同時支援 **iOS** 與 **Android APK**）。

## 核心功能

- **專業倒數日／正數日引擎**：支援置頂焦點大卡、即時跳秒、一鍵切換顯示單位（天數／工作日／週+天／月+天／時間進度％／時分秒）、週期循環（每週／每月／每年）與階段里程碑清單。
- **每日便條（Daily Notes）**：七日快選列、一行速記輸入框、心情與狀態色標、標籤篩選、內嵌可勾選待辦清單，並自動顯示當天的倒數事件。
- **生活月曆視圖**：在同一張月曆上標記倒數日與每日便條，點選任意日期即可快速新增倒數或便條。
- **外觀自定義工作室**：內建 6 套主題色系（預設黑曜橘 `#FF6600`）、10 款點綴色＋自訂 `#HEX` 色碼、單卡專屬樣式（霧面／低調漸層／線框／翻頁數字）、字體風格（等寬終端／無襯線／襯線）、圓角風格、三種主畫面版型（卡片／雙欄網格／時間軸）與自訂生活分類。
- **100% 本機儲存**：資料以 `AsyncStorage` 儲存在裝置本機，免帳號、免伺服器，並內建一鍵 **JSON 匯出與匯入還原**。

## 本機開發與預覽

```bash
cd "/Users/wongty99/Desktop/Count Us Down"
npm install
npm start
```

啟動後可選擇：
- 用手機安裝 **Expo Go** 掃描終端機 QR Code（iOS / Android 即時預覽）
- 按 `i` 在本機 macOS Xcode iOS 模擬器開啟
- 按 `w` 在瀏覽器快速預覽介面

## 打包 Android APK 與 iOS

專案已內建 `eas.json`（`preview` profile 已設定 `android.buildType = "apk"`）：

```bash
# 安裝 EAS CLI（如尚未安裝）
npm install -g eas-cli
eas login

# 打包可直接安裝的 Android APK
npm run build:apk

# 打包 iOS（Ad-Hoc / TestFlight）
npm run build:ios
```

若要完全在本機編譯原生專案（不經由雲端 EAS）：

```bash
npx expo prebuild
# iOS: 用 Xcode 開啟 ios/ 資料夾編譯
# Android: cd android && ./gradlew assembleRelease
```
