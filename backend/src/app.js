
import express from "express";
import authRoute from "./modules/auth/auth-routes.js";
import householdsRoute from "./modules/households/households-routes.js"
import errorHandler from "./common/middleware/error.middleware.js";
import cors from "cors";
import cookieParser from "cookie-parser"
const app = express();


app.use(cors({
    origin: "https://shelflifes.vercel.app/",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoute);
app.use("/api/households", householdsRoute)

app.use(errorHandler);

export default app;
