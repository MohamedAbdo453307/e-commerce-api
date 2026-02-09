const nodemailer = require("nodemailer");
require("dotenv").config();
// const sendEmail = async (option) => {
//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//       user: process.env.EMAIL,
//       pass: process.env.EMAIL_PASS,
//     },
//   });
//   const mailOptions = {
//     from: "😊 Mohamed Abdo Ahmed 😊",
//     to: option.to,
//     subject: option.subject,
//     text: option.text,
//   };
//   await transporter.sendMail(mailOptions);
// };
const sendEmail = async (option) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASS,
    },
  });
  const mailOptions = {
    from: "😊 Mohamed Abdo Ahmed 😊",
    to: option.to,
    subject: option.subject,
    text: option.text,
  };
  await transporter.sendMail(mailOptions);
};
module.exports = sendEmail;
