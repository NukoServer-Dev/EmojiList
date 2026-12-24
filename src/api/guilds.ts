import express from "express";

const guildsRouter = express.Router();

guildsRouter.get('/guilds', async ({ session }, res) => {
    if (!session.access_token) {
        res.send("まだログインしていません。")
        return;
    }
    

})

export default guildsRouter