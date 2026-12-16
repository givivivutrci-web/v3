module.exports = {
  config: {
    name: "topmessage",
    aliases: ["topmsg", "top"],
    version: "1.0",
    author: "Mojahaid",
    countDown: 5,
    role: 0,
    description: {
      en: "Show top message senders in group"
    },
    category: "group",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ message, event, threadsData, usersData, api }) {
    try {
      const threadID = event.threadID;
      const threadData = await threadsData.get(threadID);
      const members = threadData.members || [];

      if (members.length === 0) {
        return message.reply("❌ এই গ্রুপে কোনো মেম্বার ডাটা পাওয়া যায়নি।");
      }

      const sorted = members
        .filter(m => m.count && m.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      if (sorted.length === 0) {
        return message.reply("❌ এখনো কারো মেসেজ কাউন্ট জমা হয়নি। একটু চ্যাট করার পর আবার চেষ্টা করো।");
      }

      let msg = "🏆 TOP MESSAGE SENDERS 🏆\n\n";

      for (let i = 0; i < sorted.length; i++) {
        const user = sorted[i];
        let name = "Unknown";
        try {
          name = await usersData.getName(user.userID);
        } catch (e) {
          name = "Unknown";
        }
        const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`;
        msg += `${medal} ${name}\n   💬 ${user.count} messages\n`;
      }

      msg += `\n👥 Total Members: ${members.length}`;
      return message.reply(msg);

    } catch (err) {
      console.error("[TOPMESSAGE ERROR]", err);
      return message.reply("❌ Top message দেখতে সমস্যা হয়েছে:\n" + err.message);
    }
  }
};
