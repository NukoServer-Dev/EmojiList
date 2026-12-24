import express from "express";
import { REST, Routes, type APIGuild } from "discord.js";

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
    
    res.render('guilds', { userName: session.user?.username, guilds: guilds });
})

export default guildsRouter