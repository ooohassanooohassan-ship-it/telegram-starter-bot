import json
import telebot
from telebot.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo

BOT_TOKEN = "8551927521:AAH_NXzwqCww96yg5rujGI7GoEHNPrWK3X0"
ADMIN_ID = 7215686418
WEBAPP_URL = "https://github.io"

bot = telebot.TeleBot(BOT_TOKEN)

@bot.message_handler(commands=['start'])
def send_welcome(message):
    markup = InlineKeyboardMarkup()
    web_app = WebAppInfo(WEBAPP_URL)
    markup.add(InlineKeyboardButton("⚽ افتح تطبيق MaksabPro Football", web_app=web_app))
    bot.send_message(
        message.chat.id,
        "أهلاً بك في **MaksabPro Football**! ⚽\nاجمع العملات وتوقع نتائج المباريات واسحب أرباحك عبر Binance.",
        reply_markup=markup,
        parse_mode="Markdown"
    )

@bot.message_handler(content_types=['web_app_data'])
def handle_webapp_data(message):
    data = json.loads(message.web_app_data.data)
    user = message.from_user
    username = f"@{user.username}" if user.username else user.first_name

    if data.get("action") == "vip_request":
        txid = data.get("txid")
        admin_msg = (
            f"👑 **طلب تفعيل VIP جديد!**\n\n"
            f"👤 المستخدم: {username} (`{user.id}`)\n"
            f"🧾 رقم العملية (TxID): `{txid}`\n\n"
            f"تأكد من وصول 5 USDT في بينانس ثم فعّل العضوية له."
        )
        bot.send_message(ADMIN_ID, admin_msg, parse_mode="Markdown")

    elif data.get("action") == "withdraw_request":
        address = data.get("address")
        amount = data.get("amount")
        admin_msg = (
            f"💸 **طلب سحب أرباح جديد!**\n\n"
            f"👤 المستخدم: {username} (`{user.id}`)\n"
            f"💰 المبلغ: {amount} عملة\n"
            f"🏦 محفظة Binance: `{address}`"
        )
        bot.send_message(ADMIN_ID, admin_msg, parse_mode="Markdown")

print("البوت يعمل الآن...")
bot.infinity_polling()
