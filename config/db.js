const mongoose=require("mongoose");
const dbConnection=()=>{
mongoose
  .connect(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.0n8qxjx.mongodb.net/udemy-ecommerce-db`)
  .then(() => {
    console.log("Connected To MongoDB");
  })
  // .catch((error) => {
  //   console.log("DB Connection Error:", error.message);
  // });
}
module.exports=dbConnection;