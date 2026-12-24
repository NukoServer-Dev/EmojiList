import express from "express";
import { config } from "dotenv";

config();

const loginRouter = express.Router();

loginRouter.get('/api/login', async ({ query, session }, res) => {
    res.redirect(`https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&response_type=code&redirect_uri=${process.env.REDIRECT_URI}&scope=identify+guilds`)
})

export default loginRouter