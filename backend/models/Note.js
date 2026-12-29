const express = require('express');
const router = express.Router();
const Note = require('../models/Note');

// Saare notes lana
router.get('/:userId', async (req, res) => {
  const notes = await Note.find({ userId: req.params.userId }).sort({ createdAt: -1 });
  res.json(notes);
});

// Naya note banana
router.post('/', async (req, res) => {
  const note = new Note(req.body);
  await note.save();
  res.json({ message: 'Note save ho gaya', note });
});

// Note delete karna
router.delete('/:id', async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.json({ message: 'Note delete ho gaya' });
});

module.exports = router;