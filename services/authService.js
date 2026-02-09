const User = require("../models/userModel");
const crypto = require("crypto");
const ApiError = require("../utils/apiError");
const bcrypt = require("bcrypt");
const { StatusCodes } = require("http-status-codes");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const createToken = (payload) => {
  return jwt.sign(
    { id: payload._id, role: payload.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
};
const asyncHandler = require("express-async-handler");
const sendEmail = require("../utils/sendEmail");
exports.signup = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;
  const exitingUser = await User.findOne({ email: email });
  if (exitingUser) {
    return next(new ApiError("Email already exists", StatusCodes.BAD_REQUEST));
  }
  const user = await User.create({ name, email, password });
  const token = createToken(user);
  res.status(StatusCodes.CREATED).json({
    message: "User created successfully",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      slug: user.slug,
    },
  });
});
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user.isActive) {
    return next(
      new ApiError("This account is deactivated", StatusCodes.FORBIDDEN),
    );
  }
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(
      new ApiError("Incorrect email or password", StatusCodes.BAD_REQUEST),
    );
  }
  const token = createToken(user);
  res.status(StatusCodes.OK).json({
    success: true,
    message: "Login successful",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        slug: user.slug,
      },
    },
  });
});
exports.protect = asyncHandler(async (req, res, next) => {
  let token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : null;
  if (!token) {
    return next(
      new ApiError(
        "You are not logged in. Please login to access this route.",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
      return next(
        new ApiError("The user that belong to this token does no longer exit"),
      );
    }
    if (!currentUser.isActive) {
      return next(
        new ApiError("Your account is deactivated", StatusCodes.UNAUTHORIZED),
      );
    }

    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return next(
        new ApiError(
          "Password changed.. please login again",
          StatusCodes.UNAUTHORIZED,
        ),
      );
    }
    req.user = currentUser;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(
        new ApiError(
          "Your token has expired. Please login again.",
          StatusCodes.UNAUTHORIZED,
        ),
      );
    } else {
      return next(
        new ApiError(
          "Invalid token. Please login again.",
          StatusCodes.UNAUTHORIZED,
        ),
      );
    }
  }
});
exports.allowedto = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          "You are not allowed to access this route",
          StatusCodes.FORBIDDEN,
        ),
      );
    }
    next();
  });
};
// exports.forgotPassword = asyncHandler(async (req, res, next) => {
//   const { email } = req.body;
//   if (!email) {
//     return next(new ApiError(`email is required `, StatusCodes.BAD_REQUEST));
//   }
//   const user = await User.findOne({ email });
//   if (!user) {
//     return next(
//       new ApiError(
//         `There is no user with thas email ${email} `,
//         StatusCodes.NOT_FOUND,
//       ),
//     );
//   }
//   const resetCode = crypto.randomInt(100000, 999999).toString();
//   const hashedResetCode = crypto
//     .createHash("sha256")
//     .update(resetCode)
//     .digest("hex");
//   user.passwordResetCode = hashedResetCode;
//   user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
//   user.passwordResetVerified = false;
//   await user.save();
//   await sendEmail({
//     to: user.email,
//     subject: "Password Reset Code",
//     text: `Your reset code is ${resetCode}`,
//   });
//   res.status(StatusCodes.OK).json({
//     message: "Reset code sent to your email successfully",
//   });
// });
// exports.forgotPassword = asyncHandler(async (req, res, next) => {
//   const { email } = req.body || {};
//   if (!email) {
//     return next(new ApiError(`email is required `, StatusCodes.BAD_REQUEST));
//   }
//   const user = await User.findOne({ email });
//   if (!user) {
//     return next(
//       new ApiError(
//         `There is no user with thas email ${email} `,
//         StatusCodes.NOT_FOUND,
//       ),
//     );
//   }
//   const resetCode = crypto.randomInt(100000, 999999).toString();
//   const hashedCode = crypto
//     .createHash("sha256")
//     .update(resetCode)
//     .digest("hex");
//   user.passwordResetCode = hashedCode;
//   user.passwordResetExpires = Date.now() + 1000 * 60 * 10;
//   user.passwordResetVerified = false;
//   await user.save();
//   await sendEmail({
//     to: user.email,
//     subject: "Password Reset Code",
//     text: `Your reset code is ${resetCode}`,
//   });
//   res.status(StatusCodes.OK).json({
//     message: "Reset code sent to your email successfully",
//   });
// });
// exports.verifyResetCode = asyncHandler(async (req, res, next) => {
//   const { email, code } = req.body;
//   if (!email || !code) {
//     return next(
//       new ApiError(`Email and code are required `, StatusCodes.BAD_REQUEST),
//     );
//   }
//   const user = await User.findOne({ email });
//   if (!user) {
//     return next(
//       new ApiError(
//         `There is no user with thas email ${email} `,
//         StatusCodes.NOT_FOUND,
//       ),
//     );
//   }
//   const hashedCode = crypto.createHash("sha256").update(code).digest("hex");
//   if (hashedCode !== user.passwordResetCode) {
//     return next(new ApiError("Invalid reset code", StatusCodes.BAD_REQUEST));
//   }
//   if (Date.now() > user.passwordResetExpires) {
//     return next(new ApiError("Reset code expired", StatusCodes.BAD_REQUEST));
//   }
//   user.passwordResetVerified = true;
//   await user.save();

//   res.status(StatusCodes.OK).json({
//     message: "Code verified successfully. You can now reset your password",
//   });
// });
// exports.verifyResetCode = asyncHandler(async (req, res, next) => {
//   const { email, code } = req.body || {};
//   if (!email || !code) {
//     return next(
//       new ApiError(`Email and code are required `, StatusCodes.BAD_REQUEST),
//     );
//   }
//   const hashedCode = crypto.createHash("sha256").update(code).digest("hex");

//   const user = await User.findOne({
//     email,
//     passwordResetCode: hashedCode,
//     passwordResetExpires: { $gt: Date.now() },
//   });
//   if (!user) {
//     return next(
//       new ApiError(
//         `Invalid reset code or reset code expired `,
//         StatusCodes.NOT_FOUND,
//       ),
//     );
//   }
//   user.passwordResetVerified = true;
//   await user.save();
//   res.status(StatusCodes.OK).json({
//     message: "Code verified successfully. You can now reset your password",
//   });
// });
// exports.resetNewPassword = asyncHandler(async (req, res, next) => {
//   const { email, newPassword } = req.body || {};
//   if (!newPassword || !email) {
//     return next(
//       new ApiError(
//         `NewPassword and email are required `,
//         StatusCodes.BAD_REQUEST,
//       ),
//     );
//   }

//   const user = await User.findOne({ email });
//   if (!user) {
//     return next(
//       new ApiError(
//         `There is no user with thas email ${email} `,
//         StatusCodes.NOT_FOUND,
//       ),
//     );
//   }
//   if (!user.passwordResetVerified) {
//     return next(new ApiError("Reset code not verified", StatusCodes.FORBIDDEN));
//   }
//   user.password = newPassword;
//   user.passwordChangedAt = Date.now();
//   user.passwordResetCode = undefined;
//   user.passwordResetExpires = undefined;
//   user.passwordResetVerified = undefined;
//   await user.save();
//   const token = createToken(user);
//   res.status(StatusCodes.OK).json({
//     message: "The password has been successfully changed.",
//     user,
//     token,
//   });
// });
// exports.forgotPassword = asyncHandler(async (req, res, next) => {
//   const { email } = req.body || {};
//   if (!email) {
//     return next(new ApiError("Email is required", StatusCodes.BAD_REQUEST));
//   }
//   const user = await User.findOne({ email });
//   let resetSessionToken;
//   if (user) {
//     const otp = crypto.randomInt(100000, 900000).toString();
//     resetSessionToken = crypto.randomBytes(32).toString("hex");
//     const hashedResetSessionToken = crypto
//       .createHash("sha256")
//       .update(resetSessionToken)
//       .digest("hex");
//     const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");
//     user.resetSessionToken = hashedResetSessionToken;
//     user.passwordResetCode = hashedOtp;
//     user.passwordResetExpires = Date.now() + 10 * 1000 * 60;
//     user.passwordResetVerified = false;
//       await user.save();
//     try {
//       await sendEmail({
//         to: user.email,
//         subject: `${user.name.split(" ")[0]}, here's your PIN ${otp}`,
//         text: `Hi ${user.name},

// Enter this code to complete the reset : ${otp}

// If you didn't request this pin, we recommend you change your account password.

// Go to Settings & Privacy > Sign in & security > Change password

// To further secure your account, you should also:

// Enable two-step verification

// Settings & Privacy > Sign in & security > Two-step verification

// Check where you are signed in

// Settings & Privacy > Sign in & security > Where you're signed in

// Thanks for helping us keep your account secure.

// The E-Shop Team`,
//       });
//     } catch (error) {
//       user.passwordResetCode = undefined;
//       user.passwordResetExpires = undefined;
//       user.passwordResetVerified = undefined;
//       user.resetSessionToken = undefined;

//       await user.save();
//       return next(
//         new ApiError(
//           " There is an error in sending email ",
//           StatusCodes.INTERNAL_SERVER_ERROR,
//         ),
//       );
//     }
//   }
//   res.status(StatusCodes.OK).json({
//     status: "Success",
//     msg: "We'll send a verification code to this email if it matches an existing e-shop account.",
//     resetSessionToken: resetSessionToken || null,
//   });
// });
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body || {};
  if (!email) {
    return next(new ApiError("Email is required", StatusCodes.BAD_REQUEST));
  }
  const user = await User.findOne({ email });
  let token;
  if (user) {
    const otp = crypto.randomInt(100000, 900000).toString();
    token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");
    user.passwordResetCode = hashedOtp;
    user.passwordResetExpires = Date.now() + 10 * 1000 * 60;
    user.passwordResetVerified = false;
    await user.save();
    try {
      await sendEmail({
        to: user.email,
        subject: `${user.name.split(" ")[0]}, here's your PIN ${otp}`,
        text: `Hi ${user.name},

Enter this code to complete the reset : ${otp}

If you didn't request this pin, we recommend you change your account password.

Go to Settings & Privacy > Sign in & security > Change password

To further secure your account, you should also:

Enable two-step verification

Settings & Privacy > Sign in & security > Two-step verification

Check where you are signed in

Settings & Privacy > Sign in & security > Where you're signed in

Thanks for helping us keep your account secure.

The E-Shop Team`,
      });
    } catch (error) {
      user.passwordResetCode = undefined;
      user.passwordResetExpires = undefined;
      user.passwordResetVerified = undefined;

      await user.save();
      return next(
        new ApiError(
          " There is an error in sending email ",
          StatusCodes.INTERNAL_SERVER_ERROR,
        ),
      );
    }
  }
  res.status(StatusCodes.OK).json({
    status: "Success",
    msg: "We'll send a verification code to this email if it matches an existing e-shop account.",
    token: token || null,
  });
});
exports.forgotPasswordLimiter = rateLimit({
  windowMs: 5 * 1000 * 60,
  max: 3,
  message: {
    status: "Fail",
    msg: "Too many password reset attempts. Please try again later.",
  },
});
exports.verifyResetCode = asyncHandler(async (req, res, next) => {
  const { otp } = req.body || {};
  if (!otp) {
    return next(new ApiError("OTP are required", StatusCodes.BAD_REQUEST));
  }
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : undefined;
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");
  const user = await User.findOne({
    _id: decoded.id,
    passwordResetCode: hashedOtp,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) {
    return next(
      new ApiError(
        "The verification code you entered isn't valid. Please check the code and try again.",
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  user.passwordResetVerified = true;
  await user.save();
  res.status(StatusCodes.OK).json({
    message: "Verification successful",
  });
});
exports.resetNewPassword = asyncHandler(async (req, res, next) => {
  const { newPassword, retypeNewPassword } = req.body || {};

  if (!newPassword || !retypeNewPassword) {
    return next(
      new ApiError(
        "New password, and password confirmation are required.",
        StatusCodes.BAD_REQUEST,
      ),
    );
  }

  if (newPassword !== retypeNewPassword) {
    return next(
      new ApiError(
        "Password confirmation does not match the new password.",
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  let token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : undefined;
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findOne({
    _id: decoded.id,
    passwordResetVerified: true,
  });

  if (!user) {
    return next(
      new ApiError(
        "Password reset request is invalid or has not been verified.",
        StatusCodes.BAD_REQUEST,
      ),
    );
  }

  user.password = newPassword;
  user.passwordResetCode = undefined;
  user.passwordChangedAt = Date.now();
  user.passwordResetExpires = undefined;
  user.passwordResetVerified = undefined;
  await user.save();
  token = createToken(user);
  res.status(StatusCodes.OK).json({
    status: "Success",
    message: "Your password has been updated successfully.",
    token,
  });
});
