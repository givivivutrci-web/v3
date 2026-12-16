const fs = require("fs");
const path = require("path");
const vipFile = path.join(__dirname, "vip.json");

function getVip() {
  try {
    if (!fs.existsSync(vipFile)) return [];
    return JSON.parse(fs.readFileSync(vipFile, "utf-8"));
  } catch (e) { return []; }
}
function saveVip(list) {
  fs.writeFileSync(vipFile, JSON.stringify(list, null, 2));
}

module.exports = {
  config: {
    name: "vip",
    aliases: ["viplist"],
    version: "3.0",
    author: "Mojahaid",
    countDown: 5,
    role: 2,
    description: { en: "Manage VIP users" },
    category: "system",
    guide: { en: "{pn} add @user / {pn} remove @user / {pn} list" }
  },
  onStart: async function ({ message, event, args, usersData }) {
    const action = (args[0] || "").toLowerCase();
    const mention = Object.keys(event.mentions || {})[0];
    let targetID = mention || event.messageReply?.senderID || args[1];
    let vips = getVip();

    if (action === "list") {
      if (vips.length === 0) {
        return message.reply("╭─── 👑 VIP LIST 👑 ───╮\n│\n│  ❌ এখনো কোনো VIP নাই।\n│\n╰─────────────────╯\n💖 Mojahaid 💖");
      }
      let msg = "╭─── 👑 VIP LIST 👑 ───╮\n│\n";
      for (let i = 0; i < vips.length; i++) {
        let name = vips[i].name || "Unknown";
        try { name = await usersData.getName(vips[i].id); } catch (e) {}
        msg += `│  ${i + 1}. ✨ ${name}\n`;
      }
      msg += "│\n╰─────────────────╯\n💖 Mojahaid 💖";
      return message.reply(msg);
    }

    if (action === "add") {
      if (!targetID) return message.reply("╭─── 👑 VIP 👑 ───╮\n│\n│  ❌ ব্যবহার: /vip add @user\n│  মেনশন বা রিপ্লাই দিয়া লিখো।\n│\n╰─────────────────╯\n💖 Mojahaid 💖");
      if (vips.find(v => v.id == targetID)) return message.reply("╭─── 👑 VIP 👑 ───╮\n│\n│  ⚠️ এই ইউজার আগেই VIP আছে।\n│\n╰─────────────────╯\n💖 Mojahaid 💖");
      const name = await usersData.getName(targetID);
      vips.push({ id: targetID, name });
      saveVip(vips);
      return message.reply(`╭─── 👑 VIP ADDED 👑 ───╮\n│\n│  ✨ ${name}\n│  কে VIP বানাই দিছি! 👑\n│\n╰─────────────────╯\n💖 Mojahaid 💖`);
    }

    if (action === "remove") {
      if (!targetID) return message.reply("╭─── 👑 VIP 👑 ───╮\n│\n│  ❌ ব্যবহার: /vip remove @user\n│\n╰─────────────────╯\n💖 Mojahaid 💖");
      const name = await usersData.getName(targetID);
      vips = vips.filter(v => v.id != targetID);
      saveVip(vips);
      return message.reply(`╭─── 👑 VIP REMOVED 👑 ───╮\n│\n│  💔 ${name}\n│  এর VIP রিমুভ কইরা দিছি।\n│\n╰─────────────────╯\n💖 Mojahaid 💖`);
    }

    return message.reply("╭─── 👑 VIP COMMAND 👑 ───╮\n│\n│  ✨ /vip add @user\n│  ➤ VIP বানাও\n│\n│  💔 /vip remove @user\n│  ➤ VIP রিমুভ করো\n│\n│  📋 /vip list\n│  ➤ VIP লিস্ট দেখো\n│\n╰─────────────────╯\n💖 Mojahaid 💖");
  }
};
