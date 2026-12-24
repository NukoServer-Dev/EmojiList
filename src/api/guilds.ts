import express from "express";
import { REST, Routes, type APIGuild } from "discord.js";
import { ADMIN_PERMISSION, MANAGE_GUILD_PERMISSION } from "../lib/permission.js";

const guildsRouter = express.Router();

guildsRouter.get('/guilds', async ({ session }, res) => {
    if (!session.access_token) {
        res.send("まだログインしていません。")
        return;
    }

    const userRest = new REST({ version: '10', authPrefix: "Bearer" })
        .setToken(session.access_token);

    const guilds = (await userRest.get(Routes.userGuilds())) as APIGuild[]
    console.log(guilds[0])
    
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

export default guildsRouter