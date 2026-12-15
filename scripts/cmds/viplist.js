const fs = require("fs");
const path = require("path");
const 【entity-axios¦canonical_name=axios】 = require("【entity-axios¦canonical_name=axios】");
const { createCanvas, loadImage } = require("canvas");
const dataPath = path.join(__dirname, "vip.json");

function getData() {
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify([]));
  return JSON.parse(fs.readFileSync(dataPath));
}

module.exports = {
  config: {
    name: "viplist",
    aliases: ["vip", "vip-list", "vips"],
    version: "1.0",
    author: "MOJAHAID",
    countDown: 5,
    role: 0,
    shortDescription: "VIP লিস্ট",
    longDescription: "ছবিসহ VIP লিস্ট দেখাবে",
    category: "group",
    guide: "{pn}vip | {pn}vip add @tag | {pn}vip remove @tag"
  },

  onStart: async function({ api, event, args, usersData }) {
    const data = getData();
    const action = args[0]?.toLowerCase();

    // VIP ADD - শুধু এডমিন পারবে
    if (action == "add") {
      const id = Object.keys(event.mentions)[0];
      if (!id) return api.sendMessage("কাকে VIP বানাবো? তাকে Tag করো।\nযেমন: !vip add @MOJAHAID", event.threadID, event.messageID);
      if (data.includes(id)) return api.sendMessage("সে আগেই VIP আছে।", event.threadID, event.messageID);
      data.push(id);
      fs.writeFileSync(dataPath, JSON.stringify(data));
      return api.sendMessage("✅ VIP তে যোগ করা হইছে!", event.threadID, event.messageID);
    }

    // VIP REMOVE
    if (action == "remove" || action == "delete") {
      const id = Object.keys(event.mentions)[0];
      if (!id) return api.sendMessage("কাকে VIP থেকে বাদ দিবো? Tag করো।", event.threadID, event.messageID);
      const newData = data.filter(x => x != id);
      fs.writeFileSync(dataPath, JSON.stringify(newData));
      return api.sendMessage("❌ VIP থেকে বাদ দেওয়া হইছে!", event.threadID, event.messageID);
    }

    // VIP LIST দেখানো
    if (data.length == 0) return api.sendMessage("এখনো কেউ VIP নাই।\n!vip add @tag দিয়া VIP বানাও।", event.threadID, event.messageID);

    const W = 850, H = 220 + data.length * 110;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0f2b");
    bg.addColorStop(1, "#05071a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 48px Arial";
    ctx.fillText("👑 VIP LIST 👑", W/2, 70);
    ctx.fillStyle = "#aaa";
    ctx.font = "18px Arial";
    ctx.fillText("SPECIAL MEMBERS • TOP LEGENDS", W/2, 100);
    ctx.fillStyle = "#FFD700";
    ctx.fillRect(40, 120, W-80, 2);

    let y = 150;
    for (let i = 0; i < data.length; i++) {
      const id = data[i];
      let name = "Unknown";
      try {
        const u = await usersData.get(id);
        if (u?.name) name = u.name;
      } catch(e) {}

      const boxY = y + i * 110;
      ctx.fillStyle = "#1a1f45";
      ctx.beginPath();
      ctx.roundRect(30, boxY, W-60, 90, 15);
      ctx.fill();
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 2;
      ctx.stroke();

      // পিক
      try {
        const info = await api.getUserInfo(id);
        const url = info[id]?.thumbSrc;
        const res = await axios.get(url, { responseType: "arraybuffer" });
        const av = await loadImage(Buffer.from(res.data));
        ctx.save();
        ctx.beginPath();
        ctx.arc(100, boxY+45, 35, 0, Math.PI*2);
        ctx.clip();
        ctx.drawImage(av, 65, boxY+10, 70, 70);
        ctx.restore();
      } catch(e) {}

      ctx.textAlign = "left";
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 28px Arial";
      ctx.fillText(`👑 ${i+1}. ${name.slice(0,18)}`, 160, boxY+45);
      ctx.fillStyle = "#00ffcc";
      ctx.font = "bold 18px Arial";
      ctx.fillText(`VIP MEMBER`, 160, boxY+70);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#666";
    ctx.font = "14px Arial";
    ctx.fillText("MADE BY MOJAHAID • VIP FOREVER", W/2, H-20);

    const imgPath = path.join(__dirname, "vip.png");
    fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

    api.sendMessage({
      body: `👑 VIP LIST - ${data.length} জন VIP`,
      attachment: fs.createReadStream(imgPath)
    }, event.threadID, event.messageID);
  }
};
