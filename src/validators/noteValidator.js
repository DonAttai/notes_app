import Joi from "joi";

export const createNoteSchema = Joi.object({
  content: Joi.string().min(1).required(),
});

export const updateNoteSchema = Joi.object({
  content: Joi.string().min(1),
}).min(1);
