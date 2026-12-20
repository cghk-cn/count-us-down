#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-1.0.0}"
TAG="v${VERSION}"
REPO_NAME="count-us-down"
APK_PATH="${2:-}"

echo "==> 1. 檢查 GitHub 登入狀態..."
if ! gh auth status >/dev/null 2>&1; then
  echo "尚未登入 GitHub，啟動 gh auth login..."
  gh auth login
fi

GH_USER="$(gh api user --jq .login)"
echo "已登入 GitHub 帳號: ${GH_USER}"

echo "==> 2. 同步檢查更新倉庫設定 (${GH_USER}/${REPO_NAME}) 與版本號 (${VERSION})..."
node -e "
const fs = require('fs');
const updaterPath = 'src/utils/updater.ts';
let content = fs.readFileSync(updaterPath, 'utf8');
content = content.replace(/export const APP_VERSION = '.*?';/, \"export const APP_VERSION = '${VERSION}';\");
content = content.replace(/export const GITHUB_OWNER = '.*?';/, \"export const GITHUB_OWNER = '${GH_USER}';\");
content = content.replace(/export const GITHUB_REPO = '.*?';/, \"export const GITHUB_REPO = '${REPO_NAME}';\");
fs.writeFileSync(updaterPath, content);

const appJsonPath = 'app.json';
const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
appJson.expo.version = '${VERSION}';
fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');
"

if ! git diff --quiet -- src/utils/updater.ts app.json; then
  git add src/utils/updater.ts app.json
  git commit -m "chore: prepare release ${TAG} for ${GH_USER}/${REPO_NAME}"
fi
git tag -f "${TAG}"

echo "==> 3. 建立或連接公開 GitHub 倉庫 (${GH_USER}/${REPO_NAME})..."
if ! gh repo view "${GH_USER}/${REPO_NAME}" >/dev/null 2>&1; then
  gh repo create "${REPO_NAME}" --public --source=. --remote=origin --push
else
  if ! git remote get-url origin >/dev/null 2>&1; then
    git remote add origin "https://github.com/${GH_USER}/${REPO_NAME}.git"
  fi
  git push -u origin main
fi
git push origin "${TAG}" --force

if [ -z "${APK_PATH}" ]; then
  echo "==> 4. 雲端編譯最新版 Android APK (EAS Build)..."
  BUILD_JSON="$(EAS_SKIP_AUTO_FINGERPRINT=1 npx eas-cli build -p android --profile preview --non-interactive --json)"
  APK_URL="$(node -e "
    const raw = process.argv[1];
    const parsed = JSON.parse(raw);
    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    const url = item?.artifacts?.buildUrl || item?.artifacts?.applicationArchiveUrl || '';
    if (!url) process.exit(1);
    console.log(url);
  " "${BUILD_JSON}")"
  APK_PATH="CountUsDown-${TAG}.apk"
  echo "==> 下載 APK 至 ${APK_PATH}..."
  curl -L --fail -o "${APK_PATH}" "${APK_URL}"
fi

echo "==> 5. 發佈 GitHub Release (${TAG}) 並附上 APK..."
NOTES="Count Us Down ${TAG}

### 主要功能
- 極簡無邊框倒數日／日期管理（支援置頂、循環、備註預覽）
- 七套極簡美學風格（日系無印、韓系奶油、綠色清新、寧靜海、淡粉紅、霓虹 NEON、極簡黑白）與思源宋體
- 每日便條與自動伸縮長度便條圖片分享
- 1:1 倒數卡片圖片分享（支援外框背景圖、日曆底圖、橫向拖動色譜字體顏色）
- 保存／分享改為右下角兩個圓形符號按鈕，保存直接存入相簿
- 循環垂直日期輪盤、本地提醒、觸感震動開關、31 日動態日期 App 圖標
- 動態圖標改為每日 0 點排程更新，避免每日首次開啟時閃退
- 100% 本機儲存、JSON 備份還原與 App 內 GitHub 檢查更新"

if gh release view "${TAG}" --repo "${GH_USER}/${REPO_NAME}" >/dev/null 2>&1; then
  gh release upload "${TAG}" "${APK_PATH}" --clobber --repo "${GH_USER}/${REPO_NAME}"
else
  gh release create "${TAG}" "${APK_PATH}" \
    --repo "${GH_USER}/${REPO_NAME}" \
    --title "Count Us Down ${TAG}" \
    --notes "${NOTES}"
fi

echo "✅ 發佈完成：https://github.com/${GH_USER}/${REPO_NAME}/releases/tag/${TAG}"
