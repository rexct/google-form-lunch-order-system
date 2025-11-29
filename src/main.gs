// 主程序：建立表單與試算表
function createMealSurveyFormFromDriveFolder() {
  // 1. 參數設定
  var names = ["Tom",
  "Jimmy",
"Merry",
"John"];

  var folderId = "XXXXXXXXXXXXXXXXXXXXX"; // <-- 請改成你的資料夾ID

  // 2. 讀取 CSV 檔案（依名稱排序）
  var folder = DriveApp.getFolderById(folderId);
  var files = [];
  var fileIter = folder.getFiles();
  while (fileIter.hasNext()) {
    files.push(fileIter.next());
  }
  files.sort(function(a, b) {
    return a.getName().localeCompare(b.getName(), 'zh-Hant', {numeric:true});
  });

  // 3. 建立 Google Form
  var form = FormApp.create("五天便當調查表");
  form.setDescription("請填寫每天要訂的便當");
  // form.setAllowResponseEdits(true); // 允許使用者回覆後再修改

  // 第一頁選姓名
  form.addMultipleChoiceItem()
      .setTitle('請選擇您的姓名')
      .setChoiceValues(names)
      .setRequired(true);
  if (files.length > 0) form.addPageBreakItem().setTitle('第一天餐點選擇');

  // 4. 產生每天餐點題目（多選）
  for (var i = 0; i < files.length; i++) {
    var menuTitle = '第' + (i + 1) + '天餐點選擇';
    if (i > 0) form.addPageBreakItem().setTitle(menuTitle);

    // 取得檔名（移除副檔名 .csv）
    var fileName = files[i].getName().replace(/\.csv$/i, "");

    var csvContent = files[i].getBlob().getDataAsString('utf-8');
    var lines = csvContent.split('\n');
    var mealChoices = [];
    for (var j = 1; j < lines.length; j++) { // 跳過標題
      var row = lines[j].trim();
      if (row === "") continue;
      var cols = row.split(',');
      mealChoices.push(cols[0] + "（$" + cols[1] + "）");
    }

  // ✅ 在最後加入一個「無（$0）」選項
  mealChoices.push("無（$0）");

    form.addCheckboxItem()
      .setTitle(menuTitle + '：' + fileName + '（可多選）')
      .setChoiceValues(mealChoices)
      .setRequired(true);
  }

  // 5. 建立 Google Sheets 並關聯表單
  var sheet = SpreadsheetApp.create("五天便當調查結果");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log("表單網址: " + form.getPublishedUrl());
  Logger.log("試算表網址: " + sheet.getUrl());

  // // 6. 在 Sheet 裡新增統計頁與自訂選單（按鈕需手動加入）
  // setupSpreadsheet(sheet.getId(), names);
}

// 設定試算表：新增統計表並建立選單
function setupSpreadsheet(spreadsheetId, names) {
  var ss = SpreadsheetApp.openById(spreadsheetId);
  // 新增或清空統計工作表
  var statSheet = ss.getSheetByName("金額統計");
  if (!statSheet) {
    statSheet = ss.insertSheet("金額統計");
  }
  statSheet.clear();
  statSheet.getRange(1, 1, 1, 2).setValues([["姓名","總金額"]]);
  for (var i = 0; i < names.length; i++) {
    statSheet.getRange(i + 2, 1).setValue(names[i]);
  }

  // 建立自訂選單讓使用者點擊觸發
  ScriptApp.newTrigger('onOpen')
    .forSpreadsheet(ss)
    .onOpen()
    .create();

  // 立即執行 onOpen 初始化選單（因 ScriptApp 新增觸發器需時間）
  onOpen();
}

//##################
// 複製到產生的 Google sheet 執行
//##################

// 自訂選單
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('餐點統計')
    .addItem('全部更新', 'updateAll')
    .addItem('計算每天訂購量', 'countDailyMealSelections')
    .addItem('計算金額總和', 'calculateMealTotals')
    .addToUi();

    ui.createMenu("便當工具")
    .addItem("取消選取的訂單", "setCellToNone")
    .addItem("加入新餐點到儲存格", "addMealToCell")
    .addToUi();
}

// 計算每人餐點總金額並寫入「金額統計」頁
function calculateMealTotals() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  var respSheet = sheets[0];  // 假設第一頁是回應表單
  var statSheetName = "金額統計";

  var statSheet = ss.getSheetByName(statSheetName);
  if (!statSheet) {
    statSheet = ss.insertSheet(statSheetName);
    statSheet.getRange(1, 1, 1, 2).setValues([["姓名","總金額"]]);
  } else {
    statSheet.getRange(2, 2, statSheet.getLastRow(), 1).clearContent(); // 清除舊結果
  }

  // 從統計頁抓姓名
  var names = respSheet.getRange(2, 2, respSheet.getLastRow() - 1, 1).getValues().flat();

  // 找姓名欄與餐點欄
  var header = respSheet.getRange(1, 1, 1, respSheet.getLastColumn()).getValues()[0];

  var nameCol = header.indexOf("請選擇您的姓名");

  if (nameCol < 0) nameCol = 1; // 預設B欄
  var startMealCol = 2; // C欄開始
  var endMealCol = respSheet.getLastColumn() - 1;

  // 讀回應資料
  var data = respSheet.getRange(2, 1, respSheet.getLastRow()-1, respSheet.getLastColumn()).getValues();



  // Regex 抓價格
  var priceRegex = /[$＄]([0-9]+)/;

  var totals = {};
  names.forEach(n => totals[n] = 0);

  for (var i = 0; i < data.length; i++) {
    var row = data[i];

    var person = row[nameCol];

    if (!names.includes(person)) continue;

    for (var c = startMealCol; c <= endMealCol; c++) {
      var cellVal = row[c];

      if (!cellVal) continue;
      var meals = cellVal.toString().split(",");

      meals.forEach(function(meal) {
        var match = meal.match(priceRegex);
        if (match && match[1]) {
          totals[person] += parseInt(match[1]);
        }
      });
    }
  }

  console.log(totals);

  // 寫入結果
  var output = [];
  for (var i = 0; i < names.length; i++) {
    output.push([names[i], totals[names[i]]]);
  }
  console.log(output);
  statSheet.getRange(2, 1, output.length, 2).clearContent();
  statSheet.getRange(2, 1, output.length, 2).setValues(output);
}

function countDailyMealSelections() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var respSheet = ss.getSheets()[0]; // 回應工作表
  var statSheetName = "每日餐點數量統計";
  
  // 取得或新增統計工作表
  var statSheet = ss.getSheetByName(statSheetName);
  if (!statSheet) {
    statSheet = ss.insertSheet(statSheetName);
  }
  statSheet.clear();
  
  var dataRange = respSheet.getDataRange();
  var data = dataRange.getValues();
  
  var header = data[0];
  var startMealCol = 2; // C欄
  var endMealCol = 6;   // G欄
  
  var dailyCount = {};
  for (var d = startMealCol; d <= endMealCol; d++) {
    dailyCount[d] = {};
  }
  
  // 正則表達式：擷取餐點名稱與價格
  var priceRegex = /（\$(\d+)）$/; // 抓餐點名稱最後的（$價格）
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    for (var d = startMealCol; d <= endMealCol; d++) {
      var cellVal = row[d];
      if (!cellVal) continue;
      var meals = cellVal.toString().split(",").map(m => m.trim());
      var uniqueMeals = Array.from(new Set(meals));
      
      uniqueMeals.forEach(function(meal) {
        if (meal.length === 0) return;
        if (!(meal in dailyCount[d])) {
          dailyCount[d][meal] = 0;
        }
        dailyCount[d][meal]++;
      });
    }
  }
  
  // 輸出標題，新增第4欄「總費用」
  statSheet.getRange(1, 1, 1, 4).setValues([["日期","餐點名稱","被選數量","總費用"]]);
  
  var output = [];
  for (var d = startMealCol; d <= endMealCol; d++) {
    var dayNum = d - startMealCol + 1;
    var mealsCount = dailyCount[d];
    for (var mealName in mealsCount) {
      var count = mealsCount[mealName];
      var priceMatch = mealName.match(priceRegex);
      var price = priceMatch ? parseInt(priceMatch[1]) : 0;
      var totalPrice = price * count;
      output.push(["第" + dayNum + "天", mealName, count, totalPrice]);
    }
  }
  
  if (output.length > 0) {
    statSheet.getRange(2, 1, output.length, 4).setValues(output);
  }
}

function updateAll() {
  countDailyMealSelections();
  calculateMealTotals();
}

/****************************************************
 * 功能 1：把目前選取的儲存格改成「無（$0）」
 ****************************************************/
function setCellToNone() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const range = sheet.getActiveRange();

  if (!range) return;

  range.setValue("無（$0）");
}


/****************************************************
 * 功能 2：詢問餐點名稱與價格，加入選取儲存格後方
 ****************************************************/
function addMealToCell() {
  const ui = SpreadsheetApp.getUi();

  // 輸入餐點名稱
  const namePrompt = ui.prompt("新增餐點", "請輸入餐點名稱：", ui.ButtonSet.OK_CANCEL);
  if (namePrompt.getSelectedButton() !== ui.Button.OK) return;
  const mealName = namePrompt.getResponseText().trim();
  if (!mealName) {
    ui.alert("餐點名稱不能為空！");
    return;
  }

  // 輸入價格
  const pricePrompt = ui.prompt("新增餐點", "請輸入價格（數字即可，例如 80）：", ui.ButtonSet.OK_CANCEL);
  if (pricePrompt.getSelectedButton() !== ui.Button.OK) return;
  const priceText = pricePrompt.getResponseText().trim();
  if (!/^\d+$/.test(priceText)) {
    ui.alert("價格必須是數字！");
    return;
  }

  const newEntry = `${mealName}（$${priceText}）`; // 組合新餐點

  // 更新儲存格
  const sheet = SpreadsheetApp.getActiveSheet();
  const range = sheet.getActiveRange();

  range.getValues().forEach((row, r) => {
    row.forEach((cell, c) => {
      const oldText = cell ? cell.toString().trim() : "";
      let newText = "";

      if (oldText === "" || oldText === "無（$0）") {
        newText = newEntry; // 若原本是空或無，直接覆蓋
      } else {
        newText = oldText + ", " + newEntry; // 否則加到後面
      }

      range.getCell(r + 1, c + 1).setValue(newText);
    });
  });
}