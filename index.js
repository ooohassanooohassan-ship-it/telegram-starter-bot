import { Bot, InlineKeyboard } from "grammy";

const token = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
const bot = new Bot(token);
const users = new Map();
const predictions = new Map();
const ADMIN_ID = 7215686418;
const match = { title: "الأهلي 🆚 الزمالك", reward: 20 };

function getUser(id) {
  if (!users.has(id)) {
    users.set(id, { balance: 0, daily: false, ads: "" });
  }
  return users.get(id);
}

bot.command("start", async (ctx) => {
  const u = getUser(ctx.from.id);
  const kb = new InlineKeyboard()
    .text("💰 محفظتي", "wallet").text("🎁 مكافأة يومية", "daily").row()
    .text("⚽ توقعات الكورة", "matches").text("🎮 الألعاب (جيم)", "games").row()
    .text("📢 الإعلانات والمهام", "ads").text("👥 دعوة الأصدقاء", "invite").row()
    .text("💸 استبدال النقاط", "withdraw");
  await ctx.reply(`أهلاً بيك في MaksabPro ❤️\nرصيدك الحالي: ${u.balance} نقطة`, { reply_markup: kb });
});

bot.callbackQuery("wallet", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(`💰 محفظتك\nرصيدك الحالي: ${getUser(ctx.from.id).balance} نقطة`);
});

bot.callbackQuery("daily", async (ctx) => {
  const u = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  if (u.daily) return ctx.reply("استلمت مكافأة النهارده بالفعل ❤️");
  u.balance += 10;
  u.daily = true;
  await ctx.reply("🎁 مبروك! كسبت 10 نقاط مجانية.");
});

bot.callbackQuery("matches", async (ctx) => {
  await ctx.answerCallbackQuery();
  const kb = new InlineKeyboard()
    .text("فوز الأول (1)", "p_1").text("تعادل (X)", "p_x").row()
    .text("فوز الثاني (2)", "p_2");
  await ctx.reply(`⚽ مباراة اليوم: ${match.title}\nالجائزة: ${match.reward} نقطة\nاختر توقعك:`, { reply_markup: kb });
});

for (const k of ["p_1", "p_x", "p_2"]) {
  bot.callbackQuery(k, async (ctx) => {
    await ctx.answerCallbackQuery();
    predictions.set(ctx.from.id, k);
    await ctx.reply(`✅ تم تسجيل توقعك! ستصلك ${match.reward} نقطة تلقائيًا عند الفوز.`);
  });
}

bot.callbackQuery("games", async (ctx) => {
  await ctx.answerCallbackQuery();
  const kb = new InlineKeyboard()
    .text("⚽ ركلات الترجيح (8 نقاط)", "g_pen").row()
    .text("🎰 عجلة الحظ (حتى 15 نقطة)", "g_wheel").row()
    .text("🎲 رمية النرد (7 نقاط)", "g_dice");
  await ctx.reply("🎮 صالة ألعاب MaksabPro - اختر لعبتك:", { reply_markup: kb });
});

bot.callbackQuery("g_pen", async (ctx) => {
  await ctx.answerCallbackQuery();
  const kb = new InlineKeyboard().text("⬅️ يسار", "k_1").text("⬆️ وسط", "k_2").text("➡️ يمين", "k_3");
  await ctx.reply("⚽ اختر زاوية التسديد:", { reply_markup: kb });
});

for (const k of ["k_1", "k_2", "k_3"]) {
  bot.callbackQuery(k, async (ctx) => {
    const u = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();
    if (k !== "k_" + (Math.floor(Math.random() * 3) + 1)) {
      u.balance += 8;
      await ctx.reply("🥅 جوووول! كسبت 8 نقاط.");
    } else {
      await ctx.reply("🧤 تصدى لها الحارس! حاول تاني.");
    }
  });
}

bot.callbackQuery("g_wheel", async (ctx) => {
  const u = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  const won = new Array(0, 5, 10, 15)[Math.floor(Math.random() * 4)];
  u.balance += won;
  await ctx.reply(won > 0 ? `🎰 مبروك! كسبت ${won} نقطة.` : "🎰 حظ أوفر المرة الجاية!");
});

bot.callbackQuery("g_dice", async (ctx) => {
  const u = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  const d = Math.floor(Math.random() * 6) + 1;
  if (d >= 5) {
    u.balance += 7;
    await ctx.reply(`🎲 النرد وقف على (${d})! كسبت 7 نقاط.`);
  } else {
    await ctx.reply(`🎲 النرد وقف على (${d}). تحتاج 5 أو 6 للفوز!`);
  }
});

bot.callbackQuery("ads", async (ctx) => {
  await ctx.answerCallbackQuery();
  const kb = new InlineKeyboard()
    .url("📺 مشاهدة إعلان (5 نقاط)", "https://example.com").row()
    .text("🎁 استلام مكافأة الإعلان", "ad_1").row()
    .url("📣 اشترك في القناة (10 نقاط)", "https://t.me").row()
    .text("🎁 استلام مكافأة القناة", "ad_2");
  await ctx.reply("📢 افتح الإعلان أو القناة ثم اضغط استلام المكافأة:", { reply_markup: kb });
});

bot.callbackQuery("ad_1", async (ctx) => {
  const u = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  if (u.ads.includes("1")) return ctx.reply("⚠️ استلمت هذه المكافأة بالفعل!");
  u.ads += "1";
  u.balance += 5;
  await ctx.reply("✅ أُضيفت 5 نقاط لمحفظتك.");
});

bot.callbackQuery("ad_2", async (ctx) => {
  const u = getUser(ctx.from.id);
  await ctx.answerCallbackQuery();
  if (u.ads.includes("2")) return ctx.reply("⚠️ استلمت هذه المكافأة بالفعل!");
  u.ads += "2";
  u.balance += 10;
  await ctx.reply("✅ أُضيفت 10 نقاط لمحفظتك.");
});

bot.callbackQuery("invite", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(`👥 رابط دعوتك:\nhttps://t.me{ctx.me.username}?start=${ctx.from.id}`);
});

bot.callbackQuery("withdraw", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (getUser(ctx.from.id).balance < 200) return ctx.reply("❌ تحتاج 200 نقطة على الأقل.");
  await ctx.reply("اكتب تفاصيل طلب الاستبدال في رسالة واحدة.");
});

bot.command("admin", async (ctx) => {
  if (ctx.from.id !== ADMIN_ID) return;
  const kb = new InlineKeyboard()
    .text("🏆 فوز الأول", "w_p_1").text("🤝 تعادل", "w_p_x").text("🏆 فوز الثاني", "w_p_2");
  await ctx.reply(`👑 الإدارة\nالمستخدمين: ${users.size} | المتوقعين: ${predictions.size}`, { reply_markup: kb });
});

for (const r of ["p_1", "p_x", "p_2"]) {
  bot.callbackQuery("w_" + r, async (ctx) => {
    if (ctx.from.id !== ADMIN_ID) return;
    await ctx.answerCallbackQuery();
    let c = 0;
    for (const [id, ch] of predictions.entries()) {
      if (ch === r) {
        getUser(id).balance += match.reward;
        c++;
        bot.api.sendMessage(id, `🎉 توقعك صحيح! كسبت ${match.reward} نقطة.`).catch(() => {});
      }
    }
    predictions.clear();
    await ctx.reply(`✅ تم توزيع النقاط على ${c} فائز.`);
  });
}

bot.on("message:text", async (ctx) => {
  if (!ctx.message.text.startsWith("/")) await ctx.reply("استخدم أزرار القائمة الرئيسية ❤️");
});

bot.catch((err) => console.error(err));
bot.start();
