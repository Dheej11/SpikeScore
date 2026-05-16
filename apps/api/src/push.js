const webpush = require("web-push");

let configured = false;

function configure() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:spikescore@localhost";
  if (!publicKey || !privateKey) {
    return false;
  }
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return true;
}

function isConfigured() {
  return configured;
}

function getPublicKey() {
  return process.env.VAPID_PUBLIC_KEY || "";
}

async function sendToSubscription(subscription, payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj), "utf8");
  try {
    await webpush.sendNotification(subscription, payload, {
      TTL: 120,
      urgency: "normal",
    });
    return { ok: true };
  } catch (e) {
    const status = e.statusCode;
    return { ok: false, status, error: e.message };
  }
}

module.exports = {
  configure,
  isConfigured,
  getPublicKey,
  sendToSubscription,
};
