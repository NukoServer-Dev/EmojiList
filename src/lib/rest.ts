import { REST } from "discord.js";
import { config } from "dotenv";

config();

export const rest = new REST({ version: '10' })
    .setToken(process.env.DISCORD_TOKEN as string);