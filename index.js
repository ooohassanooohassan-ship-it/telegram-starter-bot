import { Bot, InlineKeyboard } from "grammy";

const token = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
if (!token) {
  throw new Error("Bot token is missing!");
}

const bot = new Bot(token);
const users = new Map();
const predictions = new Map();
const ADMIN_ID = 7215686418;

// إعدادات مباراة اليوم (يمكنك تعديل أسماء الفرق من هنا)
let currentMatch = {
  title: "الأهلي 🆚 الزمالك",
  reward: 20,
  isOpen: true,
};

function getUser(id) {
  if (!users.has(id)) {
    users.set(id, {
      balance: 0,
      daily: false,
      watchedAds: [],
      referrals: 0,
      vip: false,
    });
  }
  return users.get(id);
}

// ================= القائمة الرئيسية =================
bot.command("start", async (ctx) => {
  const user = getUser(ctx.from.id);

  const keyboard = new InlineKeyboard()
    .text("💰 محفظتي", "wallet")
    .text("🎁 مكافأة يومية", "daily")
    .row()
    .text("⚽ توقعات الكورة", "matches")
    .text("🎮 الألعاب (جيم)", "games")
    .row()
    .text("📢 الإعلانات والمهام", "ads")
    .text("📱 البرامج", "apps")
    .row()
    .text("👥 دعوة الأصدقاء", "invite")
    .text("💸 استبدال النقاط", "withdraw");

  await ctx.reply(
    `أهلاً بيك في MaksabPro ❤️\nرصيدك الحالي: ${user.balance} نقطة`,
    { reply_markup: keyboard }
  );
});

// المحفظة
bot.callbackQuery("wallet", async (ctx) => {
  const user = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  await ctx.reply(`💰 محفظتك\nرصيدك الحالي: ${user.balance} نقطة`);
});

// المكافأة اليومية
bot.callbackQuery("daily", async (ctx) => {
  const user = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();

  if (user.daily) {
    return ctx.reply("استلمت مكافأة النهارده بالفعل ❤️");
  }

  user.balance += 10;
  user.daily = true;
  await ctx.reply("🎁 مبروك! كسبت 10 نقاط مجانية.");
});

// ================= 1. قسم توقعات الكورة =================
bot.callbackQuery("matches", async (ctx) => {
  await ctx.answerCallbackQuery();

  if (!currentMatch.isOpen) {
    return ctx.reply("⏳ التوقعات مغلقة حاليًا، انتظر المباراة القادمة!");
  }

  const keyboard = new InlineKeyboard()
    .text("فوز الفريق الأول (1)", "pred_1")
    .text("تعادل (X)", "pred_x")
    .row()
    .text("فوز الفريق الثاني (2)", "pred_2");

  await ctx.reply(
    `⚽ **توقعات مباريات اليوم (مجانًا)**\n\nالمباراة: **${currentMatch.title}**\nالجائزة: **${currentMatch.reward} نقطة** للتوقع الصحيح\n\nاختر توقعك الآن:`,
    { reply_markup: keyboard, parse_mode: "Markdown" }
  );
});

for (const option of [
  { key: "pred_1", name: "فوز الفريق الأول (1)" },
  { key: "pred_x", name: "تعادل (X)" },
  { key: "pred_2", name: "فوز الفريق الثاني (2)" },
]) {
  bot.callbackQuery(option.key, async (ctx) => {
    await ctx.answerCallbackQuery();
    predictions.set(ctx.from.id, option.key);
    await ctx.reply(
      `✅ تم تسجيل توقعك: **${option.name}**\nسيتم إضافة ${currentMatch.reward} نقطة لحسابك فور انتهاء المباراة إذا كان توقعك صحيحًا!`,
      { parse_mode: "Markdown" }
    );
  });
}

// ================= 2. قسم الألعاب (جيم) =================
bot.callbackQuery("games", async (ctx) => {
  await ctx.answerCallbackQuery();
  const keyboard = new InlineKeyboard()
    .text("⚽ ركلات الترجيح (8 نقاط)", "game_penalty")
    .row()
    .text("🎰 عجلة الحظ (حتى 15 نقطة)", "game_wheel")
    .row()
    .text("🔢 خمن الرقم (5 نقاط)", "game_guess")
    .row()
    .text("🎲 رمية النرد (7 نقاط)", "game_dice");

  await ctx.reply("🎮 **صالة ألعاب MaksabPro**\nاختر اللعبة وابدأ التحدي:", {
    reply_markup: keyboard,
    parse_mode: "Markdown",
  });
});

// لعبة ركلات الترجيح
bot.callbackQuery("game_penalty", async (ctx) => {
  await ctx.answerCallbackQuery();
  const keyboard = new InlineKeyboard()
    .text("⬅️ يسار", "pen_left")
    .text("⬆️ وسط", "pen_center")
    .text("➡️ يمين", "pen_right");

  await ctx.reply("⚽ سدد الكرة في الزاوية التي تختارها بعيدًا عن الحارس:", {
    reply_markup: keyboard,
  });
});

for (const dir of [
  { key: "pen_left", label: "اليسار" },
  { key: "pen_center", label: "الوسط" },
  { key: "pen_right", label: "اليمين" },
]) {
  bot.callbackQuery(dir.key, async (ctx) => {
    const user = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();
    const keeper = ["pen_left", "pen_center", "pen_right"][
      Math.floor(Math.random() * 3)
    ];

    if (dir.key !== keeper) {
      user.balance += 8;
      await ctx.reply(`🥅 جوووول! سددت في ${dir.label} والحارس قفز في اتجاه آخر. كسبت 8 نقاط!`);
    } else {
      await ctx.reply(`🧤 تصدى لها الحارس في ${dir.label}! حاول مرة أخرى.`);
    }
  });
}

// لعبة عجلة الحظ
bot.callbackQuery("game_wheel", async (ctx) => {
  const user = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  const prizes =;
  const won = prizes[Math.floor(Math.random() * prizes.length)];

  if (won > 0) {
    user.balance += won;
    await ctx.reply(`🎰 لفت العجلة ووقفت على **${won} نقطة**! مبروك 🎉`, {
      parse_mode: "Markdown",
    });
  } else {
    await ctx.reply("🎰 لفت العجلة ووقفت على (حظ أوفر)! جرب تاني.");
  }
});

// لعبة خمن الرقم
bot.callbackQuery("game_guess", async (ctx) => {
  await ctx.answerCallbackQuery();
  const keyboard = new InlineKeyboard()
    .text("1", "guess_1")
    .text("2", "guess_2")
    .text("3", "guess_3")
    .text("4", "guess_4")
    .text("5", "guess_5");

  await ctx.reply("🔢 خمن الرقم الصحيح من 1 إلى 5:", { reply_markup: keyboard });
});

for (let i = 1; i <= 5; i++) {
  bot.callbackQuery(`guess_${i}`, async (ctx) => {
    const user = getUser(ctx.from.id);
    const answer = Math.floor(Math.random() * 5) + 1;
    await ctx.answerCallbackQuery();

    if (i === answer) {
      user.balance += 5;
      await ctx.reply("🎉 إجابة صحيحة! كسبت 5 نقاط.");
    } else {
      await ctx.reply(`حظ أوفر! الرقم الصحيح كان ${answer}`);
    }
  });
}

// لعبة النرد
bot.callbackQuery("game_dice", async (ctx) => {
  const user = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  const dice = Math.floor(Math.random() * 6) + 1;

  if (dice >= 5) {
    user.balance += 7;
    await ctx.reply(`🎲 النرد وقف على (${dice})! كسبت 7 نقاط.`);
  } else {
    await ctx.reply(`🎲 النرد وقف على (${dice}). تحتاج 5 أو 6 للفوز!`);
  }
});

// ================= 3. قسم الإعلانات والمهام =================
bot.callbackQuery("ads", async (ctx) => {
  await ctx.answerCallbackQuery();
  const keyboard = new InlineKeyboard()
    .url("📺 مشاهدة إعلان / زيارة موقع (5 نقاط)", "https://example.com")
    .row()
    .text("🎁 استلام مكافأة الإعلان (5 نقاط)", "claim_ad_1")
    .row()
    .url("📣 اشترك في قناتنا (10 نقاط)", "https://t.me")
    .row()
    .text("🎁 استلام مكافأة القناة (10 نقاط)", "claim_ad_2");

  await ctx.reply(
    "📢 **قسم الإعلانات والمهام**\n\nافتح الإعلان أو القناة أولاً، ثم اضغط على زر استلام المكافأة لإضافة النقاط فورًا:",
    { reply_markup: keyboard, parse_mode: "Markdown" }
  );
});

for (const ad of [
  { key: "claim_ad_1", id: "ad1", points: 5 },
  { key: "claim_ad_2", id: "ad2", points: 10 },
]) {
  bot.callbackQuery(ad.key, async (ctx) => {
    const user = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();

    if (user.watchedAds.includes(ad.id)) {
      return ctx.reply("⚠️ استلمت مكافأة هذا الإعلان بالفعل!");
    }

    user.watchedAds.push(ad.id);
    user.balance += ad.points;
    await ctx.reply(`✅ تم التحقق! أُضيفت **${ad.points} نقاط** إلى محفظتك.`, {
      parse_mode: "Markdown",
    });
  });
}

// ================= قسم البرامج والدعوة والاستبدال =================
bot.callbackQuery("apps", async (ctx) => {
  await ctx.answerCallbackQuery();
  const keyboard = new InlineKeyboard()
    .url("📲 تحميل التطبيق الأول (20 نقطة)", "https://example.com")
    .row()
    .text("✅ إرسال إثبات التحميل", "confirm_app");

  await ctx.reply("📱 حمّل التطبيق ثم أرسل صورة لقطة شاشة هنا:", {
    reply_markup: keyboard,
  });
});

bot.callbackQuery("confirm_app", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("📸 ابعت صورة (سكرين شوت) للتطبيق هنا لمراجعتها وإضافة النقاط.");
});

bot.callbackQuery("invite", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `👥 رابط دعوتك الخاص:\nhttps://t.me{ctx.me.username}?start=${ctx.from.id}`
  );
});

bot.callbackQuery("withdraw", async (ctx) => {
  await ctx.answerCallbackQuery();
  const user = getUser(ctx.from.id);

  if (user.balance < 200) {
    return ctx.reply("❌ تحتاج 200 نقطة على الأقل لطلب الاستبدال.");
  }

  await ctx.reply("اكتب تفاصيل طلب الاستبدال في رسالة واحدة.");
});

// ================= لوحة تحكم الأدمن (لتوزيع نقاط المباريات) =================
bot.command("admin", async (ctx) => {
  if (ctx.from.id !== ADMIN_ID) return;

  const keyboard = new InlineKeyboard()
    .text("🏆 فوز الفريق الأول (1)", "win_pred_1")
    .text("🤝 تعادل (X)", "win_pred_x")
    .row()
    .text("🏆 فوز الفريق الثاني (2)", "win_pred_2");

  await ctx.reply(
    `👑 **لوحة تحكم الإدارة**\n\nعدد المستخدمين الحاليين: ${users.size}\nعدد المتوقعين للمباراة: ${predictions.size}\n\nاختر النتيجة النهائية للمباراة لتوزيع النقاط تلقائيًا على الفائزين:`,
    { reply_markup: keyboard, parse_mode: "Markdown" }
  );
});

for (const res of ["pred_1", "pred_x", "pred_2"]) {
  bot.callbackQuery(`win_${res}`, async (ctx) => {
    if (ctx.from.id !== ADMIN_ID) return;
    await ctx.answerCallbackQuery();

    let winnersCount = 0;
    for (const [userId, userChoice] of predictions.entries()) {
      if (userChoice === res) {
        const user = getUser(userId);
        user.balance += currentMatch.reward;
        winnersCount++;
        bot.api
          .sendMessage(
            userId,
            `🎉 مبروك! توقعك لمباراة (${currentMatch.title}) كان صحيحًا وكسبت ${currentMatch.reward} نقطة!`
          )
          .catch(() => {});
      }
    }

    predictions.clear();
    await ctx.reply(
      `✅ تم توزيع ${currentMatch.reward} نقطة تلقائيًا على **${winnersCount}** فائز وإرسال إشعار لهم!`,
      { parse_mode: "Markdown" }
    );
  });
}

// استقبال الصور وتحويلها للأدمن
