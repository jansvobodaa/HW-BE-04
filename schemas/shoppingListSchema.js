
const Joi = require('joi');

const createShoppingListSchema = Joi.object({
    name: Joi.string()
        .min(1)
        .max(100)
        .required()
        .messages({
            'string.base': 'Name musí být text',
            'string.empty': 'Name nesmí být prázdný',
            'any.required': 'Name je povinný'
    })
});

module.exports = { createShoppingListSchema };
