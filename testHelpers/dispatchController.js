const errorHandler = require("../src/middlewares/errorHandler");

async function dispatchController(handler, req, res) {
  try {
    await handler(req, res);
  } catch (error) {
    errorHandler(error, req, res, () => {});
  }
}

module.exports = dispatchController;
