// utils/checkConnection.js
const dns = require("dns");

async function checkInternetConnection() {
  return new Promise((resolve, reject) => {
    dns.lookup("google.com", (err) => {
      if (err && err.code === "ENOTFOUND") {
        reject(new Error("Internet connection uzilgan"));
      } else {
        resolve(true);
      }
    });
  });
}

module.exports = checkInternetConnection;
