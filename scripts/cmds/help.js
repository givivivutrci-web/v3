module.exports = {
  config: {
    name: "help",
    aliases: ["menu"],
    version: "15.0",
    author: "MOJAHAID",
    role: 0,
    countDown: 3,
    shortDescription: "Help Menu - 225 Commands With Page",
    category: "System",
    guide: "{pn}help [page | command]"
  },

  onStart: async function ({ message, args, prefix, api }) {
    const commandsMap = global.GoatBot.commands;

    const categoryIcons = {
      "Admin": "⚜️", "AI": "🧠", "Group": "👥", "Image": "🖼️",
      "Game": "🎮", "Love": "💗", "Tag Fun": "🏷️", "NSFW": "🔞",
      "Media": "🎬", "System": "⚙️", "Utility": "🛠️", "Fun": "😂",
      "Economy": "💰", "Owner": "👑", "Rank": "🏆", "Search": "🔍",
      "Entertainment": "🎭", "Others": "📦"
    };

    // ===== SINGLE COMMAND INFO =====
    // .help <commandName> লিখলে ওইটার ইনফো দিবে
    // কিন্তু .help 1 / 2 / 3 / 4 / 5 লিখলে পেজ দিবে
    if (args[0] && isNaN(args[0])) {
      const cmd = commandsMap.get(args[0].toLowerCase())
        || [...commandsMap.values()].find(c => c.config.aliases?.includes(args[0].toLowerCase()));
      if (!cmd) return message.reply(`❌ | Command not found!\nTry: ${prefix}help`);
      return message.reply(
`彡 𝗖𝗢𝗠𝗠𝗔𝗡𝗗 𝗜𝗡𝗙𝗢 彡

  📌  𝗡𝗮𝗺𝗲       : ${cmd.config.name}
  🗂️  𝗖𝗮𝘁𝗲𝗴𝗼𝗿𝘆    : ${cmd.config.category}
  📝  𝗗𝗲𝘀𝗰𝗿𝗶𝗽𝘁𝗶𝗼𝗻  : ${cmd.config.shortDescription || "N/A"}
  💡  𝗨𝘀𝗮𝗴𝗲       : ${prefix}${cmd.config.name}
  🔖  𝗔𝗹𝗶𝗮𝘀𝗲𝘀      : ${cmd.config.aliases ? cmd.config.aliases.join(", ") : "None"}`
      );
    }

    // ===== সব কমান্ড নেওয়া, কোনো ফিল্টার নাই =====
    const allCommands = [];
    const categories = {};

    for (let [name, cmd] of commandsMap) {
      const cat = cmd.config.category || "Others";
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(name);
      allCommands.push({ name, cat });
    }

    // নাম অনুযায়ী সাজানো
    allCommands.sort((a, b) => a.name.localeCompare(b.name));

    const PER_PAGE = 50;
    const total = allCommands.length;
    const totalPage = Math.ceil(total / PER_PAGE);

    let page = parseInt(args[0]) || 1;
    if (page < 1) page = 1;
    if (page > totalPage) page = totalPage;

    const start = (page - 1) * PER_PAGE;
    const end = start + PER_PAGE;
    const pageCommands = allCommands.slice(start, end);

    // ===== LOADING =====
    const loadingFrames = [
      "⏳ 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂...\n▰▱▱▱▱▱▱▱▱▱ 10%",
      "⏳ 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂...\n▰▰▰▱▱▱▱▱▱▱ 30%",
      "⏳ 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂...\n▰▰▰▰▰▱▱▱▱▱ 50%",
      "⏳ 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂...\n▰▰▰▰▰▰▰▱▱▱ 70%",
      "⏳ 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂...\n▰▰▰▰▰▰▰▰▰▱ 90%",
      "✅ 𝗛𝗲𝗹𝗽 𝗠𝗲𝗻𝘂 𝗥𝗲𝗮𝗱𝘆!\n▰▰▰▰▰▰▰▰▰▰ 100%"
    ];

    let loadingMsg;
    try { loadingMsg = await message.reply(loadingFrames[0]); } catch {}
    for (let i = 1; i < loadingFrames.length; i++) {
      await new Promise(r => setTimeout(r, 250));
      if (loadingMsg) {
        try { await api.editMessage(loadingFrames[i], loadingMsg.messageID); } catch {}
      }
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
    const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });

    let msg = `彡 𝗧𝗢𝗥𝗨 𝗛𝗘𝗟𝗣 𝗣𝗔𝗡𝗘𝗟 彡\n\n`;
    msg += `   📦  𝗧𝗼𝘁𝗮𝗹 𝗖𝗼𝗺𝗺𝗮𝗻𝗱𝘀 : ${total}\n`;
    msg += `   📄  𝗣𝗮𝗴𝗲         : ${page}/${totalPage}\n`;
    msg += `   🔑  𝗣𝗿𝗲𝗳𝗶𝘅       : 『 ${prefix} 』\n`;
    msg += `   📅  𝗗𝗮𝘁𝗲         : ${dateStr}\n`;
    msg += `   🕒  𝗧𝗶𝗺𝗲 (𝗕𝗗)    : ${timeStr}\n\n`;
    msg += `   ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n`;

    // পেজের কমান্ডগুলা ক্যাটাগরি অনুযায়ী দেখানো
    const pageCats = {};
    for (let c of pageCommands) {
      if (!pageCats[c.cat]) pageCats[c.cat] = [];
      pageCats[c.cat].push(c.name);
    }

    for (let [cat, cmds] of Object.entries(pageCats)) {
      const icon = categoryIcons[cat] || "📦";
      msg += `┌─「 ${icon}  ${cat.toUpperCase()} 」\n`;
      for (let i = 0; i < cmds.length; i += 2) {
        const left = cmds[i];
        const right = cmds[i + 1];
        msg += right ? `│  ✧ ${left}   ✧ ${right}\n` : `│  ✧ ${left}\n`;
      }
      msg += `└───────────────\n\n`;
    }

    msg += `彡 𝗡𝗘𝗫𝗧 𝗣𝗔𝗚𝗘 彡\n`;
    if (page < totalPage) msg += `   👉 Next : ${prefix}help ${page + 1}\n`;
    if (page > 1) msg += `   👈 Prev : ${prefix}help ${page - 1}\n`;
    msg += `   👤 Admin : MOJAHAID\n`;
    msg += `   💡 Tip : ${prefix}help <command> = Command Info`;

    if (loadingMsg) {
      try { await api.unsendMessage(loadingMsg.messageID); } catch {}
    }
    return message.reply(msg);
  }
};
