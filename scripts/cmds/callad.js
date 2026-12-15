const { getStreamsFromAttachment, log } = global.utils;

const mediaTypes = [
  "photo",
  "png",
  "animated_image",
  "video",
  "audio"
];

module.exports = {
  config: {
    name: "callad",
    version: "2.8",
    author: "mojahaid",
    countDown: 5,
    role: 0,
    description: {
      en: "Send report, feedback or bug reports to bot admins"
    },
    category: "box chat",
    guide: {
      en: "{pn} <message>"
    }
  },

  langs: {
    en: {
      missingMessage: "Please enter a message to send to admin.",
      sendByGroup: "\n- Group: %1\n- Thread ID: %2",
      sendByUser: "\n- Sent from user",
      content: "\n\nContent:\n─────────────────\n%1\n─────────────────\nReply to this message to contact the user.",
      success: "Your message was sent to %1 admin(s) successfully!\n%2",
      failed: "Failed to send your message to %1 admin(s).\n%2",
      reply: "📍 Reply from admin %1:\n─────────────────\n%2\n─────────────────",
      replySuccess: "Your reply was sent to admin successfully!",
      feedback: "📝 Feedback from user %1:\n- User ID: %2%3\n\nContent:\n─────────────────\n%4\n─────────────────",
      replyUserSuccess: "Your reply was sent to the user successfully!",
      noAdmin: "❌ No bot admin is configured.",
      sendError: "❌ An error occurred while sending the message."
    }
  },

  onStart: async function ({
    args,
    message,
    event,
    usersData,
    threadsData,
    api,
    commandName,
    getLang
  }) {
    const { config } = global.GoatBot;

    if (!args.length)
      return message.reply(getLang("missingMessage"));

    if (!config.adminBot || config.adminBot.length === 0)
      return message.reply(getLang("noAdmin"));

    const { senderID, threadID, isGroup } = event;

    try {
      const senderName = await usersData.getName(senderID);

      let groupInfo = "";

      if (isGroup) {
        const threadData = await threadsData.get(threadID);
        groupInfo = getLang(
          "sendByGroup",
          threadData.threadName || "Unknown",
          threadID
        );
      }

      const msg =
        "==📨 CALL ADMIN 📨==\n" +
        `- User Name: ${senderName}\n` +
        `- User ID: ${senderID}` +
        (isGroup ? groupInfo : getLang("sendByUser"));

      const attachments = [
        ...(event.attachments || []),
        ...(event.messageReply?.attachments || [])
      ].filter(item => mediaTypes.includes(item.type));

      const formMessage = {
        body: msg + getLang("content", args.join(" ")),
        mentions: [{
          id: senderID,
          tag: senderName
        }],
        attachment: await getStreamsFromAttachment(attachments)
      };

      const successIDs = [];
      const failedIDs = [];

      const adminNames = await Promise.all(
        config.adminBot.map(async id => ({
          id,
          name: await usersData.getName(id).catch(() => id)
        }))
      );

      for (const uid of config.adminBot) {
        try {
          const sent = await api.sendMessage(formMessage, uid);

          successIDs.push(uid);

          global.GoatBot.onReply.set(sent.messageID, {
            commandName,
            messageID: sent.messageID,
            threadID,
            messageIDSender: event.messageID,
            type: "userCallAdmin"
          });

        } catch (err) {
          failedIDs.push({
            adminID: uid,
            error: err
          });
        }
      }

      let result = "";

      if (successIDs.length) {
        result += getLang(
          "success",
          successIDs.length,
          adminNames
            .filter(item => successIDs.includes(item.id))
            .map(item => `@${item.name}`)
            .join("\n")
        );
      }

      if (failedIDs.length) {
        result += "\n" + getLang(
          "failed",
          failedIDs.length,
          failedIDs
            .map(item => item.adminID)
            .join(", ")
        );

        log.err("CALL ADMIN", failedIDs);
      }

      return message.reply({
        body: result,
        mentions: adminNames.map(item => ({
          id: item.id,
          tag: item.name
        }))
      });

    } catch (err) {
      log.err("CALL ADMIN", err);
      return message.reply(getLang("sendError"));
    }
  },

  onReply: async function ({
    args,
    event,
    api,
    message,
    Reply,
    usersData,
    commandName,
    getLang
  }) {
    const {
      type,
      threadID,
      messageIDSender
    } = Reply;

    try {
      const senderName =
        await usersData.getName(event.senderID);

      const attachments = (event.attachments || [])
        .filter(item => mediaTypes.includes(item.type));

      const streams =
        await getStreamsFromAttachment(attachments);

      switch (type) {

        case "userCallAdmin": {
          const formMessage = {
            body: getLang(
              "reply",
              senderName,
              args.join(" ")
            ),
            mentions: [{
              id: event.senderID,
              tag: senderName
            }],
            attachment: streams
          };

          const info = await api.sendMessage(
            formMessage,
            threadID,
            messageIDSender
          );

          await message.reply(
            getLang("replyUserSuccess")
          );

          global.GoatBot.onReply.set(info.messageID, {
            commandName,
            messageID: info.messageID,
            messageIDSender: event.messageID,
            threadID: event.threadID,
            type: "adminReply"
          });

          break;
        }

        case "adminReply": {
          let groupText = "";

          if (event.isGroup) {
            const info = await api.getThreadInfo(
              event.threadID
            );

            groupText = getLang(
              "sendByGroup",
              info.threadName || "Unknown",
              event.threadID
            );
          }

          const formMessage = {
            body: getLang(
              "feedback",
              senderName,
              event.senderID,
              groupText,
              args.join(" ")
            ),
            mentions: [{
              id: event.senderID,
              tag: senderName
            }],
            attachment: streams
          };

          const info = await api.sendMessage(
            formMessage,
            threadID,
            messageIDSender
          );

          await message.reply(
            getLang("replySuccess")
          );

          global.GoatBot.onReply.set(info.messageID, {
            commandName,
            messageID: info.messageID,
            messageIDSender: event.messageID,
            threadID: event.threadID,
            type: "userCallAdmin"
          });

          break;
        }

        default:
          break;
      }

    } catch (err) {
      log.err("CALL ADMIN REPLY", err);
      return message.reply(getLang("sendError"));
    }
  }
};
