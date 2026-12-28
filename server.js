require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname, { maxAge: '1h' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to Entertainment MongoDB!'))
  .catch((err) => console.error('MongoDB connection error:', err));

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  unlockedVideos: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const videoSchema = new mongoose.Schema({
  title: String,
  category: String,
  videoUrl: { type: String, default: '' },
  storyText: { type: String, default: '' },
  vipPrice: { type: Number, default: 1000 },
  sponsorText: String,
  sponsorLink: String,
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  comments: [
    {
      username: String,
      text: String,
      time: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

const Video = mongoose.model('Video', videoSchema);

// Fast Health Check & Anti-Sleep Endpoint for Render
app.get('/api/ping', (req, res) => {
  res.status(200).json({ status: 'awake', time: Date.now() });
});

// Register new user
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const cleanUsername = username.trim().replace(/^@/, '');
    const cleanEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ $or: [{ email: cleanEmail }, { username: cleanUsername }] });
    if (existing) {
      return res.status(400).json({ error: 'Username or email is already taken.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      passwordHash
    });

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      unlockedVideos: user.unlockedVideos
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Log in existing user
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      unlockedVideos: user.unlockedVideos
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Save paid VIP unlock permanently
app.post('/api/users/:userId/unlock', async (req, res) => {
  try {
    const { videoId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { $addToSet: { unlockedVideos: videoId } },
      { returnDocument: 'after' }
    );
    res.json({ unlockedVideos: user.unlockedVideos });
  } catch (err) {
    res.status(500).json({ error: 'Could not save VIP unlock.' });
  }
});

// Get all posts
app.get('/api/videos', async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 }).lean();
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load feed.' });
  }
});

// Upload video, music, photo, or text post (Admin only)
app.post('/api/videos', async (req, res) => {
  const sentPassword = req.headers['x-admin-password'];
  if (sentPassword !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Wrong Admin Password!' });
  }

  const { title, category, videoUrl, storyText, vipPrice, sponsorText, sponsorLink } = req.body;
  if (!title || (!videoUrl && !storyText)) {
    return res.status(400).json({ error: 'Title and either a media file or text story are required.' });
  }

  await Video.create({
    title: title.trim(),
    category: category || 'Trending',
    videoUrl: videoUrl ? videoUrl.trim() : '',
    storyText: storyText ? storyText.trim() : '',
    vipPrice: Number(vipPrice) || 1000,
    sponsorText: sponsorText ? sponsorText.trim() : '',
    sponsorLink: sponsorLink ? sponsorLink.trim() : ''
  });

  res.json({ success: true });
});

// Count view/read
app.post('/api/videos/:id/view', async (req, res) => {
  const video = await Video.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  );
  res.json(video);
});

// Like post
app.post('/api/videos/:id/like', async (req, res) => {
  const video = await Video.findByIdAndUpdate(
    req.params.id,
    { $inc: { likes: 1 } },
    { returnDocument: 'after' }
  );
  res.json(video);
});

// Post verified comment
app.post('/api/videos/:id/comment', async (req, res) => {
  const { username, text } = req.body;
  if (!username || !text || text.trim() === '') {
    return res.status(400).json({ error: 'Login and comment text are required.' });
  }

  const comment = {
    username: username.trim(),
    text: text.trim(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  const video = await Video.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { $each: [comment], $position: 0 } } },
    { returnDocument: 'after' }
  );
  res.json(video);
});

// Delete post (Admin only)
app.delete('/api/videos/:id', async (req, res) => {
  const sentPassword = req.headers['x-admin-password'];
  if (sentPassword !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Wrong Admin Password!' });
  }

  await Video.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`BGP TV running at http://localhost:${PORT}`);

  const siteUrl = process.env.RENDER_EXTERNAL_URL;
  if (siteUrl) {
    setInterval(() => {
      fetch(`${siteUrl}/api/ping`).catch(() => {});
    }, 10 * 60 * 1000);
  }
});