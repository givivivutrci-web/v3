const os = require("os");

module.exports = {
  config: {
    name: "uptime2",
    aliases: ["upt2", "up2"],
    version: "2.8",
    author: "mojahaid",
    countDown: 15,
    role: 0,
    shortDescription: "Display bot uptime",
    longDescription: {
      en: "Display bot uptime and system stats"
    },
    category: "system",
    guide: {
      en: "{pn}: Display bot uptime and system stats"
    }
  },

  onStart: async function ({
    message,
    event,
    usersData,
    threadsData,
    api
  }) {
    const startTime = Date.now();

    try {
      const users = await usersData.getAll();
      const groups = await threadsData.getAll();
      const uptime = process.uptime();

      const days = Math.floor(uptime / 86400);
      const hours = Math.floor((uptime % 86400) / 3600);
      const minutes = Math.floor((uptime % 3600) / 60);
      const seconds = Math.floor(uptime % 60);

      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const usedMemory = totalMemory - freeMemory;

      const memPercentage =
        ((usedMemory / totalMemory) * 100).toFixed(1);

      const barLength = 10;
      const filledBar = Math.min(
        barLength,
        Math.round((memPercentage / 100) * barLength)
      );

      const ramBar =
        "█".repeat(filledBar) +
        "▒".repeat(barLength - filledBar);

      const usedMemoryGB =
        (usedMemory / 1024 ** 3).toFixed(2);

      const totalMemoryGB =
        (totalMemory / 1024 ** 3).toFixed(2);

      const cpuModel = os.cpus()[0]?.model || "Unknown";
      const cpuLoad = os.loadavg()[0].toFixed(2);
      const nodeVersion = process.version;

      const bangladeshTime = new Date().toLocaleString(
        "en-US",
        {
          timeZone: "Asia/Dhaka",
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        }
      );

      let mediaBan = false;

      try {
        mediaBan =
          await threadsData.get(event.threadID, "mediaBan") || false;
      } catch (e) {
        mediaBan = false;
      }

      const mediaStatus = mediaBan
        ? "🚫 Restricted"
        : "✅ Active";

      const botPing = Date.now() - startTime;

      const segments = [
        `╭─❒ SYSTEM UPTIME
│ 🕒 ${days}d ${hours}h ${minutes}m ${seconds}s
╰───────────────❒`,

        `╭─❒ RESOURCE USAGE
│ 📟 RAM: [${ramBar}] ${memPercentage}%
│ 📥 ${usedMemoryGB}GB / ${totalMemoryGB}GB
│ 🛡️ CPU: ${cpuModel}
│ ⚡ Load: ${cpuLoad}
╰───────────────❒`,

        `╭─❒ BOT STATUS
│ 🚀 Ping: ${botPing}ms
│ 📦 Node: ${nodeVersion}
│ 👥 Users: ${users.length}
│ 🏘️ Groups: ${groups.length}
╰───────────────❒`,

        `╭─❒ SECURITY & TIME
│ 🖼️ Media: ${mediaStatus}
│ 📅 ${bangladeshTime}
╰───────────────❒`,

        `✨ Status: All systems are operational.
Created by: mojahaid`
      ];

      const loadingFrames = [
        "『 ▒▒▒▒▒▒▒▒▒▒ 』 0%",
        "『 ██▒▒▒▒▒▒▒▒ 』 25%",
        "『 █████▒▒▒▒▒ 』 50%",
        "『 ███████▒▒▒ 』 75%",
        "『 ██████████ 』 100%"
      ];

      const sentMessage = await message.reply(
        "🔄 Fetching System Data..."
      );

      const sleep = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

      for (let i = 0; i < segments.length; i++) {
        await sleep(700);

        const content =
          `⚙️ SYSTEM DASHBOARD\n` +
          `${loadingFrames[i]}\n\n` +
          segments.slice(0, i + 1).join("\n");

        await api.editMessage(
          content,
          sentMessage.messageID
        );
      }

    } catch (err) {
      console.error("Uptime2 Error:", err);
      return message.reply(
        "❌ Error: System data fetch failed."
      );
    }
  }
};
