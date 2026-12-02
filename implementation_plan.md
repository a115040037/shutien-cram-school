# 臺北市私立書田文理短期補習班 — 官方網站實作計畫書 (`implementation_plan.md`)

> **依據文件**：[PRD.md](file:///Users/mashiromino/Documents/GitHub/shutien-cram-school/PRD.md)  
> **文件狀態**：**已確認規格定稿（待指示動工）**  
> **模式**：Planning Mode（純架構與設計規劃；**尚未建立任何 HTML / CSS / JS 程式碼**）  
> **技術原則**：純原生 HTML5 + 單一外部 `style.css` + 單一外部 `script.js`，嚴格禁止任何前端框架、CSS 框架或 npm 建置工具。

---

## 1. 專案多頁檔案目錄結構樹

本專案採**扁平化靜態多頁架構**，所有 HTML 頁面與共用資源皆位於專案根目錄，圖片統一置於 **`img/`** 資料夾。根目錄**嚴格禁止**出現 `package.json`、`package-lock.json`、`node_modules/`、`vite.config.*`、`tailwind.config.*` 等任何前端框架或編譯工具檔案。

```text
shutien-cram-school/
├── PRD.md                    # 產品需求規格書（已對齊 img/ 與真實電話）
├── index.html                # 首頁：品牌價值、四時理念、1對1/2摘要、教室環境照、聯絡導引
├── services.html             # 服務項目：1對1/1對2規則、國小/國中/高中全科與專項輔導、面談流程
├── availability.html         # 可預約時段：1.5小時一堂課標準週課表、彈性協調提示、撥號導引
├── contact.html              # 聯絡方式：電話/LINE/Email 一鍵複製卡片、營業時段、教室地址
├── transportation.html       # 交通資訊：地址＋Google地圖導航、公車/捷運/學區學校純文字 3 卡片
├── style.css                 # 全站共用樣式表（:root 變數、Typography、Flexbox/Grid、RWD）
├── script.js                 # 全站共用原生 JS（漢堡選單開合、active 同步、一鍵複製回饋）
└── img/                      # 全站專屬圖片與品牌視覺素材目錄（全部沿用用戶提供素材）
    ├── logo-horizontal.png   # 導覽列橫式 Logo
    ├── logo-footer.png       # 頁尾圓形徽章 Logo
    ├── logo-mark.png         # 瀏覽器分頁 Favicon 純圖標
    ├── mascot-dog-front.png  # 黑柴老師吉祥物（首頁 Hero 點綴）
    ├── mascot-bird-front.png # 麻雀學生吉祥物（服務頁點綴）
    ├── mascot-cat-front.png  # 暹羅貓學生吉祥物（聯絡頁點綴）
    ├── env-counter.jpg       # 教室環境照 1：接待櫃檯與主牆
    ├── env-study-booths.jpg  # 教室環境照 2：1對1/1對2 獨立隔板座位區
    └── env-classroom.jpg     # 教室環境照 3：白板課室討論空間
```

---

## 2. 全站色彩計畫與 `style.css` 規劃（`:root` 變數與 RWD 斷點）

### 2.1 `:root` CSS 自訂屬性規範（方案 B）
`style.css` 頂端集中宣告以下設計 Token，確保全站 5 頁色彩、對比度、字體與間距完全一致：

```css
:root {
  /* 核心 3 色票（PRD 方案 B） */
  --color-primary: #1B4978;        /* 書田深藍：導覽重點、標題、頁尾底色、黃底按鈕文字 */
  --color-accent: #EBBF2D;         /* 稻穗金黃：主要 CTA 按鈕底色、焦點標籤、active 指示條 */
  --color-bg: #FFFDF5;             /* 象牙白：全站背景底色 */

  /* 輔助層次與文字色 */
  --color-surface: #FFFFFF;        /* 純白卡片背景 */
  --color-surface-alt: #FFF8DC;    /* 暖玉米絲淡黃：局部強調卡片／彈性時段提示襯底 */
  --color-text: #1F2937;           /* 深炭灰：長段落內文閱讀色 */
  --color-text-muted: #4B5563;     /* 輔助說明文字色 */
  --color-border: #E5E7EB;         /* 卡片細邊框色 */
  --color-primary-hover: #14375C;  /* 深藍懸停狀態 */
  --color-accent-hover: #DFB11E;   /* 金黃按鈕懸停狀態 */

  /* 字體設定（Google Fonts Noto Sans TC） */
  --font-sans: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* 佈局尺寸與間距 */
  --container-max: 1120px;
  --header-height: 76px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --shadow-card: 0 4px 16px rgba(27, 73, 120, 0.08);
  --space-section: 4rem;
}
```

- **無障礙對比度強制檢查**：所有使用 `background-color: var(--color-accent)`（`#EBBF2D`）的按鈕與徽章，文字顏色**強制設為 `var(--color-primary)`（`#1B4978`）**，嚴禁出現白字黃底。
- **頁尾圓形 Logo 襯底處理**：因 `<footer>` 採深藍底色，圓形 Logo（含黑色字環）將置於圓形／圓角白色襯底徽章容器內，確保字樣清晰高對比。

### 2.2 排版系統與 Flexbox / Grid 架構
- **字體載入**：所有 5 頁 `<head>` 均透過標準 `<link>` 載入 Google Fonts `Noto Sans TC`（`400`, `500`, `700` 三個字重）。
- **Flexbox 用途**：頂部 `<header>` 導覽列對齊、CTA 按鈕組排列、頁尾資訊欄、手機版底部固定通話條。
- **CSS Grid 用途**：`index.html` 四時理念（4 欄）、教室環境照（3 欄）、`services.html` 教學型態（2 欄）與學程科目（3 欄）、`availability.html` 週課表卡片、`contact.html` 聯絡資訊卡（2x2 格線）、`transportation.html` 交通指南（3 欄）。

### 2.3 RWD 媒體查詢斷點規劃

| 裝置區間 | Media Query 條件 | 版面與元件響應行為 |
| :--- | :--- | :--- |
| **桌面寬螢幕** | `>= 1025px`（預設） | 主容器 `max-width: 1120px` 置中；Grid 採 2 / 3 / 4 欄顯示；導覽列為水平 Flexbox；隱藏手機漢堡鈕與底部固定通話條。 |
| **平板過渡區** | `@media (max-width: 1024px)` | 多欄 Grid（如 4 欄理念卡、3 欄學程／交通／環境卡）收斂為 `grid-template-columns: repeat(2, 1fr)`；Hero 區維持平衡排布。 |
| **手機強制單欄** | `@media (max-width: 768px)` | 1. **強制單欄**：所有 `.grid` 與多欄 Flexbox 容器切換為 `grid-template-columns: 1fr` / `flex-direction: column`。<br>2. **導覽選單收合**：顯示 `.nav-toggle` 漢堡按鈕，`.site-nav` 轉為可展開/收合抽屜選單。<br>3. **底部懸浮通話列**：顯示 `.mobile-sticky-cta`（`position: fixed; bottom: 0`），並為 `body` 加上 `padding-bottom: 72px` 避免遮蔽 `<footer>` 內容。 |

---

## 3. 五分頁區塊拆解、跨頁導航架構與 `script.js` 規劃

### 3.1 跨頁導航 (Navbar) 連結架構與 `active` 規範
全站 5 頁 `<header>` 結構完全一致，使用無前導斜線 `/` 的標準相對路徑：

```html
<header class="site-header">
  <div class="container header-inner">
    <a class="brand-logo" href="index.html" aria-label="臺北市私立書田文理短期補習班首頁">
      <img src="img/logo-horizontal.png" alt="臺北市私立書田文理短期補習班 Logo">
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="切換導覽選單">
      <span></span><span></span><span></span>
    </button>
    <nav id="primary-nav" class="site-nav" aria-label="主導覽列">
      <ul class="nav-list">
        <li><a class="nav-link" href="index.html">首頁</a></li>
        <li><a class="nav-link" href="services.html">服務項目</a></li>
        <li><a class="nav-link" href="availability.html">可預約時段</a></li>
        <li><a class="nav-link" href="contact.html">聯絡方式</a></li>
        <li><a class="nav-link" href="transportation.html">交通資訊</a></li>
      </ul>
    </nav>
  </div>
</header>
```

- **靜態與動態雙重 `active` 保險**：
  1. 每個分頁在對應 `<a class="nav-link">` 預先標記 `class="nav-link active"` 與 `aria-current="page"`。
  2. 桌面版 `.nav-link.active` 顯示 `#1B4978` 粗體 + 底部 `3px solid #EBBF2D` 底線；手機版選單內顯示 `#FFF8DC` 襯底 + 左側 `4px solid #EBBF2D` 邊條。
  3. `script.js` 啟動時自動比對 `window.location.pathname` 同步正確的 `.active` 狀態。

### 3.2 五個分頁 HTML5 語意 `<section>` 階層拆解

#### (1) `index.html`（首頁）
- `<header class="site-header">`（`首頁` 為 `active`）
- `<main>`
  - `<section class="hero">`：補習班全銜 `<h1>`、「四時不懈，學習不止」副標、核心教學簡介、雙 CTA（「立即來電預約面談」`href="tel:02-2509-0612"` + 「查看可預約時段」`href="availability.html"`）、黑柴老師吉祥物 `img/mascot-dog-front.png`。
  - `<section class="philosophy">`：標題 `<h2>`「春耕・夏耘・秋收・冬藏」＋ 4 張 `<article class="philosophy-card">`（`01 春耕` 至 `04 冬藏` 純文字素雅編號卡）。
  - `<section class="teaching-summary">`：2 張 `<article class="mode-card">`（1對1 / 1對2 重點摘要）＋ 前往 `services.html` 連結按鈕。
  - `<section class="environment">`：教室環境實景標題 `<h2>` ＋ 3 張純照片卡片（`img/env-counter.jpg`、`img/env-study-booths.jpg`、`img/env-classroom.jpg`，**不放額外文字說明／圖說**，僅保留無障礙 `alt` 屬性），置於首頁下段。
  - `<section class="cta-banner">`：簡明地址（`104 臺北市中山區長春路 221 號 1 樓`）、營業時段（週一至五 `13:00–22:00`｜週六日 `09:00–18:00`）、電話 `(02)-2509-0612` 撥號 CTA 與前往 `contact.html` / `transportation.html` 按鈕。
- `<footer class="site-footer">`（含圓形徽章 `img/logo-footer.png`）+ `<div class="mobile-sticky-cta">`

#### (2) `services.html`（服務項目）
- `<header class="site-header">`（`服務項目` 為 `active`）
- `<main>`
  - `<section class="page-header">`：`<h1>` 服務項目、全科 1對1/1對2 概覽 ＋ 麻雀學生吉祥物 `img/mascot-bird-front.png`。
  - `<section class="teaching-modes">`：2 張 `<article class="mode-detail-card">`（1對1 客製進度說明；1對2 支援跨年級／跨學科與教室協助配對說明；皆標註單堂 **1.5 小時**）。
  - `<section class="programs">`：3 張 `<article class="program-card">`（國小部含升私校與英檢、國中部含會考與英檢、高中部含大考與英檢；涵蓋國英數自社全科）。
  - `<section class="consultation-cta">`：簡述「學習狀況了解 → 課程規劃 → 練習訂正與考後檢討」教學機制 ＋ 直接來電洽詢（`tel:02-2509-0612`）與 `availability.html` 按鈕。
- `<footer class="site-footer">` + `<div class="mobile-sticky-cta">`

#### (3) `availability.html`（可預約時段）
- `<header class="site-header">`（`可預約時段` 為 `active`）
- `<main>`
  - `<section class="page-header">`：`<h1>` 可預約時段、明確說明**「每堂課為 1.5 小時，以下為一堂課一堂課的標準排課時段」**（簡潔直覺，不設前端篩選器）。
  - `<section class="schedule-section">`：採用語意化 HTML **`<table class="schedule-table">`**（`<caption>`、`<thead>`、`<tbody>`、`<th scope="col/row">`）呈現標準排課週課表：
    - 桌機與平板版：**橫軸為「時段（1.5 小時）」＋「週一～週日」共 8 欄**、**縱軸為 9 個完整起迄時間格列**（`09:00–10:30`、`10:30–12:00`、`12:00–13:30`、`13:30–15:00`、`15:00–16:30`、`16:30–18:00`、`17:00–18:30`、`18:30–20:00`、`20:00–21:30`），同時清楚標出週末 `18:00` 與平日 `21:30` 下課時間；可排課儲存格顯示明確「可預約」標記，未開放顯示 `—`。
    - 手機版（`<= 768px`）：以純 CSS 將每一時間列轉為單欄卡片，自動隱藏 `—` 空儲存格並保留開放星期標籤（如 `09:00–10:30` → 週六、週日），確保手機無水平卷軸。
  - `<aside class="schedule-note">`：`#FFF8DC` 暖米黃提示框標示「**非上述標準時段亦可協調**」（不另增重複之來電說明文字）。
- `<footer class="site-footer">` + `<div class="mobile-sticky-cta">`

#### (4) `contact.html`（聯絡方式）
- `<header class="site-header">`（`聯絡方式` 為 `active`）
- `<main>`
  - `<section class="page-header">`：`<h1>` 聯絡方式 ＋ 暹羅貓學生吉祥物 `img/mascot-cat-front.png`（不設留言表單，亦不設來電流程引導區塊，直接鼓勵來電洽詢）。
  - `<section class="contact-cards">`：4 張聯絡資訊 `<article class="contact-card">`：
    1. 教室電話卡：**`(02)-2509-0612`**（`href="tel:02-2509-0612"` 撥號按鈕 + `[data-copy="(02)-2509-0612"]` 一鍵複製按鈕）
    2. 官方 LINE 卡：`TODO_LINE_ID`（`href="https://line.me/ti/p/~TODO_LINE_ID"` 連結 + `[data-copy="TODO_LINE_ID"]` 一鍵複製按鈕）
    3. 電子信箱卡：`TODO_EMAIL@example.com`（`href="mailto:TODO_EMAIL@example.com"` 連結 + `[data-copy="TODO_EMAIL@example.com"]` 一鍵複製按鈕）
    4. 營業時段與地址卡：週一至五 `13:00–22:00`／週六日 `09:00–18:00`、`104 臺北市中山區長春路 221 號 1 樓`（附 `transportation.html` 連結）
- `<footer class="site-footer">` + `<div class="mobile-sticky-cta">`

#### (5) `transportation.html`（交通資訊）
- `<header class="site-header">`（`交通資訊` 為 `active`）
- `<main>`
  - `<section class="page-header">`：`<h1>` 交通資訊。
  - `<section class="address-hero">`：完整地址 `104 臺北市中山區長春路 221 號 1 樓` ＋「開啟 Google 地圖導航」外部按鈕 ＋ `[data-copy]` 複製地址按鈕（不內嵌 Google Maps iframe）。
  - `<section class="transit-grid">`：純文字 3 張 `<article class="transit-card">`（**不放置公車站牌實拍照片**）：
    1. **公車直達**：「臺北大學（臺北校區）」站 — 走出教室右轉約十步即達（如 12 路等）
    2. **捷運步行**：南京復興站（步行約 8 分鐘）／松江南京站（步行約 11 分鐘）
    3. **周邊學區地標**：市立大同高中（步行約 5 分鐘）／長春國小（步行約 7 分鐘）
  - `<section class="cta-banner">`：營業時段提示與立即來電預約 CTA（`tel:02-2509-0612`）。
- `<footer class="site-footer">` + `<div class="mobile-sticky-cta">`

### 3.3 外部共用 `script.js` 模組架構規劃
全站 HTML 皆以 `<script src="script.js" defer></script>` 引入，採用無全域汙染的原生 ES6+ `DOMContentLoaded` 統一入口，切分為清晰獨立函式以便未來擴充：

1. **`initMobileNav()`（核心必備：手機版導覽選單開合）**
   - 選取 `.nav-toggle` 按鈕與 `#primary-nav` 導覽容器。
   - 點擊漢堡鈕切換 `.is-open` 類別，同步更新 `aria-expanded="true" / "false"`。
   - 點擊選單內 `.nav-link`、點擊選單外區域、按 `Escape` 鍵或視窗寬度拉大超過 `768px` 時自動收合。
2. **`initActiveNavLink()`（跨頁導航 active 狀態同步）**
   - 讀取 `window.location.pathname` 取得當前檔名（空值或 `/` 視為 `index.html`），同步 `.active` 與 `aria-current="page"`。
3. **`initCopyButtons()`（聯絡資訊與地址一鍵複製回饋）**
   - 監聽 `[data-copy]` 按鈕點擊事件，複製電話 `(02)-2509-0612`、LINE ID、Email 或地址，顯示「已複製！」回饋 2 秒後自動還原。
4. **預留互動腳本擴充點**：各模組於 `DOMContentLoaded` 獨立初始化，後續若需新增互動功能可直接掛載新函式。

---

## 4. 網站專屬圖片素材清單 (`img/` 規劃)

> **定案說明**：全站 **100% 直接沿用用戶已提供的品牌原檔與教室實景照片**，不額外使用 AI 生成圖片。施工時將從對話上傳原檔轉存命名至 `img/` 目錄。

| 序號 | 目標檔名（置於 `img/`） | 來源原檔對應 | 畫面描述與構圖重點 | 長寬比 | 應用頁面與版位 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 1 | `logo-horizontal.png` | 橫式 Logo 原檔 | 書本稻田圖標在左，「書田文理補習班」黑體及英文標語在右，透明／白底橫式排版。 | 約 `5 : 1`（橫式） | 全站 5 頁 `<header>` 左上角品牌 Logo |
| 2 | `logo-footer.png` | **圓形徽章 Logo 原檔** | 外圈環繞「ShuTien Cram School. Unceasing diligence, lifelong learning.」、內含圖標與「書田」字樣之圓形徽章。 | `1 : 1`（正圓／正方形） | 全站 5 頁 `<footer>` 品牌識別區（置於白襯底圓形卡內） |
| 3 | `logo-mark.png` | 純圖標 Mark 原檔 | 純書本深藍、梯田翠綠與金黃稻穗圖形標誌（無文字，縮小時清晰可辨）。 | `1 : 1`（正方形） | 全站 `<link rel="icon">` (Favicon) |
| 4 | `mascot-dog-front.png` | 黑柴老師正面原檔 | 戴圓框眼鏡、穿白袍與深藍背心領帶的黑柴老師正面揮手插畫。 | 約 `2 : 3`（直式） | `index.html` Hero 主視覺區右側點綴 |
| 5 | `mascot-bird-front.png` | 麻雀學生正面原檔 | 穿白襯衫、綠領帶綠短褲並背書包的小麻雀學生正面插畫。 | 約 `2 : 3`（直式） | `services.html` 頁面標頭右側點綴 |
| 6 | `mascot-cat-front.png` | 暹羅貓學生正面原檔 | 穿白襯衫、黃格子百褶裙與黃蝴蝶結的暹羅貓學生正面揮手插畫。 | 約 `2 : 3`（直式） | `contact.html` 頁面標頭右側點綴 |
| 7 | `env-counter.jpg` | 接待櫃檯實景照 | 書田補習班明亮接待櫃檯與後方形象主牆實景（純照片展示，不附加下方圖說文字）。 | `4 : 3`（橫式） | `index.html` 下段教室環境實景區（第 1 張） |
| 8 | `env-study-booths.jpg` | 獨立隔板座位實景照 | 木紋隔板、個人桌燈與雙人座椅配置之 1對1／1對2 座位區實景（純照片展示，不附加下方圖說文字）。 | `4 : 3`（橫式） | `index.html` 下段教室環境實景區（第 2 張） |
| 9 | `env-classroom.jpg` | 白板課室實景照 | 附白板與整齊藍色座椅木紋桌之室內教學空間實景（純照片展示，不附加下方圖說文字）。 | `4 : 3`（橫式） | `index.html` 下段教室環境實景區（第 3 張） |

---

## 5. 待辦事項與已解決確認紀錄

所有前期架構與設計提問皆已全數釐清定案，無遺留未決規格：
- [x] 目錄命名統一為 `img/`，並已同步對齊 [PRD.md](file:///Users/mashiromino/Documents/GitHub/shutien-cram-school/PRD.md)。
- [x] 頁尾確定採用**圓形徽章 Logo**（`img/logo-footer.png`）。
- [x] 不額外生成 AI 圖片，全面沿用用戶上傳之真實 Logo、單隻吉祥物與環境實景照。
- [x] `transportation.html` 公車卡維持純文字敘述，不放入站牌照片。
- [x] 真實電話更新為 **`(02)-2509-0612`**（`tel:02-2509-0612`），LINE ID 與 Email 維持佔位符。
- [x] `availability.html` 明確註記每堂課 1.5 小時、依一堂一堂間隔排列；`index.html` 教室環境照維持純照片展示（不放說明文字）。
