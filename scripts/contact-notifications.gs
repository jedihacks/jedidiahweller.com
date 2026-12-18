function setup() {
  const p = PropertiesService.getUserProperties();
  const key = p.getProperty("key") || (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "").toLowerCase();
  p.setProperty("key", key);
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key);
  console.log("Fingerprint " + hash.map(b => ("0" + (b & 255).toString(16)).slice(-2)).join(""));
  for (const trigger of ScriptApp.getProjectTriggers()) {
    if (trigger.getHandlerFunction() === "notifyOwner") ScriptApp.deleteTrigger(trigger);
  }
  ScriptApp.newTrigger("notifyOwner").timeBased().everyMinutes(10).create();
}

function notifyOwner() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const p = PropertiesService.getUserProperties();
    const key = p.getProperty("key");
    if (!key) throw Error("Run setup first");
    function call(id) {
      const headers = {"X-Inquiry-Key": key};
      if (id) headers["X-Inquiry-Ack"] = id;
      const response = UrlFetchApp.fetch("https://jedidiahweller.com/api/inquiry-notifications/", {
        method: "post", headers: headers, followRedirects: false, muteHttpExceptions: true
      });
      const code = response.getResponseCode();
      if (code !== (id ? 204 : 200)) throw Error("Website status " + code);
      if (id) p.deleteProperty("ack");
      else return JSON.parse(response.getContentText());
    }
    const ack = p.getProperty("ack");
    if (ack) call(ack);
    const items = call();
    if (!items.length) return;
    const owner = Session.getEffectiveUser().getEmail();
    if (!owner) throw Error("No trigger owner");
    for (const item of items) {
      if (MailApp.getRemainingDailyQuota() < 1) break;
      const subject = "New website inquiry - " + (item.kind || "General") + " - " + item.id.slice(0, 8);
      const body = [
        "Name: " + item.name,
        "Email: " + item.email,
        "Organization: " + (item.organization || "Not provided"),
        "Inquiry type: " + (item.kind || "General"),
        ...(item.event_date || item.audience || item.kind === "Speaking engagement" ? [
          "Event date: " + (item.event_date || "Not provided"),
          "Audience and location: " + (item.audience || "Not provided")
        ] : []),
        "", "Message", item.message, "",
        "Received: " + item.created_at,
        "Reference: " + item.id,
        "https://jedidiahweller.com/admin/#inquiry-" + item.id
      ].join("\n");
      if (typeof item.email !== "string" || !/^[^\s@,;<>:]+@[a-z0-9.-]+\.[a-z0-9-]+$/i.test(item.email)) {
        throw Error("Invalid reply address");
      }
      try {
        MailApp.sendEmail({to: owner, replyTo: item.email, name: "JedidiahWeller.com", subject, body});
      } catch (error) {
        throw Error("Google could not send the notification");
      }
      p.setProperty("ack", item.id);
      call(item.id);
    }
  } finally {
    lock.releaseLock();
  }
}
