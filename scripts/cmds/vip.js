module.exports = {
  config: {
    name: "vip",
    version: "1.0",
    author: "Mojahaid",
    countDown: 5,
    role: 2,
    description: { en: "Manage VIP users" },
    category: "system",
    guide: { en: "{pn} add @user / {pn} remove @user / {pn} list" }
  },
  onStart: async function ({ message, event, args, usersData }) {
    try {
      const action = (args[0] || "").toLowerCase();
      const mention = Object.keys(event.mentions || {})[0];
      let targetID = mention || event.messageReply?.senderID || args[1];

      if (action === "list") {
        const all = await usersData.getAll();
        const vips = all.filter(u => u.vip === true);
        if (vips.length === 0) return message.reply("👑 VIP LIST\n\n❌ এখনো কোনো VIP নাই।");
        let msg = "👑 VIP LIST 👑\n\n";
        for (let i = 0; i < vips.length; i++) {
          let name = vips[i].name || "Unknown";
          try { name = await usersData.getName(vips[i].userID); } catch (e) {}
          msg += `${i + 1}. ${name}\n`;
        }
        return message.reply(msg);
      }

      if (action === "add") {
        if (!targetID) return message.reply("❌ ব্যবহার: /vip add @user\n\nকাউরে মেনশন দিয়া বা রিপ্লাই দিয়া লিখো।");
        await usersData.set(targetID, { vip: true });
        const name = await usersData.getName(targetID);
        return message.reply(`✅ ${name} কে VIP বানাই দিছি! 👑`);
      }

      if (action === "remove") {
        if (!targetID) return message.reply("❌ ব্যবহার: /vip remove @user");
        await usersData.set(targetID, { vip: false });
        const name = await usersData.getName(targetID);
        return message.reply(`✅ ${name} এর VIP রিমুভ কইরা দিছি।`);
      }

      return message.reply("👑 VIP COMMAND\n\n/vip add @user - VIP বানাও\n/vip remove @user - VIP রিমুভ করো\n/vip list - VIP লিস্ট দেখো");
    } catch (err) {
      return message.reply("❌ Error: " + err.message);
    }
  }
};
