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
        command: this.commands[0], description: "Servislardan foydalanish"
      },
      {
        command: this.commands[1], description: "Bot haqida ma'lumot"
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
      const chatId: number = msg.chat.id as number
      const message: string = msg.text || ""

      //commands

      const commands: string[] = ["/start", "/info", "/commands"]

      if (msg.text === "/info") {
        this.bot.sendMessage(chatId, "Bu bot pizza buyurtma berish uchun")
      }


      if (msg.text === "/connadns") {
        this.bot.sendMessage(chatId, "Qo'shimcha malumotlar", {
          reply_markup: {
            keyboard: [
              [
                { text: "photo" }
              ],
              [
                { text: "contact", request_contact: true },
                { text: "location", request_location: true }
              ]
            ]
          }
        })
      }

      //Ustozga Murojat
      if (chatId !== this.teacherId && (!commands.includes(message)))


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
