const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || '123456789',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'secret'
});

const upload = multer();

router.post('/', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided' });
  }

  // If cloudinary isn't configured properly, fallback to a placeholder image or base64 data url for internship testing
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    return res.json({ url: base64Image });
  }

  const uploadStream = cloudinary.uploader.upload_stream(
    { folder: 'hunarhub' },
    (error, result) => {
      if (error) {
        // Fallback to base64 if upload fails during testing
        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
        return res.json({ url: base64Image });
      }
      res.json({ url: result.secure_url });
    }
  );

  streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
});

module.exports = router;
