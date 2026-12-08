# 臺北市私立書田文理短期補習班 — 官方網站實作計畫書 (`implementation_plan.md`)

> **依據文件**：[PRD.md](file:///Users/mashiromino/Documents/GitHub/shutien-cram-school/PRD.md)  
> **文件狀態**：**已依 DM 與 6 頁需求更新（待確認動工）**  
> **模式**：Planning Mode（純架構與設計規劃；**尚未建立任何 HTML / CSS / JS 程式碼**）  
> **技術原則**：純原生 HTML5 + 單一外部 `style.css` + 單一外部 `script.js`，嚴格禁止任何前端框架、CSS 框架或 npm 建置工具。

---

## 1. 專案多頁檔案目錄結構樹

本專案採**扁平化靜態 6 頁架構**，所有 HTML 頁面與共用資源皆位於專案根目錄，圖片統一置於 **`img/`** 資料夾。根目錄**嚴格禁止**出現 `package.json`、`package-lock.json`、`node_modules/`、`vite.config.*`、`tailwind.config.*` 等任何前端框架或編譯工具檔案。

```text
shutien-cram-school/
├── PRD.md                    # 產品需求規格書（已更新為 6 頁與 DM 課表/LINE 規格）
├── index.html                # 1. 首頁：品牌價值、四時理念、1對1/2摘要、聯絡導引
├── services.html             # 2. 服務項目：1對1/1對2規則、國小/國中/高中全科與專項輔導
├── availability.html         # 3. 可預約時段：DM 雙表格（平日＋週末表）與 ◎/● 年級圖例
├── contact.html              # 4. 聯絡方式：電話、LINE ID (@027ibyhr) + QR Code、營業時段、地址
├── transportation.html       # 5. 交通資訊：地址＋Google地圖導航、公車/捷運/學區學校純文字 3 卡片
├── our-space.html            # 6. 教室環境照：純淨展示 3 張教室實景照片（置於導覽列最末項）
├── style.css                 # 全站共用樣式表（:root 變數、Typography、Flexbox/Grid、RWD）
├── script.js                 # 全站共用原生 JS（漢堡選單開合、active 同步、一鍵複製回饋）
└── img/                      # 全站專屬圖片與品牌視覺素材目錄（全部沿用用戶提供素材）
    ├── logo-horizontal.png   # 導覽列橫式 Logo
    ├── logo-footer.png       # 頁尾圓形徽章 Logo
    ├── logo-mark.png         # 瀏覽器分頁 Favicon 純圖標
    ├── mascot-dog-front.png  # 黑柴老師吉祥物（首頁 Hero 點綴）
    ├── mascot-bird-front.png # 麻雀學生吉祥物（服務頁點綴）
    ├── mascot-cat-front.png  # 暹羅貓學生吉祥物（聯絡頁點綴）
    ├── line-qrcode.png       # 官方 LINE QR Code（裁切/整理自 DM 照片）
    ├── env-counter.jpg       # 教室環境照 1：接待櫃檯與主牆
    ├── env-study-booths.jpg  # 教室環境照 2：1對1/1對2 獨立隔板座位區
    └── env-classroom.jpg     # 教室環境照 3：白板課室討論空間
```

---

## 2. 全站色彩計畫與 `style.css` 規劃（`:root` 變數與 RWD 斷點）

### 2.1 `:root` CSS 自訂屬性規範（方案 B）
```css
:root {
  /* 核心 3 色票（PRD 方案 B） */
  --color-primary: #1B4978;        /* 書田深藍：導覽重點、標題、頁尾底色、黃底按鈕文字 */
  --color-accent: #EBBF2D;         /* 稻穗金黃：主要 CTA 按鈕底色、焦點標籤、active 指示條 */
  --color-bg: #FFFDF5;             /* 象牙白：全站背景底色 */

  /* 輔助層次與文字色 */
  --color-surface: #FFFFFF;        /* 純白卡片背景 */
  --color-surface-alt: #FFF8DC;    /* 暖玉米絲淡黃：局部強調襯底／課表表頭襯底 */
  --color-text: #1F2937;           /* 深炭灰：長段落內文閱讀色 */
  --color-text-muted: #4B5563;     /* 輔助說明文字色 */
  --color-border: #D9E2EC;         /* 表格格線與卡片細邊框色 */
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

- **無障礙對比度強制檢查**：所有使用 `background-color: var(--color-accent)`（`#EBBF2D`）的按鈕與徽章，文字顏色**強制設為 `var(--color-primary)`（`#1B4978`）**。
- **頁尾圓形 Logo 襯底處理**：`logo-footer.png` 置於白色圓形襯底容器內，確保於深藍頁尾上清晰高對比。

### 2.2 排版系統與 RWD 媒體查詢斷點規劃
- **字體**：Google Fonts `Noto Sans TC`（`400`, `500`, `700`）＋系統降級字體。
- **Flexbox & CSS Grid 應用**：
  - **桌面寬螢幕（`>= 1025px`）**：`max-width: 1120px` 置中；`availability.html` 採 `grid-template-columns: 1.55fr 1fr` 讓平日（5 日）與週末（2 日）兩張課表並排呈現，完全重現實體 DM 視覺比例！
  - **平板過渡區間（`@media (max-width: 1024px)`）**：多欄卡片縮減為 2 欄；`availability.html` 雙課表改為上下堆疊呈現。
  - **手機版強制單欄斷點（`@media (max-width: 768px)`）**：
    1. 所有 Grid／多欄 Flexbox 強制轉為單欄（`grid-template-columns: 1fr` / `flex-direction: column`）。
    2. 導覽列收合為漢堡選單。
    3. 顯示底部固定懸浮通話列（`.mobile-sticky-cta`）並於 `body` 預留 `padding-bottom: 72px`。
    4. 平日課表（6 欄）與週末課表（3 欄）在極窄手機螢幕確保不產生全頁水平溢位（透過精簡欄寬、簡稱如「一～五」或卡片內表格橫向精準對齊，避免頁面爆版）。

---

## 3. 六分頁區塊拆解、跨頁導航架構與 `script.js` 規劃

### 3.1 跨頁導航 (Navbar) 連結架構（6 頁）與 `active` 規範
全站 6 頁 `<header>` 統一使用無前導 `/` 的同層相對路徑（順序依序 1～6，**`教室環境照` 位於最末項**）：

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
        <li><a class="nav-link" href="our-space.html">教室環境照</a></li>
      </ul>
    </nav>
  </div>
</header>
```

- **靜態＋動態雙重 `active`**：各頁對應 `<a class="nav-link">` 預標 `class="nav-link active" aria-current="page"`，同時由 `script.js` 依 `window.location.pathname` 同步驗證。

### 3.2 六個分頁 HTML5 語意 `<section>` 階層拆解

#### (1) `index.html`（首頁）
- `<section class="hero">`：補習班全銜 `<h1>`、「四時不懈，學習不止」副標、核心簡介、雙 CTA（「立即來電預約面談」`tel:02-2509-0612` + 「查看可預約時段」`availability.html`）、黑柴老師 `img/mascot-dog-front.png`。
- `<section class="philosophy">`：標題 `<h2>`「春耕・夏耘・秋收・冬藏」＋ 4 張素雅純文字編號卡（`01 春耕` 至 `04 冬藏`）。
- `<section class="teaching-summary">`：2 張摘要卡（1對1 / 1對2 個別教學）＋ 前往 `services.html` 按鈕。
- `<section class="cta-banner">`：簡明地址、營業時段、電話 CTA，並附前往 `contact.html`、`transportation.html`、`our-space.html` 的快捷引導連結。（*原本首頁的 3 張環境照已移至獨立分頁 `our-space.html`。*）

#### (2) `services.html`（服務項目）
- `<section class="page-header">`：`<h1>` 服務項目 ＋ 麻雀學生 `img/mascot-bird-front.png`。
- `<section class="teaching-modes">`：1對1 / 1對2 規則說明卡片（單堂 1.5 小時；1對2 支援跨年級／跨學科、教室可協助配對）。
- `<section class="programs">`：國小部（含升私校與英檢）、國中部（含會考與英檢）、高中部（含大考與英檢）3 欄全科卡片。
- `<section class="consultation-cta">`：教學追蹤流程 ＋ 直接來電洽詢 CTA（`tel:02-2509-0612`）與 `availability.html` 按鈕。

#### (3) `availability.html`（可預約時段 — DM 雙表版型）
- `<section class="page-header">`：`<h1>` 可預約時段 ＋ 副標「**彈性化的課程安排時間，讓孩子學習、生活都兼顧**」（不放「非上述時段亦可協調」）。
- `<section class="schedule-section">`：以溫暖卡片容器包覆**左右並排雙表格（桌機並排、平板/手機上下堆疊）**：
  - **左側｜平日排課表 (`<table class="schedule-table">`)**：
    - 表頭：`排課時間` | `星期一` | `星期二` | `星期三` | `星期四` | `星期五`
    - `13:30–15:00`：◎ | （空） | ◎ | ◎ | ◎
    - `15:00–16:30`：◎ | （空） | ◎ | ◎ | ◎
    - `17:00–18:30`：● | ● | ● | ● | ●
    - `18:30–20:00`：● | ● | ● | ● | ●
    - `20:00–21:30`：● | ● | ● | ● | ●
  - **右側｜週末排課表 (`<table class="schedule-table">`)**：
    - 表頭：`排課時間` | `星期六` | `星期日`
    - `09:00–10:30` ~ `16:30–18:00` 共 6 列：全部為 ●
  - **圖例列 (`<div class="schedule-legend">`)**：以純 CSS 繪製精緻一致的圖示標註 **`◎ 國小中低年級`** ｜ **`● 全年級適用`**（搭配 `aria-label` 無障礙語意）。

#### (4) `contact.html`（聯絡方式 — 已移除 Email，加入真實 LINE ID 與 QR Code）
- `<section class="page-header">`：`<h1>` 聯絡方式 ＋ 暹羅貓學生 `img/mascot-cat-front.png`（不設留言表單、不設 Email、不設來電流程說明區）。
- `<section class="contact-cards">`：3 張精實聯絡卡片（桌機/平板整齊格線、手機單欄）：
  1. **教室電話卡**：**`(02)-2509-0612`**（`href="tel:02-2509-0612"` 撥號按鈕 + `[data-copy="(02)-2509-0612"]` 一鍵複製按鈕）
  2. **官方 LINE 與 QR Code 卡**：顯示 LINE ID **`@027ibyhr`** ＋ `img/line-qrcode.png` 掃描 QR Code 圖片 ＋「加入官方 LINE」（`href="https://line.me/ti/p/@027ibyhr"`）＋ `[data-copy="@027ibyhr"]` 一鍵複製按鈕
  3. **營業時段與教室地址卡**：週一至五 `13:00–22:00`｜週六日 `09:00–18:00`、`104 臺北市中山區長春路 221 號 1 樓`（附 `transportation.html` 連結）

#### (5) `transportation.html`（交通資訊）
- `<section class="page-header">`：`<h1>` 交通資訊。
- `<section class="address-hero">`：完整地址 `104 臺北市中山區長春路 221 號 1 樓` ＋「開啟 Google 地圖導航」外部按鈕 ＋ `[data-copy]` 複製地址按鈕（不內嵌 iframe）。
- `<section class="transit-grid">`：純文字 3 張交通卡片（公車臺北大學臺北校區站右轉十步／捷運南京復興 8 分鐘・松江南京 11 分鐘／大同高中 5 分鐘・長春國小 7 分鐘）。
- `<section class="cta-banner">`：營業時段與立即來電 CTA（`tel:02-2509-0612`）。

#### (6) `our-space.html`（教室環境照 — 新增分頁）
- `<header class="site-header">`（`教室環境照` 為 `active`）
- `<main>`
  - `<section class="page-header">`：`<h1>` 教室環境照。
  - `<section class="environment-gallery">`：3 欄照片網格（桌機 3 欄、平板 2 欄、手機 1 欄）展示 3 張教室實景照片（`img/env-counter.jpg`、`img/env-study-booths.jpg`、`img/env-classroom.jpg`），**純照片卡片展示，不另外加上說明文字**（圖片內建完整 `alt` 屬性）。
- `<footer class="site-footer">` + `<div class="mobile-sticky-cta">`

### 3.3 外部共用 `script.js` 模組架構
- `initMobileNav()`：漢堡選單開合、同步 `aria-expanded`、支援 `Escape` 與點擊連結／外部自動收合。
- `initActiveNavLink()`：支援 6 頁路徑自動高亮 `.active` 與 `aria-current="page"`。
- `initCopyButtons()`：一鍵複製電話 `(02)-2509-0612`、LINE ID `@027ibyhr` 與地址，回饋「已複製！」後自動復原。

---

## 4. 網站專屬圖片素材清單 (`img/` 規劃)

> **定案說明**：全站 **100% 沿用用戶已上傳素材**（共 10 個檔案），不額外使用 AI 生成圖片。

| 序號 | 目標檔名（置於 `img/`） | 來源原檔對應 | 畫面描述與構圖重點 | 長寬比 | 應用頁面與版位 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 1 | `logo-horizontal.png` | 橫式 Logo 原檔 | 書本稻田圖標在左，「書田文理補習班」黑體及英文標語在右。 | 約 `5 : 1` | 全站 6 頁 `<header>` 導覽列 Logo |
| 2 | `logo-footer.png` | 圓形徽章 Logo 原檔 | 外圈環繞英文標語、內含圖標與「書田」字樣之圓形徽章。 | `1 : 1` | 全站 6 頁 `<footer>` 品牌識別區 |
| 3 | `logo-mark.png` | 純圖標 Mark 原檔 | 純書本深藍、梯田翠綠與金黃稻穗圖形標誌（無文字）。 | `1 : 1` | 全站 `<link rel="icon">` (Favicon) |
| 4 | `mascot-dog-front.png` | 黑柴老師正面原檔 | 戴眼鏡、穿白袍與深藍背心領帶的黑柴老師正面揮手插畫。 | 約 `2 : 3` | `index.html` Hero 區右側點綴 |
| 5 | `mascot-bird-front.png` | 麻雀學生正面原檔 | 穿白襯衫、綠領帶綠短褲並背書包的小麻雀學生插畫。 | 約 `2 : 3` | `services.html` 頁面標頭點綴 |
| 6 | `mascot-cat-front.png` | 暹羅貓學生正面原檔 | 穿白襯衫、黃格子百褶裙與黃蝴蝶結的暹羅貓學生插畫。 | 約 `2 : 3` | `contact.html` 頁面標頭點綴 |
| 7 | `line-qrcode.png` | **裁切自 DM 實拍圖** | 官方 LINE `@027ibyhr` 掃描加入 QR Code 方形黑白碼（須從 DM 照片精準裁切並轉正調亮白底對比，確保手機可掃描）。 | `1 : 1` | `contact.html` 官方 LINE 聯絡卡片 |
| 8 | `env-counter.jpg` | 接待櫃檯實景照 | 書田補習班明亮接待櫃檯與後方形象主牆（純照片無說明字）。 | `4 : 3` | `our-space.html` 第 1 張環境照 |
| 9 | `env-study-booths.jpg` | 獨立隔板座位實景照 | 木紋隔板、個人桌燈與雙人座椅 1對1/1對2 座位區（純照片無說明字）。 | `4 : 3` | `our-space.html` 第 2 張環境照 |
| 10 | `env-classroom.jpg` | 白板課室實景照 | 附白板與整齊藍色座椅木紋桌之室內課室環境（純照片無說明字）。 | `4 : 3` | `our-space.html` 第 3 張環境照 |

---

## 5. 施工前最後確認小提醒（唯獨 QR Code 畫質提醒）

除以下 1 項技術提醒外，其餘所有規格皆已完全清楚可施工：
- **官方 LINE QR Code (`img/line-qrcode.png`)**：目前僅有翻拍 DM 內頁的傾斜照片（`media_1796314411406_b9aaea64.jpg`），動工時我會從該照片中精準裁切、轉正並提高黑白對比度後轉存為 `img/line-qrcode.png`（並確認可被 QR 辨識）；若您手邊恰好有電腦原檔圖，也歡迎提供或之後直接覆蓋 `img/line-qrcode.png` 替換。
