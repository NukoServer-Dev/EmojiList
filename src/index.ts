import { config } from "dotenv";
import express from "express";
import session from "express-session";

import type { RESTGetAPIUserResult } from "discord.js";

import callbackRouter from "./api/callback.js";
import guildsRouter from "./api/guilds.js";
import loginRouter from "./api/login.js";
import interactionRouter from "./api/interaction.js";

declare module "express-session" {
    interface SessionData {
        access_token: string;
        user: RESTGetAPIUserResult;
    }
}

config();

const app = express();
const port = 5000;

app.set("trust proxy", 1);

app.use(interactionRouter);

app.set('view engine', 'ejs');
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60, 
      secure: process.env.NODE_ENV === 'production',
    },
  })
);

app.get("/", (req, res) => {
  res.render('index', { clientId: process.env.DISCORD_CLIENT_ID })
});

app.use(loginRouter);
app.use(callbackRouter);
app.use(guildsRouter);

app.use((req, res) => {
  res.status(404).render('notfound', { clientId: process.env.DISCORD_CLIENT_ID })
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});