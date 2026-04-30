# volume_calc 操作手冊

## 1. 文件目的

本手冊用來說明 `volume_calc` app 的用途、啟動方式、畫面操作流程、主要計算規則、檔案結構、後續維護方式，以及常見問題處理方法。

這份手冊的目標是讓以下幾種情境都能直接上手：

- 第一次接手這個 app 的開發者
- 需要操作平台進行試算的使用者
- 需要修改法規表格內容的人員
- 未來要交接或維護專案的成員

---

## 2. App 功能概述

`volume_calc` 是一個 Django app，用來提供「臺北市都市更新建築容積獎勵」相關的試算功能。  
目前畫面上的主要用途如下：

- 輸入基地基本資料
- 自動計算法定容積
- 計算本案可申請之獎勵上限
- 逐條輸入或選擇都更獎勵值
- 自動計算各條文的獎勵面積
- 顯示各分段小計、總計與合計

目前平台名稱為：

- `臺北市都市更新建築容積獎勵計算平台`

---

## 3. 目前畫面包含哪些區塊

目前前台主要分成兩個區塊。

### 3.1 左側：基地基本資料

使用者可輸入或修改：

- `基地面積 (㎡)`
- `建物原容積 (㎡)`
- `使用分區`
- `容積率(%)`

系統會即時自動計算：

- `法定容積 = 基地面積 × 容積率`

### 3.2 右側：功能分頁

目前畫面保留兩個主要分頁：

- `可申請獎勵上限`
- `都更獎勵`

原本的 `建築量體分析表` 分頁目前已被隱藏，不會在畫面上顯示，但相關後端讀取與前端公式引擎程式碼仍保留在專案中。

---

## 4. URL 與進入方式

### 4.1 路由設定

`volume_calc` 的 URL 定義在：

- [urls.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\urls.py)

目前 app 內部路由只有一條：

- `''` 對應 `CalculatorView`

若此 app 被主專案掛載在 `/volume-calc/`，則實際頁面網址通常為：

```text
http://127.0.0.1:8000/volume-calc/
```

### 4.2 啟動方式

在專案根目錄執行：

```powershell
venv\Scripts\python manage.py runserver
```

啟動後開啟：

```text
http://127.0.0.1:8000/volume-calc/
```

若畫面修改後未更新，請在瀏覽器按：

```text
Ctrl + F5
```

這會強制重新整理靜態資源與模板內容。

---

## 5. 預設值說明

頁面初始值由後端 `CalculatorView` 傳入，定義在：

- [views.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\views.py)

目前預設值為：

- `default_base_area = 1029`
- `default_original_volume = 2000`
- `default_zone_type = 第三種住宅區`
- `default_volume_ratio = 2.25`

前端畫面上顯示的容積率輸入欄位，採用百分比方式輸入：

- 後端預設 `2.25`
- 前端顯示為 `225`

換句話說：

- 使用者輸入 `225`
- 系統會視為 `225%`
- 內部再換算成 `2.25`

---

## 6. 使用者操作流程

以下是建議的標準操作順序。

### 步驟 1：輸入基地基本資料

在左側卡片輸入：

- 基地面積
- 建物原容積
- 使用分區
- 容積率(%)

注意：

- `容積率(%)` 欄位輸入的是百分比數字，不需要再自行加 `%`
- 例如輸入 `225`，系統會視為 `225%`

### 步驟 2：確認法定容積

左側下方會顯示：

- `法定容積 (基地面積 × 容積率)`

這個值會作為後續所有獎勵面積計算的基礎。

### 步驟 3：查看「可申請獎勵上限」

切到右側 `可申請獎勵上限` 分頁，可看到三種上限計算方式：

- `1.2倍原容積`
- `原容積 + 0.3倍法定容積`
- `法定容積 + 0.5倍法定容積`

系統會取三者中的最大可申請值作為：

- `合計允建容積上限 (本案可申請)`

### 步驟 4：切換到「都更獎勵」

在 `都更獎勵` 分頁中，使用者可以逐條輸入或選擇獎勵值。

欄位通常包含：

- 法規
- 項目
- 獎勵基準
- 核計說明
- 擬申請獎勵值(%)
- 獎勵面積(㎡)

### 步驟 5：輸入各條文獎勵值

不同列會用不同輸入方式：

- 有些是下拉選單
- 有些是數字輸入框

例如：

- `0 / 2 / 3 / 4` 等固定值，通常用 `select`
- 可以自由試算的條文，通常用 `input type="number"`

### 步驟 6：查看各列自動換算結果

每列的 `獎勵面積(㎡)` 都是即時計算，公式為：

```text
獎勵面積 = 法定容積 × (擬申請獎勵值 / 100)
```

### 步驟 7：查看小計與總計

目前表格中已經整理出多個彙總列，包括：

- `都市更新建築容積獎勵辦法` 小計
- `臺北市都市更新建築容積獎勵辦法` 小計
- `都更容獎總計`
- `臺北市大眾運輸導向(TOD)開發許可獎勵` 小計
- 底部 `合計`

底部 `合計` 目前統計範圍為：

- `都更容獎總計`
- `臺北市大眾運輸導向(TOD)開發許可獎勵` 小計
- `容積移轉`
- `增額容積`

底部 `合計` 會同時顯示：

- `擬申請獎勵值`
- `獎勵面積`

---

## 7. 計算邏輯說明

前端核心計算邏輯位於：

- [calculator.ts](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\ts\calculator.ts)
- [calculator.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\calculator.js)

實際頁面載入的是 `calculator.js`。

### 7.1 法定容積

公式：

```text
statutoryVolume = baseArea × volumeRatio
```

其中：

- `baseArea` = 基地面積
- `volumeRatio` = 容積率的小數形式

例如：

- 使用者輸入 `225`
- 前端換算後 `volumeRatio = 2.25`

### 7.2 可申請獎勵上限

系統會計算三種方案，並取最大值：

```text
c1 = originalVolume × 1.2 - originalVolume
c2 = (originalVolume + statutoryVolume × 0.3) - statutoryVolume
c3 = (statutoryVolume + statutoryVolume × 0.5) - statutoryVolume
maxAllowedReward = max(c1, c2, c3)
```

### 7.3 各列獎勵面積

每條獎勵規則的面積計算方式：

```text
statutoryVolume × (rule_x / 100)
```

### 7.4 底部合計

底部 `合計` 採用 `TOTAL_REWARD_RULE_KEYS` 這組規則欄位：

- `rule_1 ~ rule_12`
- `rule_14 ~ rule_22`
- `rule_26 ~ rule_30`
- `rule_32`
- `rule_33`

不包含：

- `rule_25`

也就是說，`臺北市防災型都市更新細部計畫` 目前不會算進底部 `合計`。

### 7.5 百分比與面積合計

前端合計方式：

```text
totalRewardPercent = 指定規則百分比總和
totalRewardArea = statutoryVolume × (totalRewardPercent / 100)
```

---

## 8. 規則欄位對照概念

前端將各列輸入值保存在 `rules` 物件中，例如：

- `rule_1`
- `rule_2`
- `rule_3`
- ...

這些欄位在模板中透過 Alpine.js 綁定，例如：

```html
x-model.number="rules.rule_1"
```

因此如果你要：

- 新增一列獎勵規則
- 修改一列的預設值
- 調整合計邏輯

通常都需要同時檢查：

1. `calculator.html`
2. `calculator.ts`
3. `calculator.js`

---

## 9. 前端技術與角色分工

### 9.1 模板

檔案：

- [calculator.html](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\templates\volume_calc\calculator.html)

負責內容：

- 頁面 HTML 結構
- Alpine.js 綁定
- 表格欄位與各法規列內容
- 小計與總計列位置
- 頁面中的 Django template 語法

### 9.2 樣式

檔案：

- [calculator.css](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\css\calculator.css)

負責內容：

- `product-shell`
- `product-card`
- `section-head`
- `urban-reward-table`
- 直式文字 `.vertical-label`

### 9.3 Tailwind 設定

檔案：

- [tailwind-config.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\tailwind-config.js)

負責內容：

- Tailwind CDN 模式下的擴充色票

### 9.4 前端計算邏輯

檔案：

- [calculator.ts](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\ts\calculator.ts)
- [calculator.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\calculator.js)

目前瀏覽器實際載入的是：

- `calculator.js`

`calculator.ts` 是原始 TypeScript 來源。

---

## 10. 建築量體分析表功能現況

雖然目前前台分頁已關閉，但後端和前端仍保留建築量體分析表的資料處理能力。

### 10.1 後端來源

後端會從 `reference` 資料夾下尋找第一個 `.xlsx` 檔案，並讀取特定工作表：

- 第 3 張工作表：`北市建築量體`
- 第 4 張工作表：`新北建築量體`

實作位於：

- [views.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\views.py)

### 10.2 顯示欄位限制

目前後端會隱藏部分欄位：

- 北市建築量體隱藏第 8、9 欄
- 新北建築量體隱藏第 8、9、10 欄

### 10.3 前端公式引擎

TypeScript 中的 `BuildingMassFormulaEngine` 仍然存在，功能包括：

- 讀取 Excel 公式
- 重新計算公式欄位
- 處理百分比格式
- 監聽輸入欄位變動並重算結果

目前這段程式雖仍保留，但因對應分頁已隱藏，所以一般使用者在畫面上不會操作到。

---

## 11. 常見維護情境

### 11.1 修改平台名稱

請修改：

- [calculator.html](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\templates\volume_calc\calculator.html)

位置通常在頁面 header 的 `<h1>`。

### 11.2 修改容積率預設值

請修改後端預設：

- [views.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\views.py)

欄位：

- `default_volume_ratio`

注意：

- 後端使用的是小數，例如 `2.25`
- 前端輸入欄顯示的是 `225`

### 11.3 修改某條法規列的說明文字

請修改：

- [calculator.html](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\templates\volume_calc\calculator.html)

通常直接改表格中的對應 `<td>` 內容即可。

### 11.4 新增一列法規獎勵

建議檢查以下三個地方：

1. `calculator.html`
2. `calculator.ts`
3. `calculator.js`

你需要處理的項目通常包括：

- 新增表格列
- 綁定新的 `rules.rule_x`
- 設定預設值
- 若要納入底部合計，加入 `TOTAL_REWARD_RULE_KEYS`

### 11.5 修改底部合計範圍

請修改：

- [calculator.ts](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\ts\calculator.ts)
- [calculator.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\calculator.js)

目標常數：

- `TOTAL_REWARD_RULE_KEYS`

### 11.6 修改小計列位置或文字

請修改：

- [calculator.html](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\templates\volume_calc\calculator.html)

注意：

- 若小計列位在有 `rowspan` 的區塊中，`colspan` 很容易因欄位數錯位而跑版
- 目前經驗上，在有左側直式分類儲存格的區段，小計列通常要特別注意欄數是否對齊

### 11.7 修改表格底色或框線

請修改：

- [calculator.css](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\css\calculator.css)

---

## 12. 開發者操作建議

### 12.1 修改模板後

通常只需要：

1. 儲存檔案
2. 確認 Django server 還在跑
3. 回到瀏覽器按 `Ctrl + F5`

### 12.2 修改 `calculator.js` 或 `calculator.css` 後

通常也建議：

1. 儲存檔案
2. 回到瀏覽器按 `Ctrl + F5`

### 12.3 修改 `calculator.ts` 後

如果你是直接讓瀏覽器讀 `calculator.js`，那麼只改 `calculator.ts` 不會自動生效。  
你需要：

1. 同步更新 `calculator.js`
2. 或執行 TypeScript 編譯流程，重新產出 `calculator.js`

如果沒有重新編譯，畫面仍會使用舊版 `calculator.js`。

---

## 13. 常見問題排查

### 問題 1：我改了畫面文字，但網頁沒變

請依序檢查：

1. 你改的是不是目前實際使用的檔案
2. Django server 是否仍在執行
3. 是否對該頁面做了 `Ctrl + F5`
4. 是否有多個 server 同時佔用同一個 port

### 問題 2：我改了 TypeScript，但畫面沒變

原因通常是：

- 瀏覽器實際載入的是 `calculator.js`

解法：

- 同步修改 `calculator.js`
- 或重新編譯 TypeScript

### 問題 3：表格突然錯位

常見原因：

- `rowspan` 與實際列數不一致
- `colspan` 寫錯
- 有左側分類欄存在時，小計列欄數沒算準

### 問題 4：中文變成亂碼

常見原因：

- 檔案編碼異常
- 使用非 UTF-8 儲存
- 讀取外部 Excel 或文本時編碼不一致

建議：

- 盡量統一使用 UTF-8

### 問題 5：reference 資料夾裡的 Excel 更新後，建築量體資料讀不到

請檢查：

1. `reference` 資料夾內是否有 `.xlsx`
2. 檔案是否仍為原先預期的工作表順序
3. 工作表內容是否仍有公式快取值

---

## 14. 重要檔案總表

### 核心後端

- [views.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\views.py)
- [urls.py](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\urls.py)

### 核心前端

- [calculator.html](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\templates\volume_calc\calculator.html)
- [calculator.css](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\css\calculator.css)
- [tailwind-config.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\tailwind-config.js)
- [calculator.ts](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\ts\calculator.ts)
- [calculator.js](C:\Users\08077\vibecoding\CoDevStudio\volume_calc\static\volume_calc\js\calculator.js)

---

## 15. 建議交接說明

如果未來要把這個 app 交給其他人，建議至少口頭或文件補充以下幾件事：

- `calculator.js` 是目前實際被瀏覽器載入的檔案
- `calculator.ts` 是原始 TypeScript 檔
- 修改計算邏輯時，請確認 JS 與 TS 是否同步
- `reference` 資料夾中的 Excel 仍會被後端讀取
- 建築量體分析表前端雖已隱藏，但相關程式仍存在

---

## 16. 結語

這個 app 目前已經不只是單純表單，而是一個包含：

- Django 後端預設值與 Excel 載入
- Django template 畫面組裝
- Alpine.js 即時計算
- TypeScript / JavaScript 前端邏輯
- Tailwind CDN + 自訂樣式

的完整試算頁面。

因此之後維護時，建議養成一個習慣：

每次改動前先判斷這次變更屬於哪一層：

- 後端資料
- 模板結構
- 前端計算
- 樣式

這樣會比較不容易改錯地方，也比較容易快速定位問題。
