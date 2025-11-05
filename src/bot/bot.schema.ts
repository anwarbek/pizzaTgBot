import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Model } from "mongoose";

@Schema({ timestamps: true, versionKey: false })

export class Bot extends Model {
  @Prop({ unique: true })
  chatId: number;

  @Prop({ required: false })
  username: string

  @Prop()
  firstname: string
}

export const BotSchema = SchemaFactory.createForClass(Bot)