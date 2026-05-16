const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

module.exports = {
  DATA_DIR,
  STATE_PATH: path.join(DATA_DIR, "server-state.json"),
};
