import {
    REST,
    Routes,
    SlashCommandBuilder
} from "discord.js";
import { config } from "dotenv";

config();

const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN as string);

const commands = [
    new SlashCommandBuilder()
        .setName("help")
        .setDescription("このBotの使い方を表示します。")
        .toJSON(),
    new SlashCommandBuilder()
        .setName("invite")
        .setDescription("このBotを招待します。")
        .toJSON()
];

await rest.put(
    Routes.applicationCommands(
        process.env.DISCORD_CLIENT_ID as string
    ),
    { body: commands }
);