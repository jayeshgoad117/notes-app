const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mernapp')
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log(err));

// --- Notes ka Model seedha yahi ---
const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  text: { type: String, required: true },
  userId: { type: String, required: true }
}, { timestamps: true });
const Note = mongoose.model('Note', noteSchema);

app.use('/api/auth', require('./routes/auth'));

// --- Notes ke Routes seedha yahi ---
app.get('/api/notes/:userId', async (req, res) => {
  const notes = await Note.find({ userId: req.params.userId }).sort({ createdAt: -1 });
  res.json(notes);
});

app.post('/api/notes', async (req, res) => {
  const note = new Note(req.body);
  await note.save();
  res.json({ message: 'Note save ho gaya', note });
});
app.put('/api/notes/:id', async (req, res) => {
  const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(note);
});
app.delete('/api/notes/:id', async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.json({ message: 'Note delete ho gaya' });
});

app.get('/', (req, res) => {
  res.send('Server is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});