/**
 * iPhone 18 Pro giveaway: creates the private Google Form + Sheet that collects entries from pakistani.luxury,
 * and gives you a fair random draw when the giveaway ends.
 *
 * Setup (2 minutes):
 *  1. Open https://script.google.com while signed in to your Google account, click "New project".
 *  2. Delete what's there, paste this whole file, click Save (💾).
 *  3. Pick "createGiveawayForm" in the function menu at the top and press ▶ Run. Allow the permissions.
 *  4. Open "Execution log" and send Claude the two lines that start with formAction and fields.
 *     (Or paste them yourself into portfolio/coach/config.js → giveaway.)
 *
 * On the draw date: pick "drawWinner" and press ▶ Run. It removes duplicate and invalid entries,
 * picks one at random, and writes the result to a "Draw" tab in the sheet as your record.
 */
var CHOICE_RULES = "I agree";
var COLOURS = ["Blue", "Silver", "Burgundy", "Black"];

function createGiveawayForm() {
  var form = FormApp.create("iPhone 18 Pro giveaway · entries");
  form.setDescription("Entries from pakistani.luxury. Official rules: https://pakistani.luxury/giveaway/#rules");
  var name = form.addTextItem().setTitle("Full name").setRequired(true);
  var email = form.addTextItem().setTitle("Email").setRequired(true);
  var wa = form.addTextItem().setTitle("WhatsApp number").setRequired(true);
  var colour = form.addMultipleChoiceItem().setTitle("Colour").setChoiceValues(COLOURS).setRequired(false);
  var answer = form.addTextItem().setTitle("Skill-testing answer").setRequired(true);
  var rules = form.addCheckboxItem().setTitle("18+ and agrees to the Official Rules").setChoiceValues([CHOICE_RULES]).setRequired(true);
  var updates = form.addMultipleChoiceItem().setTitle("Wants future giveaway / mango updates").setChoiceValues(["Yes", "No"]).setRequired(false);

  try { form.setRequireLogin(false); } catch (e) {}
  try { form.setAcceptingResponses(true); } catch (e) {}
  try { form.setShowLinkToRespondAgain(false); } catch (e) {}

  var sheet = SpreadsheetApp.create("iPhone 18 Pro giveaway entries (private)");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  PropertiesService.getScriptProperties().setProperty("sheetId", sheet.getId());
  var published = false;
  try { form.setPublished(true); published = form.isPublished(); } catch (e) {}

  // Work out the hidden "entry.123" field names the website posts to, using a pre-filled test link
  var r = form.createResponse()
    .withItemResponse(name.createResponse("v_name")).withItemResponse(email.createResponse("v_email"))
    .withItemResponse(wa.createResponse("v_wa")).withItemResponse(colour.createResponse("Blue"))
    .withItemResponse(answer.createResponse("v_answer")).withItemResponse(rules.createResponse([CHOICE_RULES]))
    .withItemResponse(updates.createResponse("Yes"));
  var url = r.toPrefilledUrl(), map = { v_name: "name", v_email: "email", v_wa: "whatsapp", Blue: "colour", v_answer: "answer", "I+agree": "rules", "I%20agree": "rules", Yes: "updates" };
  var fields = {};
  url.split("?")[1].split("&").forEach(function (kv) {
    var p = kv.split("="), key = map[p[1]] || map[decodeURIComponent(p[1] || "")];
    if (p[0].indexOf("entry.") === 0 && key) fields[key] = p[0];
  });
  var action = form.getPublishedUrl().replace(/\/viewform.*$/, "/formResponse");

  Logger.log(published ? "PUBLISHED ✓" : "Almost done: open the EDIT link and press 'Publish' (top right), otherwise entries are refused.");
  Logger.log('formAction: "' + action + '",');
  Logger.log("fields: " + JSON.stringify(fields));
  Logger.log("ENTRIES sheet (private, only you): " + sheet.getUrl());
  Logger.log("EDIT the form: " + form.getEditUrl());
}

function drawWinner() {
  var id = PropertiesService.getScriptProperties().getProperty("sheetId");
  if (!id) throw new Error("Run createGiveawayForm first.");
  var ss = SpreadsheetApp.openById(id), rows = ss.getSheets()[0].getDataRange().getValues();
  var head = rows.shift(), col = function (t) { return head.indexOf(t); };
  var seen = {}, valid = [];
  rows.forEach(function (r) {
    var email = String(r[col("Email")]).trim().toLowerCase(), wa = String(r[col("WhatsApp number")]).replace(/\D/g, "");
    var ok = String(r[col("18+ and agrees to the Official Rules")]).indexOf(CHOICE_RULES) > -1 && String(r[col("Skill-testing answer")]).trim() === "38";
    if (!ok || !email || seen[email] || seen[wa]) return;   // one entry per person: first entry counts
    seen[email] = seen[wa] = 1; valid.push(r);
  });
  if (!valid.length) { Logger.log("No valid entries yet."); return; }
  var w = valid[Math.floor(Math.random() * valid.length)];
  var log = ss.getSheetByName("Draw") || ss.insertSheet("Draw");
  log.appendRow([new Date(), "Valid entries: " + valid.length + " of " + rows.length, "Selected: " + w[col("Full name")], w[col("Email")], w[col("WhatsApp number")], w[col("Colour")]]);
  Logger.log("Valid entries: " + valid.length + " (of " + rows.length + " total)");
  Logger.log("SELECTED ENTRANT: " + w[col("Full name")] + " · " + w[col("Email")] + " · " + w[col("WhatsApp number")] + " · colour " + w[col("Colour")]);
  Logger.log("Next: message them, ask the skill-testing question again live, and confirm they're eligible (rules section 7).");
}
