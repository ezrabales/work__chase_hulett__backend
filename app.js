const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { errors } = require("celebrate");

const { requestLogger, errorLogger } = require("./middlewares/logger");
const { errorHandler } = require("./middlewares/errorHandler");
const NotFoundError = require("./errors/NotFoundError");

const allowedOrigins = [
  "https://chase-hulett.crabdance.com",
  "http://localhost:3000",
];
const app = express();
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
const { PORT = 3001 } = process.env;

const mongoUrl =
  process.env.NODE_ENV === "production"
    ? process.env.DATABASE_URL
    : "mongodb://127.0.0.1:27017/wtwr_db";
mongoose.connect(mongoUrl);

app.use(requestLogger);
app.use(express.json());

app.use("/", require("./routes/index"));

app.use(() => {
  throw new NotFoundError("Requested resource not found");
});
app.use(errorLogger);
app.use(errors());
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
