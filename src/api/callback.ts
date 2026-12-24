import type { RESTGetAPIUserResult, RESTPostOAuth2AccessTokenResult } from "discord.js";
import express from "express";

const callbackRouter = express.Router();

callbackRouter.get('/api/callback', async ({ query, session }, res) => {
	const { code } = query;
	if (typeof code === 'string') {
		try {
			const tokenResponseData = await fetch('https://discord.com/api/oauth2/token', {
				method: 'POST',
				body: new URLSearchParams({
					client_id: process.env.DISCORD_CLIENT_ID as string,
					client_secret: process.env.DISCORD_CLIENT_SECRETS as string,
					code,
					grant_type: 'authorization_code',
					redirect_uri: process.env.REDIRECT_URI as string,
					scope: 'identify',
				}).toString(),
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded',
				},
			});
			const oauthData = (await tokenResponseData.json()) as RESTPostOAuth2AccessTokenResult;

            if (oauthData.access_token) {
                session.access_token = oauthData.access_token

                const userRespData = await fetch('https://discord.com/api/users/@me', {
                    headers: {
                        authorization: `${oauthData.token_type} ${oauthData.access_token}`,
                    },
                });
                const userData = (await userRespData.json()) as RESTGetAPIUserResult;

                session.user = userData;

                res.redirect("/guilds")
            } else {
                res.send("内部エラーが発生しました。");
            }
		} catch (error) {
			// NOTE: An unauthorized token will not throw an error
			// tokenResponseData.statusCode will be 401
			console.error(error);
            res.send("内部エラーが発生しました。");
		}
	}
})

export default callbackRouter