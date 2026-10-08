//========== CREATOR ==========
// Ishaan Mishra
// ishaan.mishra@auburn.edu 
// ============================




//========================================================================================
// BEGIN - Util Functions
//========================================================================================
$.fn.animateHighlight = function (highlightColor, duration) {
	return new Promise((resolve, reject) => {
		var highlightBg = highlightColor || successColor;
		var animateMs = duration || 1000;
		var originalBg = this.css("backgroundColor");
		this.stop().css("background-color", highlightBg).animate({backgroundColor: originalBg}, animateMs, function(){
			resolve();
		});
	});
};

let successColor = "rgba(92, 184, 92, 0.5)";
let dangerColor = "rgba(217, 83, 79, 0.5)";
let warningColor = "rgba(240, 173, 78, 0.5)";

let comparisonsStorageKey = "aptctOfflineComparisons";
let summaryStorageKey = "aptctOfflineSummary";
const aptctMemoryStorage = Object.create(null);
let aptctSessionStorage = null;
try {
  const storage = window.sessionStorage;
  storage.setItem("aptctOfflineProbe", "1"); storage.removeItem("aptctOfflineProbe");
  aptctSessionStorage = storage;
} catch (error) { /* File URLs may disallow storage; use memory for this page. */ }
function aptctStorageGet(key) {
  try { return (aptctSessionStorage && aptctSessionStorage.getItem(key)) || aptctMemoryStorage[key] || null; }
  catch (error) { aptctSessionStorage = null; return aptctMemoryStorage[key] || null; }
}
function aptctStorageSet(key, value) {
  aptctMemoryStorage[key] = value;
  try { if (aptctSessionStorage) aptctSessionStorage.setItem(key, value); }
  catch (error) { aptctSessionStorage = null; }
}
function aptctStoredArray(key) {
  try { const value = JSON.parse(aptctStorageGet(key)); return Array.isArray(value) ? value : []; }
  catch (error) { return []; }
}
function escapeHTML(value) { return $("<span>").text(String(value)).html(); }

let comparisonsTableBody = $('#comparisons table tbody');
let summaryTableBody = $('#summary table tbody');


function getComparisonsFromStorage(){
	return aptctStoredArray(comparisonsStorageKey);
}
function setComparisonsInStorage(comparisons){
	aptctStorageSet(comparisonsStorageKey, JSON.stringify(comparisons));
}
function comparisonRowHTML(transcription1Array, transcription2Array, distance) {
return '<tr>'+
		'<td class="align-middle" style="word-wrap: break-word;">' + escapeHTML(transcription1Array.join('')) + '</td>' +
		'<td class="align-middle" style="word-wrap: break-word;">' + escapeHTML(transcription2Array.join('')) + '</td>' +
			'<td class="align-middle">' + distance.toFixed(1) + '</td>'+
			'<td class="align-middle" id="actiontd">' +
				'<button id="viewComparisonDetails" class="btn btn-sm btn-action" data-toggle="popover" data-placement="top" data-content="Details"><i class="far fa-file-alt"></i></button>' +
				'<button id="modifyComparison" class="btn btn-sm btn-action" data-toggle="popover" data-placement="top" data-content="Modify"><i class="fas fa-edit"></i></button>' +
				'<button id="deleteComparison" class="btn btn-sm btn-action" data-toggle="popover" data-placement="top" data-content="Delete"><i class="fas fa-trash"></i></button>' +
			'</td>'+
		'</tr>';
}

function prependToComparisonsTable(transcription1Array, transcription2Array, distance, shouldFlash, scrollToTop){ 
	comparisonsTableBody.prepend(comparisonRowHTML(transcription1Array, transcription2Array, distance));
	// For enabling popovers over modify and delete buttons
	$('[data-toggle="popover"]').popover({
		trigger: 'hover'
	});
	// **********
	if (scrollToTop){
		$("#comparisons").animate({ scrollTop: 0 }, "fast");	
	}
	if (shouldFlash){
		comparisonsTableBody.find('tr:first').animateHighlight();
	}
}

function getSummaryFromStorage(){
	return aptctStoredArray(summaryStorageKey);
}
function setSummaryInStorage(summary){
	aptctStorageSet(summaryStorageKey, JSON.stringify(summary));
}
function updateSummary(totalComparisons, totalDistance, averageDistance, shouldFlash, color, duration){ 
	setSummaryInStorage([totalComparisons, totalDistance, averageDistance]);

	summaryTableBody.html(
		'<tr>'+
			'<td class="font-weight-bold">' + totalComparisons + '</td>' +
			'<td class="font-weight-bold">' + totalDistance.toFixed(2) + '</td>' +
			'<td class="font-weight-bold">' + averageDistance.toFixed(2) + '</td>'+
		'</tr>'
	);
	if (shouldFlash){
		summaryTableBody.animateHighlight(color, duration);
	}
}
		
// =======================================================================================
// END - Util Functions
//========================================================================================
		
	
		

		
// =======================================================================================
// BEGIN - Main Functions
//========================================================================================
		
		
// FIRST TIME PAGE LOAD / REFRESH 
function initializeComparisonsAndSummary(){
	var comparisons = getComparisonsFromStorage();

	if (comparisons.length == 0){
		$('#prevInfo').show();
	}else{
		var totalComparisons = comparisons.length;
		var totalDistance = 0;
		var averageDistance = 0;

		for (comparison of comparisons){
			prependToComparisonsTable(comparison[0], comparison[1], comparison[2], false, false);

			totalDistance += comparison[2]
		}

		averageDistance = (totalDistance/totalComparisons)

		updateSummary(totalComparisons, totalDistance, averageDistance, false);

		$('#resultTables').show();
	}
}

initializeComparisonsAndSummary();
// **********



// CALCULATE BUTTON PRESSED
function processCSVResults(results) {
  const comparisons = getComparisonsFromStorage();
  let rowsHTML = "";
  let added = 0;
  for (const item of results) {
    const comparison = [item.first.slice(), item.second.slice(), item.result.distance, item.result.details];
    if (comparisons.length && comparisons[comparisons.length - 1].toString() === comparison.toString()) continue;
    comparisons.push(comparison);
    rowsHTML = comparisonRowHTML(comparison[0], comparison[1], comparison[2]) + rowsHTML;
    added++;
  }
  if (!added) return 0;
  setComparisonsInStorage(comparisons);
  comparisonsTableBody.prepend(rowsHTML);
  comparisonsTableBody.find('[data-toggle="popover"]').popover({ trigger: "hover" });
  const totalDistance = comparisons.reduce(function (sum, item) { return sum + item[2]; }, 0);
  updateSummary(comparisons.length, totalDistance, totalDistance / comparisons.length, false);
  $("#prevInfo").hide(); $("#resultTables").show();
  return added;
}

function processNewResult_csv(transcript_1, transcript_2, result){
	var csvTranscription1 = Array.isArray(transcript_1) ? transcript_1.slice() : Array.from(transcript_1);
	var csvTranscription2 = Array.isArray(transcript_2) ? transcript_2.slice() : Array.from(transcript_2);
	var comparisons = getComparisonsFromStorage();
	
	var newComparison = [csvTranscription1, csvTranscription2, result.distance, result.details];

	// We deny addition to previous comparisons if the last comparison is the same as the new comparison.
	if (comparisons.length != 0 && comparisons[comparisons.length-1].toString() === newComparison.toString()){
		return;
	}
	// **********

	comparisons.push(newComparison);
	setComparisonsInStorage(comparisons);
	prependToComparisonsTable(csvTranscription1, csvTranscription2, result.distance, true, true);

	var summary = getSummaryFromStorage();

	if (summary.length == 0){
		updateSummary(1, result.distance, result.distance, true);
	}else{
		let newTotalComparisons = summary[0] + 1;
		let newTotalDistance = summary[1] + result.distance; 
		let newAverageDistance = summary[2] + ((result.distance - summary[2]) / newTotalComparisons);

		updateSummary(newTotalComparisons, newTotalDistance, newAverageDistance, true);
	}

	$('#prevInfo').hide();
	$('#resultTables').show();
}

// CALCULATE BUTTON PRESSED
function processNewResult(result){
	var comparisons = getComparisonsFromStorage();
	
	var newComparison = [transcription1.slice(), transcription2.slice(), result.distance, result.details];

	// We deny addition to previous comparisons if the last comparison is the same as the new comparison.
	if (comparisons.length != 0 && comparisons[comparisons.length-1].toString() === newComparison.toString()){
		return;
	}
	// **********

	comparisons.push(newComparison);
	setComparisonsInStorage(comparisons);
	prependToComparisonsTable(transcription1, transcription2, result.distance, true, true);

	var summary = getSummaryFromStorage();

	if (summary.length == 0){
		updateSummary(1, result.distance, result.distance, true);
	}else{
		let newTotalComparisons = summary[0] + 1;
		let newTotalDistance = summary[1] + result.distance; 
		let newAverageDistance = summary[2] + ((result.distance - summary[2]) / newTotalComparisons);

		updateSummary(newTotalComparisons, newTotalDistance, newAverageDistance, true);
	}

	$('#prevInfo').hide();
	$('#resultTables').show();
}
/*
$('#uploadFileButton').click(function() {
	alert('Upload  button clicked');
	});
*/
$('#calculateDist').click(function() {
	if (transcription1.length == 0 || transcription2.length == 0) {
		showErrorMessage("Please input both transcriptions!");
		return;
	}
	
	// We don't query the server if the last comparison is the same as the new comparison.
	let comparisons = getComparisonsFromStorage();
	if (comparisons.length != 0){
		let lastTranscription1 = comparisons[comparisons.length-1][0];
		let lastTranscription2 = comparisons[comparisons.length-1][1];
		if (lastTranscription1.toString() === transcription1.toString() && lastTranscription2.toString() === transcription2.toString()){
			showDistanceMessage(comparisons[comparisons.length-1][2].toFixed(1));
			return;
		}
	}
	// **********

	$('#calculateDist').html('<i class="fas fa-calculator"></i> Calculating...').attr('disabled', '');

	try {
		if (transcription1.length > textLimit || transcription2.length > textLimit) throw new Error("Each transcription can contain up to 300 characters.");
		var result = window.APTCTEngine.compare(transcription1.slice(), transcription2.slice());
		if (result.error) { showErrorMessage("Error: " + result.error); }
		else { showDistanceMessage(result.distance.toFixed(1)); processNewResult(result); }
	} catch (error) { showErrorMessage("Error: " + error.message); }
	finally { $('#calculateDist').html('<i class="fas fa-calculator"></i> Calculate Distance').removeAttr('disabled'); }
});
// **********


// VIEW DETAILS / MODIFY / DELETE BUTTON PRESSED
var modifyDeleteLocked = false;
$('#comparisons').on("click", "#viewComparisonDetails, #modifyComparison, #deleteComparison", function() {
	if ("viewComparisonDetails" === $(this).attr('id')){
		resetDetailsModal();
		showDetailsModal($(this).closest('tr'));
		return;
	}

	if (!modifyDeleteLocked){
		modifyDeleteLocked = true;

		let isModify = "modifyComparison" === $(this).attr('id');

		var row = $(this).closest('tr');
		var comparisons = getComparisonsFromStorage();
		var deletedComparison = comparisons.splice(comparisons.length-row.index()-1, 1)[0];
		var deletedComparisonDistance = deletedComparison[2];

		let summary = getSummaryFromStorage();
		let newTotalComparisons = summary[0] - 1;
		let newTotalDistance = summary[1] - deletedComparisonDistance;
		let newAverageDistance = newTotalComparisons === 0 ? 0 : ((summary[2]*summary[0])-deletedComparisonDistance)/(summary[0]-1);

		setComparisonsInStorage(comparisons);

		var color = isModify ? warningColor : dangerColor;

		updateSummary(newTotalComparisons, newTotalDistance, newAverageDistance, true, color, 400);

		row.animateHighlight(color, 400).then(() => {
			row.remove();
			modifyDeleteLocked = false;
		});
		row.find('[data-toggle="popover"]').popover('dispose');
		if (comparisons.length == 0){
			$('#prevInfo').show();
			$('#resultTables').hide()
		}

		if (isModify){
			transcription1.length = 0;
			for (character of deletedComparison[0]){transcription1.push(character);}
			transcription2.length = 0;
			for (character of deletedComparison[1]){transcription2.push(character);}
			$('#transcription1Word').text(transcription1.join('')).fadeOut(100).fadeIn(100).fadeOut(100).fadeIn(100);
			$('#transcription2Word').text(transcription2.join('')).fadeOut(100).fadeIn(100).fadeOut(100).fadeIn(100);
			showInfoMessage("Comparison has been removed from previous transcriptions and copied here for modification!");
		}
	}			
});


function showDetailsModal(row){

	var comparisons = getComparisonsFromStorage();
	var lastComparison = comparisons[comparisons.length-row.index()-1];

	var retrievedTranscription1 = lastComparison[0];
	var retrievedTranscription2 = lastComparison[1];
	var totalDistance = lastComparison[2];

	var details = lastComparison[3];

	var firstAlignmentWord = details['firstAlignmentWord'];
	var secondAlignmentWord = details['secondAlignmentWord'];
	var operations = details['operations'];
	var types = details['types'];
	var penalties = details['penalties'];


	// ========== TRANSCRIPTIONS ==========
	$('#detailsModal-pron-transcription1').html("<b>" + escapeHTML(retrievedTranscription1.join('')) + "</b>");
	$('#detailsModal-pron-transcription2').html("<b>" + escapeHTML(retrievedTranscription2.join('')) + "</b>");
	// ====================================



	// ========== VISUAL ALIGNMENT ==========
	var visHTML = "<tr>";
	for (char of firstAlignmentWord) {
		if (char === " "){
			visHTML += '<td class="visAlignTd"></td>';
		}else{
			visHTML += '<td class="visAlignTd"><button class="visAlignBtn" disabled>' + escapeHTML(char) + '</button></td>';
		}
	}
	visHTML += "</tr><tr>";
	for (char of secondAlignmentWord) {
		if (char === " "){
			visHTML += '<td class="visAlignTd"></td>';
		}else{
			visHTML += '<td class="visAlignTd"><button class="visAlignBtn" disabled>' + escapeHTML(char) + '</button></td>';
		}
	}
	visHTML += "</tr>";

	$('#detailsModal-visAlign-tableBody').html(visHTML);
	// ======================================



	// ========== TECHNICAL ALIGNMENT ==========
	var techHTML = "<tr>";
	var opsLength = operations.length;
	techHTML += '<th scope="row" class="align-middle bg-light">T1</th>';
	for (i = 0; i < opsLength; i++) {
		switch (operations[i]){
			case "i":
				techHTML += '<td class="text-info"><i class="fas fa-plus-circle"></i></td>';
				break;

			case "d":
				techHTML += '<td class="bg-danger text-white hoverCell">' + escapeHTML(firstAlignmentWord[i]) + '</td>';
				break;

			case "s":
				techHTML += '<td class="bg-warning text-white hoverCell">' + escapeHTML(firstAlignmentWord[i]) + '</td>';
				break;

			case "a":
				techHTML += '<td class="bg-success text-white hoverCell">' + escapeHTML(firstAlignmentWord[i]) + '</td>';
				break;
		}
	}
	techHTML += "</tr><tr>";
	techHTML += '<th scope="row" class="align-middle bg-light">T2</th>';
	for (i = 0; i < opsLength; i++) {
		switch (operations[i]){
			case "i":
				techHTML += '<td class="bg-info text-white hoverCell">' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				break;

			case "d":
				techHTML += '<td class="text-danger"><i class="fas fa-minus-circle"></i></td>';
				break;

			case "s":
				techHTML += '<td class="bg-warning text-white hoverCell">' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				break;

			case "a":
				techHTML += '<td class="bg-success text-white hoverCell">' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				break;
		}
	}
	techHTML += "</tr><tr>";
	techHTML += '<th scope="row" class="align-middle bg-light">Edit</th>';
	for (i = 0; i < opsLength; i++) {
		var color = "";
		switch (operations[i]){
			case "i":
				color = "text-info";
				break;

			case "d":
				color = "text-danger";
				break;

			case "s":
				color = "text-warning";
				break;

			case "a":
				color = "text-success";
				break;
		}
		techHTML += '<td class="' + color + '">' + operations[i].toUpperCase() + '</td>';
	}
	techHTML += "</tr><tr>";
	techHTML += '<th scope="row" class="align-middle bg-light">Penalty</th>';
	for (penalty of penalties){
		techHTML += '<td>' + Number(penalty).toFixed(1) + '</td>';
	}
	techHTML += "</tr>";

	$('#detailsModal-techAlign-tableBody').html(techHTML);
	// =========================================



	// =============== STEPS ===============
	$('#detailsModal-steps-title').html(escapeHTML(retrievedTranscription1.join('')) + ' <i class="fas fa-long-arrow-alt-right"></i> ' + escapeHTML(retrievedTranscription2.join('')));
	$('#detailsModal-steps-caption').html("Cumulative Penalty (total distance) = " + Number(totalDistance).toFixed(1));
	var stepsHTML = "";
	for (i = 0; i < operations.length; i++){

		stepsHTML += "<tr>";
		stepsHTML += '<td>' + Number(i+1) + '</td>';

		switch(operations[i]){
			case "i":
				stepsHTML += '<td>Insert</td>';
				stepsHTML += '<td>' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				stepsHTML += '<td>' + types[i] + '</td>';
				stepsHTML += '<td>' + Number(penalties[i]).toFixed(1) + '</td>';
				break;

			case "d":
				stepsHTML += '<td>Delete</td>';
				stepsHTML += '<td>' + escapeHTML(firstAlignmentWord[i]) + '</td>';
				stepsHTML += '<td>' + types[i] + '</td>';
				stepsHTML += '<td>' + Number(penalties[i]).toFixed(1) + '</td>';
				break;

			case "s":
				stepsHTML += '<td>Substitute</td>';
				stepsHTML += '<td>' + escapeHTML(firstAlignmentWord[i]) + ' &xrArr; ' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				stepsHTML += '<td>' + types[i] + '</td>';
				stepsHTML += '<td>' + Number(penalties[i]).toFixed(1) + '</td>';
				break;

			case "a":
				stepsHTML += '<td>Align</td>';
				stepsHTML += '<td>' + escapeHTML(firstAlignmentWord[i]) + ' &xhArr; ' + escapeHTML(secondAlignmentWord[i]) + '</td>';
				stepsHTML += '<td>' + types[i] + '</td>';
				stepsHTML += '<td>' + Number(penalties[i]).toFixed(1) + '</td>';
				break;
		}

		stepsHTML += "</tr>";
	}

	$('#detailsModal-steps-tableBody').html(stepsHTML);
	// =====================================


	$('#detailsModal').modal();
}

function resetDetailsModal(){
	// ========== TRANSCRIPTIONS ==========
	$('#detailsModal-pron-transcription1').html("");
	$('#detailsModal-pron-transcription2').html("");
	// ====================================


	// ========== VISUAL ALIGNMENT ==========
	$('#detailsModal-visAlign-tableBody').html("");
	// ======================================


	// ========== TECHNICAL ALIGNMENT ==========
	$('#detailsModal-techAlign-tableBody').html("");
	// =========================================


	// =============== STEPS ===============
	$('#detailsModal-steps-title').html("");
	$('#detailsModal-steps-caption').html("");
	$('#detailsModal-steps-tableBody').html("");
	// =====================================

}
// **********
		
		
// =======================================================================================
// END - Main Functions
//========================================================================================
		

		
		
		
// =======================================================================================
// BEGIN - UI and Doc Ready Functions
//========================================================================================

function showDistanceMessage(distance){
	$("#resultError,#resultInfo").hide();
	var message = '<p class="mb-0"><b>Distance: ' + distance + '</b><br/>';
	message += '(Click on <i class="far fa-file-alt"></i> below to view details)</p>';
	$("#resultSuccess").html(message).show().fadeIn(100).fadeOut(100).fadeIn(100);
}
function showErrorMessage(error){
	$("#resultSuccess,#resultInfo").hide();
	$("#resultError").text(error).show().fadeOut(100).fadeIn(100).fadeOut(100).fadeIn(100);
}
function showInfoMessage(info){
	$("#resultSuccess,#resultError").hide();
	$("#resultInfo").text(info).show().fadeOut(100).fadeIn(100).fadeOut(100).fadeIn(100);
}
function hideAllMessages(){
	$("#resultError,#resultSuccess,#resultInfo").hide();
}

function checkIfSessionStorageIsSupported(){ return aptctSessionStorage !== null; }

$(document).ready(function() {
	// This is done to avoid flicker when 
	// 1. Setting initial input card to transcription 1
	// 2. Setting previous comparisons table and summary table from session storage.
	// 3. Loading other unmentioned items like the ones above.
	$('.preloader').fadeOut('slow');
	// **********

	// Enabling jsPDF
	if (!window.jsPDF) window.jsPDF = window.jspdf.jsPDF;
	// **********
	
	// Monitoring keystrokes for cards
	startKeystrokeMonitor()
	// **********

	let year = new Date().getFullYear();
	$('#footerText').html('<strong>APTct &copy; ' + year + '</strong>');
	
	// Enabling popovers globally
	$('[data-toggle="popover"]').popover({
		trigger: 'hover'
	});
	// **********
	
	// Firefox doesn't support readText function of Clipboard API as of now.
	// Source - https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API
	// Clipboard access has a manual fallback in all browsers.
	// **********
});


checkIfSessionStorageIsSupported();


// BEGIN: Keyboard Switching functions ********************
const switchKeyboardBtn = $("#switchKeyboardBtn");
const currentKeyboardBtn = $("#currentKeyboardBtn");
var isCurrentKeyboardIPA = true;

switchKeyboardBtn.click(function(){
	let newKeyboardToSetTitle = switchKeyboardBtn.text();
	switchKeyboardBtn.html(`<b>${currentKeyboardBtn.text()}</b>`);
	currentKeyboardBtn.html(newKeyboardToSetTitle);

	isCurrentKeyboardIPA = !isCurrentKeyboardIPA;

	switchKeyboard();
});

const keyboard_IPA = $("#Keyboard-IPA");
const keyboard_extIPA = $("#Keyboard-extIPA");

function switchKeyboard(){
	if (isCurrentKeyboardIPA){
		keyboard_IPA.fadeToggle({duration: 100});
		keyboard_extIPA.toggle();
	}else{
		keyboard_IPA.toggle();
		keyboard_extIPA.fadeToggle({duration: 100});
	}	
}
// END: Keyboard Switching functions ********************



// BEGIN: Text and Physical Keyboard functions ********************

function startKeystrokeMonitor(){
	
	/* We implement keypress and keydown both because they are different in nature.
	 * Lookup their difference online if the code below seems ambiguous.
	*/
	
	// For detecting a-z and A-Z
	$(document).keypress(function(event){
		if ($(event.target).is("input, textarea, select") || $(event.target).closest("[contenteditable]").length || $(".modal.show").length) return;
		let keyASCII = event.which;
		
		if ((keyASCII >= 65 && keyASCII <= 90) || (keyASCII >= 97 && keyASCII <= 122)){
			acceptInput(String.fromCharCode(keyASCII));
		}
	});
	
	// For detecting Backspace and Tab
	$(document).keydown(function(event){
		if ($(event.target).is("input, textarea, select") || $(event.target).closest("[contenteditable]").length || $(".modal.show").length) return;
		let keyASCII = event.which;
		
		if (keyASCII == 8){
			event.preventDefault();
			backspace();
		}
		
		if (keyASCII == 9){
			event.preventDefault();
			Object.is(textArray, transcription1) ? toggleT1AndT2(false) : toggleT1AndT2(true);
		}
	});
}

var transcription1 = [];
var transcription2 = [];
var textInput;
var textArray;
var textLimit = 300;

toggleT1AndT2(true);

$('#transcription1Card').click(function() {
	toggleT1AndT2(true);
});

$('#transcription2Card').click(function() {
	toggleT1AndT2(false);
});

$('#copyBtn').click(function() {
	copyText();
});

$('#pasteBtn').click(function() {
	pasteText();
});

$('#backspaceBtn').click(function() {
	backspace();
});

$('#clearBtn').click(function() {
	textArray.length = 0;
	refreshText();
});

$('#clearAllBtn').click(function() {
	transcription1.length = 0;
	$('#transcription1Word').html("&nbsp;");
	
	transcription2.length = 0;
	$('#transcription2Word').html("&nbsp;");
})

$('.letter, .diacritic').click(function() {
	var $this = $(this);
	var character = $this.text();
	acceptInput(character);
});

function toggleT1AndT2(shouldSetT1){
	if (shouldSetT1){
		textInput = $('#transcription1Word');
		textArray = transcription1;
		switchCards(true);
	}else{
		textInput = $('#transcription2Word');
		textArray = transcription2;
		switchCards(false);
	}
}

function switchCards(isT1Active) {
	if (isT1Active) {
		$('#transcription2Card .card-header').html('Transcription 2');
		$('#transcription2Card').removeClass('text-white bg-dark').addClass('bg-light');;

		$('#transcription1Card .card-header').html('Transcription 1 <span class="loader__dot">&bullet;</span><span class="loader__dot">&bullet;</span><span class="loader__dot">&bullet;</span>');
		$('#transcription1Card').removeClass('bg-light').addClass('text-white bg-dark');

	} else {
		$('#transcription1Card .card-header').html('Transcription 1');
		$('#transcription1Card').removeClass('text-white bg-dark').addClass('bg-light');

		$('#transcription2Card .card-header').html('Transcription 2 <span class="loader__dot">&bullet;</span><span class="loader__dot">&bullet;</span><span class="loader__dot">&bullet;</span>');
		$('#transcription2Card').removeClass('bg-light').addClass('text-white bg-dark');
	}
}

function backspace(){
	if (textArray.length > 0) {
		textArray.pop();
		refreshText();
	}
}

function acceptInput(inputChar){
	if (textArray.length < textLimit) {
		textArray.push(inputChar)
		refreshText();
	}
}

function refreshText() {
	if (textArray.length == 0) {
		textInput.html("&nbsp;");
	} else {
		textInput.text(textArray.join(''));
	}
}

function copyText(){
	if (textArray.length === 0) return;
	var value = textArray.join("");
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(value).catch(function(){ window.prompt("Copy this transcription:", value); });
	} else { window.prompt("Copy this transcription:", value); }
	textInput.finish().fadeOut(100).fadeIn(100);
}

function pasteTranscriptionText(value){
	textArray.push.apply(textArray, Array.from(value));
	textArray.length = Math.min(textArray.length, textLimit);
	refreshText(); textInput.finish().fadeOut(100).fadeIn(100);
}

function pasteText(){
	function manualPaste(){ var value = window.prompt("Paste your transcription here:"); if (value !== null) pasteTranscriptionText(value); }
	if (navigator.clipboard && navigator.clipboard.readText) {
		navigator.clipboard.readText().then(pasteTranscriptionText).catch(manualPaste);
	} else { manualPaste(); }
}
// END: Text and Physical Keyboard functions ********************



$('.currentTranscriptionToggle').click(function(){
	$('#currentTranscriptionSection').slideToggle();
	let expandIconClass = '<i class="fas fa-plus"></i>';
	let contractIconClass = '<i class="fas fa-minus"></i>';
	let iconToSet = $(this).html() == expandIconClass ? contractIconClass : expandIconClass;
	$(this).html(iconToSet);
});

$('.previousTranscriptionToggle').click(function(){
	$('#previousTranscriptionSection').slideToggle();
	let expandIconClass = '<i class="fas fa-plus"></i>';
	let contractIconClass = '<i class="fas fa-minus"></i>';
	let iconToSet = $(this).html() == expandIconClass ? contractIconClass : expandIconClass;
	$(this).html(iconToSet);
});

// Feedback remains informational in this offline edition.

// =======================================================================================
// END - UI and Doc Ready Functions
//========================================================================================

		
		
		

// =======================================================================================
// BEGIN - Export pdf function
//========================================================================================
$('#export').click(function(){
	var doc = new jsPDF();
//	var startY = 5;
//	// The values for originalImageWidth and originalImageHeight below are hard-coded due to certain restrictions.
//	// Please always refer to original image's resolution to calculate width and height for proper aspect ratio.
//	var originalImageWidth = 1394;
//	var originalImageHeight = 586;
//	var aspectRatio = originalImageWidth/originalImageHeight;
//	var imageWidth = 50;
//	var imageHeight = imageWidth/aspectRatio;
//	doc.addImage("./images/logo.png", "PNG", (doc.internal.pageSize.getWidth() / 2) - (imageWidth/2), startY, imageWidth, imageHeight);

	var header = function () {
		doc.setFontSize(20);
		doc.setTextColor(35);
		doc.text("Transcriptions", 14, 10); // IF using image, y - startY + imageHeight + 10);
	};

	doc.addFileToVFS('DoulosSIL-R.ttf',fontBase64);
	doc.addFont('DoulosSIL-R.ttf', 'custom', 'normal');
	doc.setFont('custom');

	// We hide actions column because we don't want to print that.
	$('#comparisons table td:nth-child(4), #comparisons table th:nth-child(4)').hide();

	doc.autoTable({
		startY: 15, // If using image, y - startY + imageHeight + 10 + 5,
		html:"#comparisons table", 
		theme: 'grid',
		didDrawPage: header, 
		styles: {
			font: 'custom',
			fontStyle: 'normal'
		},
		headStyles: {
			valign: 'middle',
			halign : 'center'
		},
		bodyStyles: {
			valign: 'middle',
			halign : 'center'
		},
	});

	// We un-hide actions column. Since we show it immediately after hiding it,
	// there is no flicker on the front end.
	$('#comparisons table td:nth-child(4), #comparisons table th:nth-child(4)').show();

	doc.autoTable({
		html:"#summary table",
		theme: 'grid',
		didDrawPage: header, 
		styles: {
			font: 'custom',
			fontStyle: 'normal'
		},
		headStyles: {
			valign: 'middle',
			halign : 'center'
		},
		bodyStyles: {
			valign: 'middle',
			halign : 'center'
		},
	});

	doc.setFontSize(10);
	doc.setTextColor(100);
	var finalY = doc.lastAutoTable.finalY || 10;
	doc.text('Produced with ©APTct.\nFor more information, please visit aptct.auburn.edu', 14, finalY + 10)

	doc.save('Transcriptions.pdf');
});
// =======================================================================================
// END - Export function


// =======================================================================================
// BEGIN - Export CSV function
//========================================================================================
$('#csv').click(function(){
    	/* alert('CSV file clicked'); */
    	//$('#comparisons table td:nth-child(4), #comparisons table th:nth-child(4)').hide();
    	$("#comparisons table").tableHTMLExport({type:'csv',filename:'Transcriptions.csv',ignoreColumns:'#actionth,#actiontd'});
    	$('#comparisons table td:nth-child(4), #comparisons table th:nth-child(4)').show();
});
    
	
	
	
	
	

	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	

//========================================================================================