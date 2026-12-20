import { LanguageCode } from '../types';
import { parseLocalDate } from '../utils/dateEngine';

export interface Translations {
  appName: string;
  tabCountdown: string;
  tabNotes: string;
  tabSettings: string;

  daysLeftPrefix: string;
  daysPassedPrefix: string;
  todayLabel: string;
  dayUnit: string;
  daysUnit: string;
  monthUnit: string;
  monthsUnit: string;
  yearUnit: string;
  yearsUnit: string;
  targetDateLabel: string;
  pinnedTag: string;
  allCategory: string;
  emptyCountdown: string;
  addCountdown: string;
  editCountdown: string;
  save: string;
  cancel: string;
  delete: string;
  deleteConfirmTitle: string;
  deleteConfirmMsg: string;

  titlePlaceholder: string;
  dateLabel: string;
  repeatLabel: string;
  repeatNone: string;
  repeatWeekly: string;
  repeatMonthly: string;
  repeatYearly: string;
  categoryLabel: string;
  notePlaceholder: string;
  pinToTop: string;
  missingTitleAlert: string;

  bgPhotoLabel: string;
  pickCropPhoto: string;
  cardPhotoLabel: string;
  pickCardPhoto: string;
  changePhoto: string;
  removePhoto: string;
  photoPermDenied: string;

  textColorLabel: string;
  colorAuto: string;
  colorWhite: string;
  colorBlack: string;

  reminderLabel: string;
  reminderEnableRow: string;
  reminderNeedGlobal: string;
  reminderSameDayMode: string;
  reminderDaysBeforeMode: string;
  reminderDaysInputLabel: string;
  reminderDaysUnit: string;
  notifSection: string;
  notifGlobalRow: string;
  notifGlobalDesc: string;
  notifPermDenied: string;
  hapticsRow: string;
  hapticsDesc: string;

  catLife: string;
  catAnniversary: string;
  catTravel: string;
  catStudy: string;
  catBirthday: string;

  shareCardImage: string;
  shareNoteImage: string;
  shareNotAvailable: string;
  shareFailed: string;
  imageSaved: string;
  imageSaveFailed: string;
  edit: string;
  pin: string;
  unpin: string;
  workdaysMeta: string;

  notesTitle: string;
  quickNotePlaceholder: string;
  addNote: string;
  editNote: string;
  noteTitlePlaceholder: string;
  noteBodyPlaceholder: string;
  emptyNotesToday: string;
  emptyNotesAll: string;
  viewToday: string;
  viewAll: string;
  noteEmptyAlert: string;

  settingsTitle: string;
  languageSection: string;
  fontSizeSection: string;
  fontSmall: string;
  fontMedium: string;
  fontLarge: string;
  fontStyleSection: string;
  fontStyleSystem: string;
  fontStyleSongti: string;
  fontStyleBoldSans: string;
  themeSection: string;
  themeJapanese: string;
  themeJapaneseDesc: string;
  themeKorean: string;
  themeKoreanDesc: string;
  themeFreshGreen: string;
  themeFreshGreenDesc: string;
  themeCalmSea: string;
  themeCalmSeaDesc: string;
  themeSoftPink: string;
  themeSoftPinkDesc: string;
  themeNeon: string;
  themeNeonDesc: string;
  themePureMono: string;
  themePureMonoDesc: string;
  dynamicIconSection: string;
  dynamicIconRow: string;
  dynamicIconDesc: (day: number) => string;
  updateSection: string;
  checkUpdateRow: string;
  checkingUpdate: string;
  upToDateTitle: string;
  upToDateMsg: (ver: string) => string;
  updateAvailableTitle: (ver: string) => string;
  updateAvailableBadge: (ver: string) => string;
  downloadNewVersion: string;
  updateCheckFailed: string;
  backupSection: string;
  backupDesc: string;
  exportBackup: string;
  importBackup: string;
  importPlaceholder: string;
  restore: string;
  exportSuccess: string;
  importSuccess: string;
  importFailed: string;
  clearAllData: string;
  clearConfirmTitle: string;
  clearConfirmMsg: string;

  yearSuffix: string;
  monthSuffix: string;
  daySuffix: string;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  'zh-HK': {
    appName: '倒數日',
    tabCountdown: '倒數',
    tabNotes: '便條',
    tabSettings: '風格',

    daysLeftPrefix: '距離',
    daysPassedPrefix: '已經',
    todayLabel: '就在今天',
    dayUnit: '天',
    daysUnit: '天',
    monthUnit: '個月',
    monthsUnit: '個月',
    yearUnit: '年',
    yearsUnit: '年',
    targetDateLabel: '日期',
    pinnedTag: '置頂',
    allCategory: '全部',
    emptyCountdown: '還沒有倒數日，點右上角新增一個吧',
    addCountdown: '新增日期',
    editCountdown: '編輯日期',
    save: '儲存',
    cancel: '取消',
    delete: '刪除',
    deleteConfirmTitle: '刪除確認',
    deleteConfirmMsg: '確定要刪除這個項目嗎？',

    titlePlaceholder: '事件名稱（例如：日本旅行、生日）',
    dateLabel: '日期',
    repeatLabel: '重複',
    repeatNone: '不重複',
    repeatWeekly: '每週',
    repeatMonthly: '每月',
    repeatYearly: '每年',
    categoryLabel: '分類',
    notePlaceholder: '備註（選填，將顯示於主頁標題下方）',
    pinToTop: '置頂顯示',
    missingTitleAlert: '請輸入事件名稱',

    bgPhotoLabel: '外框背景圖（分享 1:1 卡片外圍顯示）',
    pickCropPhoto: '選擇外框背景圖',
    cardPhotoLabel: '日曆卡片底圖（取代原有的日曆底片）',
    pickCardPhoto: '選擇日曆底圖',
    changePhoto: '更換',
    removePhoto: '移除',
    photoPermDenied: '請在系統設定中允許存取相簿',

    textColorLabel: '倒數日期字體顏色（拖動色譜選擇）',
    colorAuto: '預設',
    colorWhite: '白',
    colorBlack: '黑',

    reminderLabel: '到期提醒',
    reminderEnableRow: '開啟此項目通知',
    reminderNeedGlobal: '請先在「風格」設定裡開啟總通知權限',
    reminderSameDayMode: '當天時間提醒',
    reminderDaysBeforeMode: '到期前提醒',
    reminderDaysInputLabel: '提前天數',
    reminderDaysUnit: '天前（09:00）',
    notifSection: '通知與互動',
    notifGlobalRow: '允許到期通知',
    notifGlobalDesc: '開啟後可在各別項目設定提醒',
    notifPermDenied: '未獲得系統通知權限，請到手機設定開啟',
    hapticsRow: '觸感震動回饋',
    hapticsDesc: '切換分頁、滾輪與點擊按鍵時的輕微震動',

    catLife: '生活',
    catAnniversary: '紀念日',
    catTravel: '旅行',
    catStudy: '學業',
    catBirthday: '生日',

    shareCardImage: '保存 / 分享 1:1 卡片圖片',
    shareNoteImage: '保存 / 分享便條圖片',
    shareNotAvailable: '此裝置暫不支援分享圖片',
    shareFailed: '產生圖片失敗，請再試一次',
    imageSaved: '圖片已儲存到相簿',
    imageSaveFailed: '儲存失敗，請檢查相簿權限',
    edit: '編輯',
    pin: '置頂',
    unpin: '取消置頂',
    workdaysMeta: '個工作日',

    notesTitle: '每日便條',
    quickNotePlaceholder: '隨手記一句今天的事...',
    addNote: '寫便條',
    editNote: '編輯便條',
    noteTitlePlaceholder: '標題（選填）',
    noteBodyPlaceholder: '寫下今天的想法、待辦或生活碎片...',
    emptyNotesToday: '今天還沒有便條',
    emptyNotesAll: '還沒有任何便條',
    viewToday: '按日',
    viewAll: '全部',
    noteEmptyAlert: '請先寫一點內容再儲存',

    settingsTitle: '風格與設定',
    languageSection: '語言 / Language',
    fontSizeSection: '字體大小',
    fontSmall: '小',
    fontMedium: '中',
    fontLarge: '大',
    fontStyleSection: '字體',
    fontStyleSystem: '跟隨系統',
    fontStyleSongti: '宋體',
    fontStyleBoldSans: '粗黑體',
    themeSection: '極簡視覺風格',
    themeJapanese: '日系無印',
    themeJapaneseDesc: '暖白紙感 · 日系宋體',
    themeKorean: '韓系奶油',
    themeKoreanDesc: '柔和奶霜 · 輕盈留白',
    themeFreshGreen: '綠色清新',
    themeFreshGreenDesc: '淺霧草木 · 清透自然',
    themeCalmSea: '寧靜海',
    themeCalmSeaDesc: '淺霧海藍 · 清透寧靜',
    themeSoftPink: '淡粉紅',
    themeSoftPinkDesc: '淺霧櫻粉 · 柔和清新',
    themeNeon: '霓虹',
    themeNeonDesc: '純黑高對比 · 粗黑體',
    themePureMono: '極簡黑白',
    themePureMonoDesc: '畫廊純白 · 零裝飾',
    dynamicIconSection: '動態日期圖標',
    dynamicIconRow: '隨手機日期自動更換圖標',
    dynamicIconDesc: (d) => `每日 0 點自動換成 ${d} 號圖標；若當時未開啟 app，下次開啟後稍後更新`,
    updateSection: '版本更新',
    checkUpdateRow: '檢查更新',
    checkingUpdate: '檢查中...',
    upToDateTitle: '已是最新版本',
    upToDateMsg: (ver) => `目前版本 v${ver} 已是最新。`,
    updateAvailableTitle: (ver) => `發現新版本 v${ver}`,
    updateAvailableBadge: (ver) => `有新版本 v${ver}`,
    downloadNewVersion: '立即下載新版本',
    updateCheckFailed: '暫時無法連線至 GitHub 檢查更新，請稍後再試',
    backupSection: '本機資料',
    backupDesc: '資料 100% 儲存在本機，不上傳雲端。',
    exportBackup: '匯出 JSON 備份',
    importBackup: '匯入還原',
    importPlaceholder: '在此貼上 JSON 備份文字...',
    restore: '還原',
    exportSuccess: '備份 JSON 已複製到剪貼簿',
    importSuccess: '資料已還原',
    importFailed: 'JSON 格式不正確',
    clearAllData: '清空所有資料',
    clearConfirmTitle: '清空資料確認',
    clearConfirmMsg: '這會刪除所有日期項目與每日便條，無法復原，確定嗎？',

    yearSuffix: '年',
    monthSuffix: '月',
    daySuffix: '日',
  },
  'zh-CN': {
    appName: '倒数日',
    tabCountdown: '倒数',
    tabNotes: '便条',
    tabSettings: '风格',

    daysLeftPrefix: '距离',
    daysPassedPrefix: '已经',
    todayLabel: '就在今天',
    dayUnit: '天',
    daysUnit: '天',
    monthUnit: '个月',
    monthsUnit: '个月',
    yearUnit: '年',
    yearsUnit: '年',
    targetDateLabel: '日期',
    pinnedTag: '置顶',
    allCategory: '全部',
    emptyCountdown: '还没有倒数日，点右上角添加一个吧',
    addCountdown: '新建日期',
    editCountdown: '编辑日期',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    deleteConfirmTitle: '删除确认',
    deleteConfirmMsg: '确定要删除这一项吗？',

    titlePlaceholder: '事件名称（例如：日本旅行、生日）',
    dateLabel: '日期',
    repeatLabel: '重复',
    repeatNone: '不重复',
    repeatWeekly: '每周',
    repeatMonthly: '每月',
    repeatYearly: '每年',
    categoryLabel: '分类',
    notePlaceholder: '备注（选填，将显示于主页标题下方）',
    pinToTop: '置顶显示',
    missingTitleAlert: '请输入事件名称',

    bgPhotoLabel: '外框背景图（分享 1:1 卡片外围显示）',
    pickCropPhoto: '选择外框背景图',
    cardPhotoLabel: '日历卡片底图（取代原有的日历底片）',
    pickCardPhoto: '选择日历底图',
    changePhoto: '更换',
    removePhoto: '移除',
    photoPermDenied: '请在系统设置中允许访问相册',

    textColorLabel: '倒数日期字体颜色（拖动色谱选择）',
    colorAuto: '默认',
    colorWhite: '白',
    colorBlack: '黑',

    reminderLabel: '到期提醒',
    reminderEnableRow: '开启此项目通知',
    reminderNeedGlobal: '请先在“风格”设置里开启总通知权限',
    reminderSameDayMode: '当天时间提醒',
    reminderDaysBeforeMode: '到期前提醒',
    reminderDaysInputLabel: '提前天数',
    reminderDaysUnit: '天前（09:00）',
    notifSection: '通知与互动',
    notifGlobalRow: '允许到期通知',
    notifGlobalDesc: '开启后可在单个项目设置提醒',
    notifPermDenied: '未获得系统通知权限，请到手机设置开启',
    hapticsRow: '触感震动反馈',
    hapticsDesc: '切换分页、滚轮与点击按键时的轻微震动',

    catLife: '生活',
    catAnniversary: '纪念日',
    catTravel: '旅行',
    catStudy: '学业',
    catBirthday: '生日',

    shareCardImage: '保存 / 分享 1:1 卡片图片',
    shareNoteImage: '保存 / 分享便条图片',
    shareNotAvailable: '当前设备暂不支持分享图片',
    shareFailed: '生成图片失败，请重试',
    imageSaved: '图片已保存到相册',
    imageSaveFailed: '保存失败，请检查相册权限',
    edit: '编辑',
    pin: '置顶',
    unpin: '取消置顶',
    workdaysMeta: '个工作日',

    notesTitle: '每日便条',
    quickNotePlaceholder: '随手记一句今天的事...',
    addNote: '写便条',
    editNote: '编辑便条',
    noteTitlePlaceholder: '标题（选填）',
    noteBodyPlaceholder: '写下今天的想法、待办或生活碎片...',
    emptyNotesToday: '今天还没有便条',
    emptyNotesAll: '还没有任何便条',
    viewToday: '按日',
    viewAll: '全部',
    noteEmptyAlert: '请先写一点内容再保存',

    settingsTitle: '风格与设置',
    languageSection: '语言 / Language',
    fontSizeSection: '字体大小',
    fontSmall: '小',
    fontMedium: '中',
    fontLarge: '大',
    fontStyleSection: '字体',
    fontStyleSystem: '跟随系统',
    fontStyleSongti: '宋体',
    fontStyleBoldSans: '粗黑体',
    themeSection: '极简视觉风格',
    themeJapanese: '日系无印',
    themeJapaneseDesc: '暖白纸感 · 日系宋体',
    themeKorean: '韩系奶油',
    themeKoreanDesc: '柔和奶霜 · 轻盈留白',
    themeFreshGreen: '绿色清新',
    themeFreshGreenDesc: '浅雾草木 · 清透自然',
    themeCalmSea: '宁静海',
    themeCalmSeaDesc: '浅雾海蓝 · 清透宁静',
    themeSoftPink: '淡粉红',
    themeSoftPinkDesc: '浅雾樱粉 · 柔和清新',
    themeNeon: '霓虹',
    themeNeonDesc: '纯黑高对比 · 粗黑体',
    themePureMono: '极简黑白',
    themePureMonoDesc: '画廊纯白 · 零装饰',
    dynamicIconSection: '动态日期图标',
    dynamicIconRow: '随手机日期自动更换图标',
    dynamicIconDesc: (d) => `每日 0 点自动换成 ${d} 号图标；若当时未开启 app，下次开启后稍后更新`,
    updateSection: '版本更新',
    checkUpdateRow: '检查更新',
    checkingUpdate: '检查中...',
    upToDateTitle: '已是最新版本',
    upToDateMsg: (ver) => `当前版本 v${ver} 已是最新。`,
    updateAvailableTitle: (ver) => `发现新版本 v${ver}`,
    updateAvailableBadge: (ver) => `有新版本 v${ver}`,
    downloadNewVersion: '立即下载新版本',
    updateCheckFailed: '暂时无法连接到 GitHub 检查更新，请稍后再试',
    backupSection: '本地数据',
    backupDesc: '数据 100% 存储在本地，不上传云端。',
    exportBackup: '导出 JSON 备份',
    importBackup: '导入恢复',
    importPlaceholder: '在此粘贴 JSON 备份文本...',
    restore: '恢复',
    exportSuccess: '备份 JSON 已复制到剪贴板',
    importSuccess: '数据已恢复',
    importFailed: 'JSON 格式不正确',
    clearAllData: '清空所有数据',
    clearConfirmTitle: '清空数据确认',
    clearConfirmMsg: '这会删除所有日期项目和每日便条，无法恢复，确定吗？',

    yearSuffix: '年',
    monthSuffix: '月',
    daySuffix: '日',
  },
  en: {
    appName: 'Count Us Down',
    tabCountdown: 'Days',
    tabNotes: 'Notes',
    tabSettings: 'Style',

    daysLeftPrefix: 'Until',
    daysPassedPrefix: 'Since',
    todayLabel: 'Today',
    dayUnit: 'day',
    daysUnit: 'days',
    monthUnit: 'month',
    monthsUnit: 'months',
    yearUnit: 'year',
    yearsUnit: 'years',
    targetDateLabel: 'Date',
    pinnedTag: 'Pinned',
    allCategory: 'All',
    emptyCountdown: 'No dates yet. Tap + to add one.',
    addCountdown: 'New Date',
    editCountdown: 'Edit Date',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteConfirmTitle: 'Delete Item',
    deleteConfirmMsg: 'Are you sure you want to delete this?',

    titlePlaceholder: 'Title (e.g. Tokyo Trip, Birthday)',
    dateLabel: 'Date',
    repeatLabel: 'Repeat',
    repeatNone: 'Once',
    repeatWeekly: 'Weekly',
    repeatMonthly: 'Monthly',
    repeatYearly: 'Yearly',
    categoryLabel: 'Category',
    notePlaceholder: 'Note (optional, shown under title on Home)',
    pinToTop: 'Pin to top',
    missingTitleAlert: 'Please enter a title',

    bgPhotoLabel: 'Outer Frame Background (1:1 Share)',
    pickCropPhoto: 'Choose Frame Photo',
    cardPhotoLabel: 'Calendar Card Backdrop (Replaces Card Fill)',
    pickCardPhoto: 'Choose Card Backdrop',
    changePhoto: 'Change',
    removePhoto: 'Remove',
    photoPermDenied: 'Please allow photo library access in Settings',

    textColorLabel: 'Countdown Font Color (Drag Spectrum)',
    colorAuto: 'Auto',
    colorWhite: 'White',
    colorBlack: 'Black',

    reminderLabel: 'Reminder',
    reminderEnableRow: 'Notify for this event',
    reminderNeedGlobal: 'Enable global notifications in Style settings first',
    reminderSameDayMode: 'On the day',
    reminderDaysBeforeMode: 'Days before',
    reminderDaysInputLabel: 'Notify',
    reminderDaysUnit: 'day(s) before (09:00)',
    notifSection: 'Notifications & Haptics',
    notifGlobalRow: 'Allow Reminders',
    notifGlobalDesc: 'Enable per-event reminders before target dates',
    notifPermDenied: 'Notification permission denied in system settings',
    hapticsRow: 'Haptic Feedback',
    hapticsDesc: 'Subtle vibration on tabs, wheels, and buttons',

    catLife: 'Life',
    catAnniversary: 'Anniversary',
    catTravel: 'Travel',
    catStudy: 'Study',
    catBirthday: 'Birthday',

    shareCardImage: 'Save / Share 1:1 Image',
    shareNoteImage: 'Save / Share Note Image',
    shareNotAvailable: 'Sharing is unavailable on this device',
    shareFailed: 'Could not capture card image',
    imageSaved: 'Image saved to Photos',
    imageSaveFailed: 'Could not save image. Check photo permissions.',
    edit: 'Edit',
    pin: 'Pin',
    unpin: 'Unpin',
    workdaysMeta: 'workdays',

    notesTitle: 'Daily Notes',
    quickNotePlaceholder: 'Jot down a quick thought for today...',
    addNote: 'New Note',
    editNote: 'Edit Note',
    noteTitlePlaceholder: 'Title (optional)',
    noteBodyPlaceholder: 'Write a daily note, thought, or reminder...',
    emptyNotesToday: 'No notes for this day',
    emptyNotesAll: 'No notes yet',
    viewToday: 'By Day',
    viewAll: 'All',
    noteEmptyAlert: 'Write something before saving',

    settingsTitle: 'Style & Settings',
    languageSection: 'Language',
    fontSizeSection: 'Font Size',
    fontSmall: 'Small',
    fontMedium: 'Medium',
    fontLarge: 'Large',
    fontStyleSection: 'Font',
    fontStyleSystem: 'System',
    fontStyleSongti: 'Serif',
    fontStyleBoldSans: 'Bold Sans',
    themeSection: 'Minimal Aesthetic',
    themeJapanese: 'Japanese Muji',
    themeJapaneseDesc: 'Warm paper · Mincho serif',
    themeKorean: 'Korean Cream',
    themeKoreanDesc: 'Soft cream · Airy calm',
    themeFreshGreen: 'Fresh Botanical',
    themeFreshGreenDesc: 'Sage mist · Crisp green',
    themeCalmSea: 'Serene Sea',
    themeCalmSeaDesc: 'Mist blue · Calm and clear',
    themeSoftPink: 'Soft Pink',
    themeSoftPinkDesc: 'Mist blush · Soft and fresh',
    themeNeon: 'NEON',
    themeNeonDesc: 'Stark black · Bold sans',
    themePureMono: 'Pure Monochrome',
    themePureMonoDesc: 'Gallery white · Zero clutter',
    dynamicIconSection: 'Dynamic Calendar Icon',
    dynamicIconRow: 'Auto-match icon to today’s date',
    dynamicIconDesc: (d) => `Switches to icon #${d} at midnight; if the app is closed, it updates shortly after the next open`,
    updateSection: 'Updates',
    checkUpdateRow: 'Check for Updates',
    checkingUpdate: 'Checking...',
    upToDateTitle: 'Up to Date',
    upToDateMsg: (ver) => `You are on the latest version (v${ver}).`,
    updateAvailableTitle: (ver) => `Update Available (v${ver})`,
    updateAvailableBadge: (ver) => `v${ver} available`,
    downloadNewVersion: 'Download Update',
    updateCheckFailed: 'Could not reach GitHub to check updates. Try again later.',
    backupSection: 'Local Storage',
    backupDesc: 'Stored 100% locally on your device. No cloud sync.',
    exportBackup: 'Export JSON Backup',
    importBackup: 'Import Backup',
    importPlaceholder: 'Paste your backup JSON here...',
    restore: 'Restore',
    exportSuccess: 'Backup JSON copied to clipboard',
    importSuccess: 'Backup restored',
    importFailed: 'Invalid JSON backup format',
    clearAllData: 'Clear All Data',
    clearConfirmTitle: 'Clear All Data',
    clearConfirmMsg: 'This will permanently delete all dates and notes.',

    yearSuffix: '',
    monthSuffix: '',
    daySuffix: '',
  },
};

export function formatLocalizedDate(ymd: string, lang: LanguageCode): string {
  const d = parseLocalDate(ymd);
  if (lang === 'en') {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${dows[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }
  const dows =
    lang === 'zh-CN'
      ? ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      : ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${dows[d.getDay()]}`;
}

export function getCategoryLabel(categoryKey: string, t: Translations): string {
  switch (categoryKey) {
    case 'life':
      return t.catLife;
    case 'anniversary':
      return t.catAnniversary;
    case 'travel':
      return t.catTravel;
    case 'study':
      return t.catStudy;
    case 'birthday':
      return t.catBirthday;
    default:
      return categoryKey;
  }
}
