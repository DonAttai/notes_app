import Note from "../models/noteModel.js";
import {
  createNoteSchema,
  updateNoteSchema,
} from "../validators/noteValidator.js";

export async function createNote(req, res, next) {
  try {
    const { error, value } = createNoteSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });

    const note = await Note.create({ ...value, userId: req.userId });
    return res.status(201).json(note.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function getNotes(req, res, next) {
  try {
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
    const filter = { userId: req.userId };
    const notes = await Note.find(filter).sort({ createdAt: -1 });
    return res.json(notes.map((n) => n.toJSON()));
  } catch (err) {
    next(err);
  }
}

export async function getNoteById(req, res, next) {
  try {
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;
    const note = await Note.findById(id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.userId !== req.userId)
      return res.status(403).json({ error: "Forbidden" });
    return res.json(note.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;
    const { error, value } = updateNoteSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const note = await Note.findById(id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.userId !== req.userId)
      return res.status(403).json({ error: "Forbidden" });

    Object.assign(note, value);
    await note.save();
    return res.json(note.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;
    const note = await Note.findById(id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.userId !== req.userId)
      return res.status(403).json({ error: "Forbidden" });

    await note.deleteOne();
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}
