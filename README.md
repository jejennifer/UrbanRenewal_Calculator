# 容積試算平台

這個專案是「都市更新 / 容積獎勵 / 建築量體」試算平台，目前保留兩套使用方式：

1. `react_frontend`
   主要開發版本。平常調整畫面、表格、輸入行為、前端計算時，使用這一套。
2. `volume_calc` + 最小 Django 專案
   備用版本。需要用 Django 路由開頁面時才使用。

## 目前開發定位

這個專案目前的工作模式可以簡單記成：

- `React = 主開發環境`
- `Django = 備用 / 整合時使用`

## 專案結構

```text
react_frontend/   React + Vite 前端
volume_calc/      Django app（備用）
CoDevStudio/      最小 Django project 設定
templates/        Django base template
reference/        Excel 參考資料
```

## 功能內容

平台目前包含三個主要頁籤：

- `可申請獎勵上限`
- `都更獎勵`
- `建築量體`

其中：

- React 版負責主要 UI、輸入欄位、表格排版與前端計算流程
- Django 備用版會從 `reference/` 內的 Excel 讀取資料，提供舊版頁面顯示

## 建議開發方式

平常開發請優先使用 React 版。

### 啟動 React 前端

需求：

- Node.js 20+
- npm

安裝：

```bash
cd react_frontend
npm install
```

啟動：

```bash
npm run dev
```

網址：

```text
http://127.0.0.1:5173
```

## Django 備用版

只有在你需要測 Django 頁面、保留舊版路由、或確認備用版本還能開時，才需要用 Django。

### 啟動 Django 備用版

需求：

- Python 3.12+ 
- pip
- 虛擬環境 `venv`

安裝：

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

啟動：

```bash
python manage.py runserver 127.0.0.1:8000
```

網址：

```text
http://127.0.0.1:8000/volume-calc/
```

## Python requirements

目前 Django 備用版只保留最小依賴：

- `Django~=5.2.0`
- `openpyxl==3.1.5`

用途：

- `Django`：提供 `manage.py`、routing、template rendering
- `openpyxl`：讀取 `reference/` 中的 Excel 工作簿

## React requirements

React 依賴寫在：

- [react_frontend/package.json](react_frontend/package.json)

主要包含：

- `react`
- `react-dom`
- `vite`
- `typescript`
- `tailwindcss`
- `eslint`

## 參考資料

`reference/` 內放的是這個試算平台使用的 Excel 參考資料。  
如果你要比對表格內容、欄位名稱、公式來源，通常會從這裡開始。