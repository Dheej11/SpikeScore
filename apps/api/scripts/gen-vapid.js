const webpush = require("web-push");
const keys = webpush.generateVAPIDKeys();
console.log("Add these to apps/api/.env (or your host environment):\n");
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log("\nVAPID_SUBJECT should be a mailto: or https: URL you control, e.g.");
console.log("VAPID_SUBJECT=mailto:you@example.com\n");
