
/* APTct offline file import. Everything is read and computed in this browser. */
(function () {
  "use strict";

  function parseCSV(text) {
    text = String(text).replace(/^\uFEFF/, "");
    var rows = [];
    var row = [];
    var field = "";
    var inQuotes = false;
    var closedQuote = false;
    var line = 1;
    var rowLine = 1;
    function finishRow() {
      row.push(field);
      rows.push({ fields: row, line: rowLine });
      row = [];
      field = "";
      closedQuote = false;
      rowLine = line;
    }
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else { inQuotes = false; closedQuote = true; }
        } else {
          field += ch;
          if (ch === "\n") line++;
          else if (ch === "\r" && text[i + 1] !== "\n") line++;
        }
        continue;
      }
      if (ch === ",") {
        row.push(field); field = ""; closedQuote = false;
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        line++;
        finishRow();
      } else if (ch === '"') {
        if (field.trim() !== "" || closedQuote) throw new Error("Unexpected quote on line " + line + ".");
        field = ""; inQuotes = true;
      } else if (closedQuote) {
        if (ch !== " " && ch !== "\t") throw new Error("Unexpected text after a quote on line " + line + ".");
      } else {
        field += ch;
      }
    }
    if (inQuotes) throw new Error("Unclosed quoted field on line " + rowLine + ".");
    if (field !== "" || row.length > 0 || closedQuote) finishRow();
    return rows;
  }

  function readFile(file) {
    if (typeof file.text === "function") return file.text();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Unable to read this file. Please choose it again.")); };
      reader.readAsText(file, "UTF-8");
    });
  }

  function rowsForImport(text, hasHeader) {
    var rows = parseCSV(text).filter(function (row) {
      return row.fields.some(function (field) { return field.trim() !== ""; });
    });
    if (hasHeader && rows.length) rows.shift();
    if (!rows.length) throw new Error("This file has no transcription rows. Check the column-name option.");
    return rows;
  }

  function yieldToBrowser() {
    return new Promise(function (resolve) { setTimeout(resolve, 0); });
  }

  async function importCSVFile(file, hasHeader, progress) {
    if (!file) throw new Error("Please choose a CSV or TXT file first.");
    if (!/\.(csv|txt)$/i.test(file.name)) throw new Error("Please choose a CSV or TXT file.");
    if (file.size > 10 * 1024 * 1024) throw new Error("Please choose a file no larger than 10 MB.");
    var rows = rowsForImport(await readFile(file), hasHeader);
    var results = [];
    var errors = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      try {
        var first = row.fields[0].trim();
        var second = row.fields.length === 1 ? first : row.fields[1].trim();
        var firstTokens = Array.from(first);
        var secondTokens = Array.from(second);
        if (!firstTokens.length || !secondTokens.length) throw new Error("Both transcription columns need a value.");
        if (firstTokens.length > 300 || secondTokens.length > 300) throw new Error("Each transcription can contain up to 300 characters.");
        var comparison = window.APTCTEngine.compare(firstTokens, secondTokens);
        results.push({ first: firstTokens, second: secondTokens, result: comparison });
      } catch (error) {
        errors.push("Line " + row.line + ": " + error.message);
      }
      if ((i + 1) % 20 === 0) {
        if (progress) progress(i + 1, rows.length);
        await yieldToBrowser();
      }
    }
    var added = processCSVResults(results);
    return { processed: results.length, added: added, skipped: errors.length, errors: errors };
  }

  window.APTCTOffline = { parseCSV: parseCSV, rowsForImport: rowsForImport, importCSVFile: importCSVFile };

  $(function () {
    $("form").on("submit", function (event) { event.preventDefault(); });
    var button = document.getElementById("uploadFileButton");
    var status = document.getElementById("csvImportStatus");
    button.addEventListener("click", async function () {
      button.disabled = true;
      status.className = "mt-3 text-muted";
      status.textContent = "Reading and comparing...";
      try {
        var file = document.getElementById("fileUpload").files[0];
        var report = await importCSVFile(file, document.getElementById("csvHasHeader").checked,
          function (done, total) { status.textContent = "Compared " + done + " of " + total + " rows..."; });
        var message = "Added " + report.added + " comparison" + (report.added === 1 ? "" : "s") + ".";
        if (report.processed > report.added) message += " " + (report.processed - report.added) + " consecutive duplicate" + (report.processed - report.added === 1 ? " was" : "s were") + " already included.";
        if (report.skipped) {
          message += " Skipped " + report.skipped + " invalid row" + (report.skipped === 1 ? "" : "s") + ".";
          status.className = "mt-3 text-danger";
          status.textContent = message;
          var list = document.createElement("ul");
          report.errors.slice(0, 5).forEach(function (error) {
            var item = document.createElement("li"); item.textContent = error; list.appendChild(item);
          });
          if (report.errors.length > 5) {
            var more = document.createElement("li");
            more.textContent = "And " + (report.errors.length - 5) + " more invalid rows.";
            list.appendChild(more);
          }
          status.appendChild(list);
          showInfoMessage(message);
        } else {
          status.className = "mt-3 text-success";
          status.textContent = message;
          showInfoMessage(message);
          $("#importmodal").modal("hide");
        }
      } catch (error) {
        status.className = "mt-3 text-danger";
        status.textContent = error.message;
        showErrorMessage(error.message);
      } finally {
        button.disabled = false;
      }
    });
    $("#importmodal").on("show.bs.modal", function () {
      status.textContent = "";
    });
    document.addEventListener("paste", function (event) {
      if ($(event.target).is("input, textarea, select") ||
          $(event.target).closest("[contenteditable]").length || $(".modal.show").length) return;
      var value = event.clipboardData && event.clipboardData.getData("text/plain");
      if (value) { event.preventDefault(); pasteTranscriptionText(value); }
    });
    if (!window.APTCTEngine) showErrorMessage("The calculation file could not be loaded. Keep all files in this folder together.");
  });
})();
