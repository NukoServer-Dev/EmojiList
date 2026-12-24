import express from "express";
import { config } from "dotenv";

config();

const loginRouter = express.Router();

loginRouter.get('/api/login', async ({ session }, res) => {
    res.redirect(`https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&response_type=code&redirect_uri=${process.env.REDIRECT_URI}&scope=identify+guilds`)
})

loginRouter.post('/api/logout', (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

export default loginRouter