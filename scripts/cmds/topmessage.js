const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");
const dataPath = path.join(__dirname, "topmsg.json");

function getData() {
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify({}));
  return JSON.parse(fs.readFileSync(dataPath));
}

module.exports = {
  config: {
    name: "topmessage",
    aliases: ["top", "topmsg", "topmessage"],
    version: "2.0",
    author: "MOJAHAID",
    countDown: 5,
    role: 0,
    shortDescription: "ছবিসহ টপ মেসেজ",
    longDescription: "Top Balance এর মতো ছবিসহ Top Message লিস্ট",
    category: "group",
    guide: "{pn}top"
  },

  onChat: async function({ event }) {
    const data = getData();
    const id = event.senderID;
    if (!data[id]) data[id] = { count: 0 };
    data[id].count += 1;
    fs.writeFileSync(dataPath, JSON.stringify(data));
  },

  onStart: async function({ api, event, usersData }) {
    const data = getData();
    const sorted = Object.entries(data).sort((a,b) => b[1].count - a[1].count).slice(0, 15);
    if (sorted.length == 0) return api.sendMessage("এখনো কেউ মেসেজ দেয় নাই।", event.threadID, event.messageID);

    let users = [];
    for (let [id, info] of sorted) {
      let name = "Unknown";
      try {
        const u = await usersData.get(id);
        if (u?.name) name = u.name;
      } catch(e) {}
      users.push({ userID: id, name, count: info.count });
    }

    const W = 850, H = 1450;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0f2b");
    bg.addColorStop(1, "#05071a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 48px Arial";
    ctx.fillText("TOP MESSAGE", W/2, 70);
    ctx.fillStyle = "#ff2fa0";
    ctx.font = "bold 48px Arial";
    ctx.fillText("LEADERBOARD", W/2, 125);
    ctx.fillStyle = "#aaa";
    ctx.font = "18px Arial";
    ctx.fillText("MOST ACTIVE • TOP CHATTERS • REAL LEGENDS", W/2, 155);
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(40, 175, W-80, 2);

    const top3 = users.slice(0, 3);
    const positions = [ {x: 150, y: 280, r: 65}, {x: 425, y: 260, r: 85}, {x: 700, y: 280, r: 65} ];
    const order = [1, 0, 2];
    const colors = ["#FFD700", "#C0C0C0", "#ff2fa0"];

    for (let idx of order) {
      const user = top3[idx];
      if (!user) continue;
      const pos = positions[idx == 0 ? 1 : idx == 1 ? 0 : 2];
      let avatar = null;
      try {
