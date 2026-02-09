const express = require("express");
const app = express();
const dbConnection = require("./config/db");
const port = process.env.PORT || 8000;
const dotenv = require("dotenv");
dotenv.config({ path: "./config.env" });
const morgan = require("morgan");
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`mode:${process.env.NODE_ENV}`);
}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("query parser", "extended");
dbConnection();
const categoryRoute = require("./routes/categoryRoute");
const { Global_Error, NOT_FOUND } = require("./middlewares/errorMiddleware");
const subCategoryRoute = require("./routes/subCategoryRoute");
const brandRoute = require("./routes/brandRoute");
const productRoute = require("./routes/productRoute");
const userRoute = require("./routes/userRoute");
const authRoute = require("./routes/authRoute");
app.use("/api/v1/category", categoryRoute);
app.use("/api/v1/subCategory", subCategoryRoute);
app.use("/api/v1/brand", brandRoute);
app.use("/api/v1/product", productRoute);
app.use("/api/v1/users", userRoute);
app.use("/api/v1/auth", authRoute);
app.use(NOT_FOUND);
app.use(Global_Error);
const server = app.listen(port, () => {
  console.log(`App is running on port ${port}`);
});
process.on("unhandledRejection", (err) => {
  console.error(`UnhandledRejection Error :${err.name} | ${err.message}`);
  server.close(() => {
    console.error("Shutting down....");
    process.exit(1);
  });
});
