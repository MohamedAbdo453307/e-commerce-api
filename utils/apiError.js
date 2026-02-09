class ApiError extends Error {
  constructor(message = "Something went wrong", statuscode = 500) {
    super(message);
    this.statusCode = statuscode;
    this.status = `${statuscode}`.startsWith(4) ? "fail" : "error";
    this.isOperational = true;
  }
}
module.exports = ApiError;
