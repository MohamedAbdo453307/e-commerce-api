const express = require("express");
const {
  signupValidator,
  loginValidator,
} = require("../utils/validators/authVlidator");
const {
  signup,
  login,
  forgotPassword,
  verifyResetCode,
  resetNewPassword,
  forgotPasswordLimiter,
} = require("../services/authService");
const router = express.Router();
router.route("/sign/").post(signupValidator, signup);
router.route("/login/").post(loginValidator, login);
router.post("/forgotPassword/", forgotPasswordLimiter,forgotPassword);
 router.post("/forgotPassword/verifyResetCode", verifyResetCode);
 router.post("/forgotPassword/resetNewPassword", resetNewPassword);

module.exports = router;
