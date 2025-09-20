const express = require('express');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cors = require('cors');
const { storage } = require('./storage'); // Your MongoDB functions (users, passwords, etc.)

function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week

  return session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE_URL,
      ttl: sessionTtl / 1000,
      collectionName: 'sessions',
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // false for localhost, true in production with HTTPS
      maxAge: sessionTtl,
      sameSite: 'lax', // allows cross-origin cookies from localhost:5173
    },
  });
}

async function setupAuth(app) {
  app.set('trust proxy', 1);

  // Enable CORS for React dev server
  app.use(
    cors({
      origin: 'http://localhost:5173', // React dev URL
      credentials: true, // Allow sending cookies
    })
  );

  // Express session & Passport
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // LocalStrategy: login with email + password
  passport.use(
    new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
      try {
        const user = await storage.findUserByEmail(email);
        if (!user) return done(null, false, { message: 'User not found' });

        const isMatch = await storage.verifyPassword(user, password);
        if (!isMatch) return done(null, false, { message: 'Invalid password' });

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  // Serialize user ID into session
  passport.serializeUser((user, cb) => cb(null, user._id));
  passport.deserializeUser(async (id, cb) => {
    try {
      const user = await storage.findUserById(id);
      cb(null, user);
    } catch (err) {
      cb(err);
    }
  });

  // Login route
  app.post('/api/login', passport.authenticate('local'), (req, res) => {
    res.json({ message: 'Login successful', user: req.user });
  });

  // Logout route
  app.post('/api/logout', (req, res) => {
    req.logout(() => {
      res.json({ message: 'Logged out successfully' });
    });
  });

  // Get current user
  app.get('/api/me', (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json({ user: req.user });
  });
}

// Middleware to protect routes
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  return res.status(401).json({ message: 'Unauthorized' });
}

module.exports = {
  setupAuth,
  isAuthenticated,
};
