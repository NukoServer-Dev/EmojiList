import express from "express";
import { REST, Routes, type APIEmoji, type APIGuild } from "discord.js";
import { ADMIN_PERMISSION, MANAGE_GUILD_PERMISSION } from "../lib/permission.js";
import { limiter } from "../lib/limiter.js";
import { rest } from "../lib/rest.js";

const guildsRouter = express.Router();

guildsRouter.get('/guilds', limiter, async ({ session }, res) => {
    if (!session.access_token) {
        res.redirect("/api/login")
        return;
    }

    const userRest = new REST({ version: '10', authPrefix: "Bearer" })
        .setToken(session.access_token);

    const guilds = (await userRest.get(Routes.userGuilds())) as APIGuild[]
    
    res.render('guilds', { userName: session.user?.username, guilds: guilds.map((guild) => {
        const perms = BigInt(guild.permissions as string);
        const isAdmin =
            guild.owner || (perms & ADMIN_PERMISSION) === ADMIN_PERMISSION;
        const canManageGuild =
        isAdmin || (perms & MANAGE_GUILD_PERMISSION) === MANAGE_GUILD_PERMISSION;

        return {
            id: guild.id,
            name: guild.name,
            owner: guild.owner,
            canManageGuild,
            icon: guild.icon
        };
    }) });
})

guildsRouter.get('/guilds/list', limiter, async ({ session, query }, res) => {
    if (!session.access_token) {
        res.redirect("/api/login")
        return;
    }

    const guildId = query.gid as string;
    if (!guildId) {
        res.redirect("/guilds")
        return;
    }

    const userRest = new REST({ version: '10', authPrefix: "Bearer" })
        .setToken(session.access_token);

    const guilds = (await userRest.get(Routes.userGuilds())) as APIGuild[];

    const guildIds = guilds.filter((guild) => {
        const perms = BigInt(guild.permissions as string);
        const isAdmin =
            guild.owner || (perms & ADMIN_PERMISSION) === ADMIN_PERMISSION;
        const canManageGuild =
        isAdmin || (perms & MANAGE_GUILD_PERMISSION) === MANAGE_GUILD_PERMISSION;

        if (!canManageGuild) return false;

        return true;
    }).map((guild) => guild.id);

    if (!guildIds.includes(guildId)) {
        res.send("権限がありません。")
        return;
    }

    const guild = guilds.find((guild) => guild.id == guildId)
    if (!guild) {
        res.send("どのサーバーですか？")
        return;
    }

    try {
        const fetchGuild = await rest.get(Routes.guild(guild.id));
        if (!fetchGuild) {
            res.redirect(`https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&guild_id=${guild.id}&response_type=code&redirect_uri=${process.env.BOT_INVITE_REDIRECT_URI}&scope=bot`)
            return;
        }
    } catch {
        res.redirect(`https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&guild_id=${guild.id}&response_type=code&redirect_uri=${process.env.BOT_INVITE_REDIRECT_URI}&scope=bot`)
        return;
    }

    const emojis = (await rest.get(Routes.guildEmojis(guildId))) as APIEmoji

    res.render('emojis', { guildName: guild.name, emojis: emojis })
})

export default guildsRouter