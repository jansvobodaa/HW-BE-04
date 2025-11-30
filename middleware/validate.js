const Joi = require("joi");

function validate(schema) {
  return (req, res, next) => {
    const result = schema.validate(req.body);
    if (result.error) {
      return res.status(400).json({
        error: "Invalid input",
        details: result.error.details.map(d => d.message)
      });
    }
    next();
  };
}

module.exports = validate;
