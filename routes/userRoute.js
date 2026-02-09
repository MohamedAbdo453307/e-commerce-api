const express = require("express");
const {
  createUser,
  getAllUsers,
  getSpecificUser,
  updateSpecificUser,
  deleteSpecificUser,
  changePassword,
  getLoggedUserData,
  updatedLoggedUserPassword,
  deactivateLoggedUser,
} = require("../services/userService");
const {
  createUserValidator,
  changePasswordValidator,
} = require("../utils/validators/userVlidator");
const { protect } = require("../services/authService");
const router = express.Router();
router.put(
  "/changePassword/",
  protect,
  changePasswordValidator,
  changePassword,
);
router.route("/").get(getAllUsers).post(createUserValidator, createUser);
router.route("/getMe").get(protect, getLoggedUserData, getSpecificUser);
router.route("/deactiveMyAccount").delete(protect, deactivateLoggedUser);
router
  .route("/updateMyPassword/")
  .post(protect, changePasswordValidator, updatedLoggedUserPassword);

router
  .route("/:id")
  .get(getSpecificUser)
  .put(updateSpecificUser)
  .delete(deleteSpecificUser);
module.exports = router;
