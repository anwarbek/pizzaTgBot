import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Bot } from './bot.schema';
import { Model } from 'mongoose';
import TelegramBot from 'node-telegram-bot-api';

@Injectable()
export class BotService {
  private bot = new TelegramBot(process.env.BOT_TOKEN as string, { polling: true })

  private teacherId: number = Number(process.env.TEACHER_ID as string)
  private commands: string[] = ["command", "info"]

  constructor(@InjectModel(Bot.name) private botModel: Model<Bot>) {

    //commands
    this.bot.setMyCommands([
      {
        command: "commands", description: "Servislardan foydalanish"
      },
      {
        command: "info", description: "Bot haqida ma'lumot"
      }
    ])



    this.bot.onText(/\/start/, async (msg) => {
      const chatId: number = msg.chat.id as number
      const username: string = msg.from?.username as string || "unknown"
      const firstname: string = msg.from?.first_name as string || "unknown"


      const foundedStudent = await this.botModel.findOne({ chatId })
      if (!foundedStudent && this.teacherId !== chatId) {
        await this.botModel.create({ chatId, username, firstname })
        this.bot.sendMessage(this.teacherId, `Yangi murojatchi: ${firstname}`)
        this.bot.sendMessage(chatId, `Murojatingizni qoldiring!`)
      } else {
        this.bot.sendMessage(chatId, `Murojatingizni qoldiring!`)
      }
    })

    this.bot.on("message", (msg) => {
      const chatId: number = msg.chat.id
      const message: string = msg.text || ""

      //commands
      if (msg.text === "/info") {
        this.bot.sendMessage(chatId, "Bu bot pizza buyurtma berish uchun")
      }


      if (msg.text === "/commands") {
        this.bot.sendMessage(chatId, "Qo'shimcha malumotlar", {
          reply_markup: {
            keyboard: [
              [
                { text: "photo" },
                { text: "payment" },
              ],
              [
                { text: "contact", request_contact: true },
                { text: "location", request_location: true },
              ]
            ],
            resize_keyboard: true
          }
        })
      }


      const commands: string[] = ["/start", "/info", "/commands"]


      //payment
      if (msg.text === "payment") {
        this.bot.sendInvoice(chatId,
          "buyurtma uchun to'lov",
          "to'lovni amalga oshirish",
          "unique_words",
          "371317599:TEST:1762349164162",
          "UZS",
          [
            {
              label: "pizza narxi",
              amount: 50000000
            }
          ],
          {
            need_email: true,
            need_phone_number: true,
            need_shipping_address: true,
            photo_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyFP7BPsar5nVHeSGH877DelOrpCczE_C-6g&s",
            photo_height: 400,
            photo_width: 600
          }
        )
      }


      //photo
      if (msg.text === "photo") {
        this.bot.sendPhoto(chatId, "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU8tb5CKopGr8g1NuIW57pLTTnis1hDcnc3Q&s",
          {
            has_spoiler: true,
            parse_mode: "HTML",
            caption: "<b>Pizza</b>",
            reply_markup: {
              inline_keyboard: [
                [
                  { text: "sotib olish", callback_data: "tree" }
                ]
              ]
            }
          }
        )
      }




      //Ustozga Murojat
      if (chatId !== this.teacherId && (!commands.includes(message)))


        //contact
        if (msg.contact) {
          this.bot.sendContact(this.teacherId, msg.contact.phone_number, msg.contact.first_name)
        }

      //location
      if (msg.location) {
        this.bot.sendLocation(this.teacherId, msg.location.latitude, msg.location.longitude)
      }

      if (chatId !== this.teacherId && message !== "/start") {
        this.bot.sendMessage(this.teacherId,
          `chatId: ${chatId}:, ismi: ${msg.from?.first_name}dan: \n\n ${message}`)
        this.bot.sendMessage(chatId, "Murojat yetkazildi")
      }



      //Studentga murojat
      if (chatId === this.teacherId && message !== "/start" && msg.reply_to_message) {
        const reply_message: string = msg.reply_to_message.text || ""
        const studentId = reply_message.split(":")[1].trim()

        this.bot.sendMessage(studentId, `Ustozdan xabar: ${message}`)
      }
    })
  }
}
