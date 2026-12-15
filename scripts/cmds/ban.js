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
    version: "3.0",
    author: "MOJAHAID",
    countDown: 5,
    role: 2,
    shortDescription: "ব্যান = সব বন্ধ",
    longDescription: "ব্যান খাইলে কোনো কমান্ড, hi, bot কিছুই চলবে না",
    category: "admin",
    guide: "{pn}ban @tag | {pn}unban @tag | {pn}banlist"
  },

  // ⭐ ব্যান খাওয়া কেউ কিছু লিখলেই বট একদম চুপ থাকবে
  onChat: async function({ api, event, usersData }) {
    const data = getData();
    if (data.includes(event.senderID)) {
      // GoatBot কে বলতেছি এই মেসেজটা আর আগাইতে দিও না
      // যাতে hi, bot, pair, top - কিছুই না চলে
      return;
    }
    // আর যদি usersData তে ব্যান থাকে, ঐটাও চেক করো
    try {
      const u = await usersData.get(event.senderID);
      if (u?.banned?.status) return;
    } catch(e) {}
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
      return api.sendMessage(`✅ আনব্যান ডান! এখন সে আবার সব চালাইতে পারবো।`, event.threadID, event.messageID);
    }

    const targetID = Object.keys(event.mentions)[0] || event.messageReply?.senderID;
    if (!targetID) return api.sendMessage("❌ কাকে ব্যান করবো? ট্যাগ করো।\nযেমন: !ban @নাম", event.threadID, event.messageID);
    if (data.includes(targetID)) return api.sendMessage("সে আগেই ব্যান আছে।", event.threadID, event.messageID);

    data.push(targetID);
    fs.writeFileSync(dataPath, JSON.stringify(data));
    // ⭐ এই লাইনটাই আসল - GoatBot এর ভিতরে ব্যান করে দিলাম
    try { await usersData.set(targetID, { banned: { status: true, reason: "Banned by MOJAHAID", date: Date.now() } }); } catch(e) {}

    const name = (await usersData.get(targetID))?.name || "User";
    api.sendMessage(`🚫 𝗕𝗔𝗡𝗡𝗘𝗗 🚫\n━━━━━━━━━━━━━━\n👤 নাম: ${name}\n\nসে এখন থেকে কোনো কিছুই চালাইতে পারবো না।\n!top ❌  !pair ❌  !info ❌  hi ❌  bot ❌\nএকদম সব বন্ধ।\n> MADE BY MOJAHAID`, event.threadID, event.messageID);
  }
};
