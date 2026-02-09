const dbConnection = require("./config/db");
const fs = require("fs");
const dotenv = require("dotenv");
dotenv.config({ path: "./config.env" });
const Product = require("./models/productModel");
const path = require("path");
require("colors");
dbConnection();
const products = JSON.parse(fs.readFileSync("./dummyData.json", "utf-8"));
const insertData = async () => {
  try {
    await Product.insertMany(products);
    console.log("Data Inserted".green.inverse);
    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};
const destroyData = async () => {
  try {
    await Product.deleteMany();
    console.log("Data Destroyed".red.bgBlue);
    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};
if (process.argv[2] == "-i") {
  insertData();
} else if (process.argv[2] == "-d") {
  destroyData();
}
