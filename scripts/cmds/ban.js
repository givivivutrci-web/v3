const fs = require("fs");
const path = require("path");
const dataPath = path.join(__dirname, "ban.json");

function getData() {
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify([]));
  return JSON.parse(fs.readFileSync(dataPath));
}

module.exports = {
  config: {
    name: "ban",
    aliases: ["ban", "unban", "banlist"],
    version: "2.0",
    author: "MOJAHAID",
    countDown: 5,
    role: 2, // শুধু তুমি পারবা
    shortDescription: "ব্যান করলে বট চলবো না",
    longDescription: "ব্যান করা মেম্বার আর বট ইউজ করতে পারবে না",
    category: "admin",
    guide: "{pn}ban @tag | {pn}unban @tag | {pn}banlist"
  },

  // ⭐ এইটাই আসল কাজ - ব্যান হওয়া কেউ মেসেজ দিলেই আটকাইয়া দিবে
  onChat: async function({ api, event }) {
    const data = getData();
    if (data.includes(event.senderID)) {
      // যদি সে ! দিয়ে কমান্ড চালাইতে চায়, তাইলে ব্লক
      if (event.body?.startsWith("!") || event.body?.startsWith("/")) {
        return api.sendMessage(`🚫 তুমি ব্যান খাইছো!\n\nতুমি আর এই বট ইউজ করতে পারবা না।\nএডমিনের সাথে কথা বলো।\n> MADE BY MOJAHAID`, event.threadID, event.messageID);
      }
    }
  },

  onStart: async function({ api, event, args, usersData }) {
    const data = getData();
    const action = args[0]?.toLowerCase();

    if (action == "list" || !action || action == "banlist") {
      if (data.length == 0) return api.sendMessage("✅ কেউ ব্যান নাই।", event.threadID, event.messageID);
      let msg = `🚫 𝗕𝗔𝗡 𝗟𝗜𝗦𝗧 🚫\n━━━━━━━━━━━━━━\n`;
      for (let i = 0; i < data.length; i++) {
        const name = (await usersData.get(data[i]))?.name || data[i];
        msg += `${i+1}. ${name}\n`;
      }
      msg += `━━━━━━━━━━━━━━\n> MADE BY MOJAHAID`;
      return api.sendMessage(msg, event.threadID, event.messageID);
    }

    if (action == "unban") {
      const id = Object.keys(event.mentions)[0] || event.messageReply?.senderID;
      if (!id) return api.sendMessage("কাকে আনব্যান করবো? ট্যাগ করো।", event.threadID, event.messageID);
      const newData = data.filter(x => x != id);
      fs.writeFileSync(dataPath, JSON.stringify(newData));
      try { await usersData.set(id, { banned: { status: false } }); } catch(e) {}
      return api.sendMessage(`✅ আনব্যান ডান! এখন সে আবার বট চালাইতে পারবো।`, event.threadID, event.messageID);
    }

    // BAN
    const targetID = Object.keys(event.mentions)[0] || event.messageReply?.senderID;
    if (!targetID) return api.sendMessage("❌ কাকে ব্যান করবো? ট্যাগ করো।\nযেমন: !ban @নাম", event.threadID, event.messageID);
    if (data.includes(targetID)) return api.sendMessage("সে আগেই ব্যান আছে।", event.threadID, event.messageID);

    data.push(targetID);
    fs.writeFileSync(dataPath, JSON.stringify(data));
    try { await usersData.set(targetID, { banned: { status: true, reason: "Banned by MOJAHAID", date: Date.now() } }); } catch(e) {}

    const name = (await usersData.get(targetID))?.name || "User";
    api.sendMessage(`🚫 𝗕𝗔𝗡𝗡𝗘𝗗 🚫\n━━━━━━━━━━━━━━\n👤 নাম: ${name}\n\nসে আর এই বটের কোনো কমান্ড চালাইতে পারবো না।\n!top, !pair, !info, !hack - কিছুই চলবো না।\n> MADE BY MOJAHAID`, event.threadID, event.messageID);
  }
};
