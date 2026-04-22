require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Student = require('./models/Student');

const app = express();
app.use(express.json());
app.use(cors());

// Environment variables or defaults
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey_for_student_auth';
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log('MongoDB connection error:', err));

// Auth Middleware
const protect = (req, res, next) => {
  let token = req.headers.authorization;
  if (!token || !token.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized access' });
  }
  token = token.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id: student._id }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized access' });
  }
};

// 1. POST /api/register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, course } = req.body;
    
    const existing = await Student.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Duplicate email registration' });
    }

    const newStudent = new Student({ name, email, password, course });
    await newStudent.save();
    
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 2. POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: 'Invalid login credentials' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid login credentials' });
    }

    const token = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: '1d' });
    res.status(200).json({ 
        message: 'Login successful', 
        token, 
        student: { name: student.name, email: student.email, course: student.course } 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/me (Get Profile)
app.get('/api/me', protect, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id).select('-password');
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.status(200).json(student);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// 3. PUT /api/update-password
app.put('/api/update-password', protect, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    const student = await Student.findById(req.user.id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found' });
    }

    const isMatch = await bcrypt.compare(oldPassword, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid login credentials' }); // keeping it generic or simple per requirements
    }

    student.password = newPassword;
    await student.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 4. PUT /api/update-course
app.put('/api/update-course', protect, async (req, res) => {
  try {
    const { course } = req.body;
    const student = await Student.findById(req.user.id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found' });
    }
    student.course = course;
    await student.save();
    
    res.status(200).json({ message: 'Course updated successfully', course: student.course });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
