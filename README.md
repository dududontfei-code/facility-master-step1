# Facility Master Step1 - Web Prototype

## 專案說明

這是「Facility_Master Step1」的 Web Prototype，使用 React + TypeScript + Vite 開發。

## 專案結構

```
facility-master-step1/
├── src/
│   ├── pages/
│   │   ├── FacilityStep1Page.tsx    # L1: 主表單頁面
│   │   └── FacilityStep1Page.css    # 主表單樣式
│   ├── modals/
│   │   ├── FacilityPicModal.tsx      # L2: 担当者情報 Modal
│   │   ├── FacilityACCTimeModal.tsx  # L2: Check-IN/OUT 設定 Modal
│   │   ├── FacilityTimeModal.tsx     # L2: 営業時間設定 Modal (RST/SPT/VHL)
│   │   └── Modal.css                 # Modal 共用樣式
│   ├── types.ts                      # TypeScript 型別定義
│   ├── App.tsx                       # 根元件
│   ├── main.tsx                      # 入口檔案
│   └── index.css                     # 全域樣式
├── index.html                        # HTML 模板
├── package.json                      # 專案依賴
├── tsconfig.json                     # TypeScript 設定
├── vite.config.ts                    # Vite 設定
└── README.md                         # 說明文件
```

## 功能說明

### L1: Facility_Master_Step1_Common（主表單）

1. **事前確認・インバウンド受入**
   - Radio 選擇：可能／不可
   - 選「不可」時顯示「原因」多行文字欄位（必填）
   - 選「不可」時自動將「有・無効」設為「無効」

2. **基本情報**
   - 都道府県（下拉選單，必填）
   - 施設種類（複選：ACC/RST/SPT/VHL/OTH，必填）
   - 宿泊タイプ（施設種類含 ACC 時顯示，必填）
   - 星付（施設種類含 ACC 時顯示）
   - 日文/英文/中文名稱（日文必填）
   - 略称（必填）
   - TEL/FAX/E-mail（TEL、E-mail 必填）
   - 住所（必填）
   - 公式サイト

3. **予約要否**
   - Radio 選擇：要／不要

4. **連絡方法**
   - 複選：システム／E-mail／Fax／施設マニュアル
   - TODO: 根據 PDF 實作互斥邏輯

5. **動態摘要區塊**
   - Check-IN/OUT 設定摘要（施設種類含 ACC 時顯示）
   - 営業時間設定摘要（施設種類含 RST/SPT/VHL 時顯示）
   - 担当者情報

6. **メモ**
   - 多行文字欄位

7. **有・無効**
   - Radio 選擇：有効／無効（預設有効）
   - インバウンド受入為「不可」時，此欄位自動設為「無効」且不可編輯

### L2: 子表單 Modal

#### Facility_PIC（担当者情報）
- 由主畫面「担当者情報」區塊的「＋ 新規」按鈕開啟
- 支援多筆記錄
- 欄位：
  - 名前（必填）
  - 部署
  - 役職
  - TEL（可選擇使用代表 TEL）
  - FAX（可選擇使用代表 FAX）
  - E-mail（必填）
  - 発送リスト（checkbox）
  - 主要担当（checkbox，多筆中只能有一個主要担当）

#### Facility_ACC_Time（Check-IN/OUT 設定）
- 由主畫面「Check-IN/OUT 設定」區塊的齒輪 Icon 開啟（施設種類含 ACC 時才可用）
- 支援多筆設定（依建立時間排序）
- 欄位：
  - Check-IN時間（必填）
  - Check-OUT時間（必填）
  - Early/Late Check-IN 可能（checkbox）
  - Early/Late Check-IN 時間與追加料金（可能時顯示）
  - Early/Late Check-OUT 可能（checkbox）
  - Early/Late Check-OUT 時間與追加料金（可能時顯示）
  - 備註
  - 有・無効

#### Facility_RST/SPT/VHL_Time（営業時間設定）
- 由主畫面「営業時間設定」區塊的齒輪 Icon 開啟（施設種類含 RST/SPT/VHL 時顯示）
- 支援多筆設定
- 欄位：
  - 期間/曜日により設定（あり／なし）
  - 期間 From/To（あり時必填）
  - 曜日複選（あり時顯示）
  - 時間（開始/終了，必填）
  - 備註
  - 有・無効

## 安裝與執行

```bash
# 安裝依賴
npm install

# 開發模式
npm run dev

# 建置
npm run build

# 預覽建置結果
npm run preview
```

## 驗證規則

- 必填欄位未填時，會在欄位下方顯示紅色錯誤訊息
- 表單驗證在「下書き保存」和「次へ▶」按鈕點擊時執行
- 驗證失敗時會顯示 alert 提示

## 資料儲存

目前使用前端 state 管理，所有資料存在 React component state 中：
- 主表單資料：`FacilityStep1Page` 的 `formData` state
- 子表單資料：`pics`、`accTimes`、`facilityTimes` state

「下書き保存」按鈕目前會將所有資料 console.log 輸出。

## TODO

根據 PDF 規格，以下項目需要後續確認或實作：
1. 連絡方法的互斥邏輯（PDF 中提到的互斥規則）
2. 追加料金單位的 Master Table/SELECT 資料來源（目前使用 hard-code）
3. 其他 PDF 中提到的商業規則

## 備註

- 所有 ID 使用 `crypto.randomUUID()` 生成
- UI 使用基本的 HTML/CSS，未使用第三方 UI 框架
- 樣式設計簡潔，重點在於功能正確性
