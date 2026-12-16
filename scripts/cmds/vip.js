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
    version: "2.0",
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
      if (vips.length === 0) return message.reply("👑 VIP LIST\n\n❌ এখনো কোনো VIP নাই।");
      let msg = "👑 VIP LIST 👑\n\n";
      for (let i = 0; i < vips.length; i++) {
        let name = vips[i].name || "Unknown";
        try { name = await usersData.getName(vips[i].id); } catch (e) {}
        msg += `${i + 1}. ${name}\n`;
      }
      return message.reply(msg);
    }

    if (action === "add") {
      if (!targetID) return message.reply("❌ ব্যবহার: /vip add @user\n\nমেনশন বা রিপ্লাই দিয়া লিখো।");
      if (vips.find(v => v.id == targetID)) return message.reply("⚠️ এই ইউজার আগেই VIP আছে।");
      const name = await usersData.getName(targetID);
      vips.push({ id: targetID, name });
      saveVip(vips);
      return message.reply(`✅ ${name} কে VIP বানাই দিছি! 👑`);
    }

    if (action === "remove") {
      if (!targetID) return message.reply("❌ ব্যবহার: /vip remove @user");
      const name = await usersData.getName(targetID);
      vips = vips.filter(v => v.id != targetID);
      saveVip(vips);
      return message.reply(`✅ ${name} এর VIP রিমুভ কইরা দিছি।`);
    }

    return message.reply("👑 VIP COMMAND\n\n/vip add @user - VIP বানাও\n/vip remove @user - VIP রিমুভ করো\n/vip list - VIP লিস্ট দেখো");
  }
};
