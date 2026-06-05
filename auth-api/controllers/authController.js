const bcrypt = require('bcryptjs');
const { signToken } = require('../utils/jwt');

// ─── Import users ONCE at the top ─────────────────────────────────────
// Node.js caches this module — every file that requires('../data/users')
// gets the SAME array in memory. Push to it and all files see the change.
const users = require('../data/users');

// ─── Register ─────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      const error = new Error('Email already in use.');
      error.statusCode = 409;
      return next(error);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    console.log('✅ User registered:', newUser.email);
    console.log('📋 All users now:', users.map(u => u.email));

    const { password: _, ...safeUser } = newUser;
    res.status(201).json({ message: 'Account created successfully.', user: safeUser });

  } catch (err) {
    next(err);
  }
};

// ─── Login ────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', email);
    console.log('📋 Users in memory:', users.map(u => u.email));

    const user = users.find(u => u.email === email);
    if (!user) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    const token = signToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    const { password: _, ...safeUser } = user;
    res.json({ message: 'Login successful.', token, user: safeUser });

  } catch (err) {
    next(err);
  }
};

// ─── Get Me ───────────────────────────────────────────────────────────
const getMe = (req, res, next) => {
  try {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      const error = new Error('User account no longer exists.');
      error.statusCode = 401;
      return next(error);
    }
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    next(err);
  }
};

// ─── Get All Users (admin only) ────────────────────────────────────────
const getAllUsers = (req, res, next) => {
  try {
    const safeUsers = users.map(({ password, ...u }) => u);
    res.json(safeUsers);
  } catch (err) {
    next(err);
  }
};

// ─── Promote User to Admin ─────────────────────────────────────────────
const promoteUser = (req, res, next) => {
  try {
    const user = users.find(u => u.email === req.params.email);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }
    user.role = 'admin';
    const { password, ...safeUser } = user;
    res.json({ message: 'User promoted to admin.', user: safeUser });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, getAllUsers, promoteUser };