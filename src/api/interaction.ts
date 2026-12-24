import express from "express";
import { config } from "dotenv";
import { verifyKey } from "discord-interactions";
import { ActionRowBuilder, EmbedBuilder } from "@discordjs/builders";
import { ButtonStyle, Colors, ComponentType } from "discord.js";

config();

const interactionRouter = express.Router();

interactionRouter.post(
    "/api/interactions",
    express.raw({ type: "application/json" }),
    async (req, res) => {
        const signature = req.get("X-Signature-Ed25519");
        const timestamp = req.get("X-Signature-Timestamp");

        if (!signature || !timestamp) {
            return res.sendStatus(401);
        }

        const body = req.body;

        const valid = await verifyKey(
            body,
            signature,
            timestamp,
            process.env.DISCORD_PUBLIC_KEY as string
        );

        if (!valid) {
            console.log("検証失敗")
            return res.sendStatus(401);
        }

        const interaction = JSON.parse(body);

        if (interaction.type === 1) {
            return res.json({ type: 1 });
        }

        if (interaction.type === 2) {
            const commandName = interaction.data.name;

            if (commandName === "help") {
                return res.json({
                    type: 4,
                    data: {
                        embeds: [
                            new EmbedBuilder({
                                title: "EmojiListの使い方",
                                description: "このBotは、ダッシュボードから使用します。",
                                color: Colors.Green,
                                footer: {
                                    text: "ぬこぬこサーバー"
                                },
                                fields: [
                                    {
                                        name: "絵文字を一覧・ダンプする",
                                        value: "「ダッシュボード」にログインし、\nサーバーを選択すると\n絵文字一覧を表示できます。",
                                        inline: false
                                    },
                                    {
                                        name: "その他コマンド",
                                        value: "`/help`\n> このメッセージを表示します。\n`/invite`\n> このBotを招待します。",
                                        inline: false
                                    }
                                ]
                            }).toJSON()
                        ],
                        components: [
                            new ActionRowBuilder({
                                components: [
                                    {
                                        label: "ダッシュボード",
                                        url: "https://emoji.nuko-server.xyz/api/login",
                                        style: ButtonStyle.Link,
                                        type: ComponentType.Button
                                    },
                                    {
                                        label: "Webサイト",
                                        url: "https://emoji.nuko-server.xyz",
                                        style: ButtonStyle.Link,
                                        type: ComponentType.Button
                                    }
                                ]
                            }).toJSON()
                        ]
                    }
                });
            } else if (commandName == "invite") {
                return res.json({
                    type: 4,
                    data: {
                        embeds: [
                            new EmbedBuilder({
                                title: "このBotを招待する",
                                description: "以下のボタンから招待できます。",
                                color: Colors.Green,
                                footer: {
                                    text: "ぬこぬこサーバー"
                                }
                            }).toJSON()
                        ],
                        components: [
                            new ActionRowBuilder({
                                components: [
                                    {
                                        label: "ここから招待する",
                                        url: `https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}`,
                                        style: ButtonStyle.Link,
                                        type: ComponentType.Button
                                    }
                                ]
                            }).toJSON()
                        ]
                    }
                });
            }
        }

        return res.sendStatus(400);
    }
);

export default interactionRouter