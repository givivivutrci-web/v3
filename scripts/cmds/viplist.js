module.exports = {
  config: {
    name: "viplist",
    aliases: ["vip"],
    version: "1.0",
    author: "Mojahaid",
    countDown: 5,
    role: 0,
    description: { en: "Show VIP users list" },
    category: "system",
    guide: { en: "{pn}" }
  },
  onStart: async function ({ message, usersData }) {
    try {
      const allUsers = await usersData.getAll();
      const vips = allUsers.filter(u => u.vip === true || u.role === 1);
      if (vips.length === 0) {
        return message.reply("👑 VIP LIST\n\n❌ এখনো কোনো VIP ইউজার নাই।\n\nVIP বানাইতে: /vip add @user");
      }
      let msg = "👑 VIP LIST 👑\n\n";
      for (let i = 0; i < vips.length; i++) {
        let name = vips[i].name || "Unknown";
        try { name = await usersData.getName(vips[i].userID); } catch (e) {}
        msg += `${i + 1}. ${name}\n   ID: ${vips[i].userID}\n`;
      }
      msg += `\nTotal VIP: ${vips.length}`;
      return message.reply(msg);
    } catch (err) {
      return message.reply("❌ Error: " + err.message);
    }
  }
};
