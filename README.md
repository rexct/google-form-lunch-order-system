# Google Form Lunch Order System  
自動生成 Google 表單 + Sheets 統計 + 自訂便當工具

本專案是一個透過 **Google Apps Script (GAS)** 建立的  
**自動化便當訂餐與統計管理系統**。

它具有以下能力：

- 從 Google Drive 資料夾自動讀取 CSV 菜單
- 自動生成 Google Form（含每日菜單、多選、價格）
- 每天選項最後自動加入「無（$0）」項目
- 使用 CSV 檔案名稱作為表單的該日頁面標題
- 回應寫入 Google Sheets
- 自動統計每人總金額
- 自動統計每日餐點數量與每日總費用
- Google Sheets 自訂選單
  - 設定儲存格為「無（$0）」
  - 增加新餐點至儲存格（會彈出詢問視窗）

---

## 📦 功能總覽

### 📌 自動建立表單
- 從 CSV 讀取菜單（餐點名稱、價格）
- 允許使用者在送出後修改回覆
- 每天的分頁標題＝CSV 檔案名稱
- 每天的題目為「多選題」
- 自動添加「無（$0）」選項

### 📌 自動產生統計 Sheet
- 計算 **每人所有餐點的金額總和**
- 計算 **每天各餐點被選次數**
- 計算 **每天各餐點的總費用**

### 📌 Google Sheets 自訂選單工具
在試算表右側自訂選單「便當工具」：

1. **將選取儲存格改成：無（$0）**
2. **新增餐點到儲存格**（可彈出視窗輸入餐點名稱與價格）

---

## 🕋 系統流程圖（Mermaid）

flowchart TD

A[放入多個菜單 CSV\n至 Google Drive 資料夾] --> B[執行 GAS 建立表單]

--> C[依 CSV 自動產生每日菜單頁面]

--> D[自動加入 '無（$0）' 選項]

--> E[建立 Google Form 完成]


--> F[使用者填寫表單並送出]

--> G[回覆自動寫入 Google Sheets]


--> H[自訂選單功能]

--> H1[設定儲存格為無（$0）]

--> H2[新增餐點到儲存格]

--> I[統計腳本]

--> I1[每人總金額統計]

--> I2[每日餐點數量統計]

--> I3[每日餐點總費用]

---

# 從菜單圖片產生csv檔案提示詞
"這是一家便當店的菜單，產生一個csv檔案，在第一欄列出每個餐點名稱，第二欄列出第一欄餐點的價格，無法辨識價格時，價格寫0"

---

# 🚀 安裝使用方式

1. **將專案下載至本機：**
```
git clone https://github.com/rexct/google-form-lunch-order-system
```
2. **在 Google Drive 建立菜單資料夾並放入 CSV。**

3. **在 Google Sheets 開啟 Apps Script，貼上 src 程式碼。**

4. **設定：**
修改貼上的script中的 var folderId = "你的 Google Drive 資料夾 ID";

Google drive 資料夾網址是
```
https://drive.google.com/drive/u/0/folders/"你的 Google Drive 資料夾 ID"
```
5. **在google script 中按儲存後，執行 createMealSurveyFormFromDriveFolder()**

6. **google script 頁面下方的console 會產生表單網址和google 試算表網址。**

7. **把以下這個註解後的程式複製到產生的google 試算表的 apps script 內。**
```
//##################
// 複製到產生的 Google sheet 執行
//##################
```

#### Google 試算表 apps script 在Google 試算表頁面上方[擴充功能/Apps script]
刪除原本有的程式碼[ function myFunction() {}]後貼上複製的程式碼，
按儲存後執行 onOpen()



# 🇺🇸 English Version
🍱 Google Form Lunch Order Automation System

This project is a Google Apps Script (GAS) powered automation system that generates Google Forms based on menu CSV files in Google Drive, and automatically analyzes the responses in Google Sheets.

## ✨ Features
### 📌 Automatic Google Form Generation

- Reads multiple CSV menu files from a Google Drive folder

- Each CSV becomes one page in the form

- Each page includes a checkbox list of meals

- Automatically adds "None ($0)" option

- Page titles come from CSV filenames

- "Edit response after submit" enabled

### 📌 Google Sheets Automatic Statistics

- Total meal cost per user

- Daily meal selection count

- Total cost per meal (count × price)

- Automatic creation of summary sheets

### 📌 Google Sheets Custom Menu

- A custom menu Bento Tools is added:

1. **Set selected cell to "None ($0)"**

2. **Add a new meal to the selected cell**
(prompt user for name + price)

---

## 🕋 System Architecture (Mermaid)

flowchart TD

A[CSV menus stored in Google Drive] --> B[GAS creates Google Form]

--> C[CSV becomes daily page in form]

--> D[Auto add None ($0)]

--> E[Form ready]

--> F[User submits form]

--> G[Responses written to Sheets]

--> H[Custom Sheets Menu]

--> H1[Set to None ($0)]

--> H2[Add meal to cell]

--> I[Statistics Script]

--> I1[User total cost]

--> I2[Daily meal count]

--> I3[Daily total cost]


---

#🚀 Installation & Usage

1. **Clone the repository:**  
```
git clone https://github.com/rexct/google-form-lunch-order-system
```

2. **Create a folder in Drive and upload CSV menu files.**

3. **Open Apps Script inside Google Sheets and paste code from src/.**

4. **Set your Drive folder ID in script:**
```
var folderId = "YOUR_FOLDER_ID";
```
5. **Run:**
createMealSurveyFormFromDriveFolder()

- The Google form url and Google sheets url will display on the console on Google scripts page.

6. **Copy scripts to created Google Sheets's App script after this:**
```
//##################
// 複製到產生的 Google sheet 執行
//##################
```
7. **run Apps script in created Google sheets:**
onOpen()


8. **You will see custom menu in created Google sheets.**