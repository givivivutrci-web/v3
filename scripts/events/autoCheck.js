module.exports = {
  config: {
    name: "autoCheck",
    version: "3.0",
    author: "Mojahaid",
    role: 0,
    shortDescription: "Auto ID Check All Group",
    longDescription: "Send to all groups every 30 minute",
    category: "system"
  },

  onStart: async function ({ api, threadsData }) {
    const sendToAll = async () => {
      try {
        const allThreads = await threadsData.getAll();
        const time = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" });

        const msg = `╔═══════════════════════════╗
║  👑 𝗠𝗢𝗝𝗔𝗛𝗔𝗜𝗗 𝗕𝗢𝗧 👑  ║
║   ✨ 𝗔𝗨𝗧𝗢 𝗖𝗛𝗘𝗖𝗞 𝗦𝗬𝗦𝗧𝗘𝗠 ✨   ║
╚═══════════════════════════╝

        🌸 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 🌸
   ━━━━━━━━━━━━━━━━━━━━━━━

╭───── ❰ 🟢 𝗦𝗧𝗔𝗧𝗨𝗦 ❱ ─────╮
│
│  ✅ ┊ 𝗔𝗜𝗗𝗜 : 𝗧𝗛𝗜𝗞 𝗔𝗖𝗛𝗘
│  🤖 ┊ 𝗕𝗢𝗧 : 𝗢𝗡𝗟𝗜𝗡𝗘 🟢
│  ⚡ ┊ 𝗣𝗢𝗪𝗘𝗥 : 100%
│  👑 ┊ 𝗢𝗪𝗡𝗘𝗥 : 𝗠𝗢𝗝𝗔𝗛𝗔𝗜𝗗
│  🕒 ┊ 𝗧𝗜𝗠𝗘 : ${time}
│
╰───────────────────────╯

╭── ❰ 📢 𝗡𝗢𝗧𝗜𝗖𝗘 ❱ ──╮
│  ✨ এই মেসেজ প্রতি
│     ৩০ মিনিটে আসবে।
│  ❌ না এলে বুঝবেন বট বা
│     আইডিতে সমস্যা হয়েছে!
╰──────────────╯

   😁 𝗭𝗛𝗨𝗞𝗜 𝟭𝟬𝟬% 𝗙𝗘𝗞 😁

  ✦ ───────────────── ✦
  💎 𝗠𝗔𝗗𝗘 𝗕𝗬 𝗠𝗢𝗝𝗔𝗛𝗔𝗜𝗗 💎
  ✦ ───────────────── ✦`;

        for (const thread of allThreads) {
          if (thread.isGroup) {
            api.sendMessage(msg, thread.threadID);
            await new Promise(r => setTimeout(r, 2000)); // ২ সেকেন্ড গ্যাপ
          }
        }
      } catch (e) {
        console.log("AutoCheck Error:", e);
      }
    };

    // বট চালু হইলেই ১ বার যাইবো
    setTimeout(sendToAll, 10000);

    // তারপর প্রতি ৩০ মিনিট পর পর
    setInterval(sendToAll, 1800000);
  }
};
