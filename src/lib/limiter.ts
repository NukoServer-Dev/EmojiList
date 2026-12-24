import { rateLimit } from "express-rate-limit";

export const limiter = rateLimit({
    windowMs: 60 * 1000, // 1分間
    limit: 10,           // 最大60リクエスト
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        error: 'Too Many Requests',
        message: 'リクエストが多すぎます。しばらく待ってください。'
    }
});