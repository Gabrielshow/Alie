const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const rateLimit = require('express-rate-limit');
// const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const adminRoutes = require('./routes/adminRoutes');
const homeRoutes = require('./routes/homeRoutes');
const blogRoutes = require('./routes/blogRoutes');
const adminBlogRoutes = require('./routes/adminBlogRoutes')
const miscRoutes = require('./routes/miscRoutes');
const i18n = require("i18n");
require('dotenv').config();
const mongoSanitizeLite = require('./middleware/mongoSanitizeLite'); // if you extract it
const { contentSecurityPolicy } = require('helmet');
const { isAdmin } = require('./middleware/authMiddleware');


const app = express();

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));
  
  i18n.configure({
    locales: ['en', 'es', 'fr'],
    directory: path.join(__dirname, 'locales'),
    defaultLocale: 'en',
    cookie: 'lang',
    objectNotation: true
  });
  // Middleware(s)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://unpkg.com",
           "https://code.jquery.com",   // ✅ allow jQuery
          "https://cdnjs.cloudflare.com",
          "'unsafe-inline'" // Consider using hashes or nonces for production
        ],
        styleSrc: [
  "'self'",
  "'unsafe-inline'",
  "https://cdn.jsdelivr.net",
  "https://unpkg.com",
  "https://fonts.googleapis.com",
  "https://cdnjs.cloudflare.com"
],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com"
        ],
        imgSrc: ["'self'", "data:", "https://*"],
        connectSrc: ["'self'", "https://*"],
        frameSrc: ["'none'"]
      }
    }
  })
);


  app.use(morgan('dev'));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(mongoSanitizeLite);
// app.use(mongoSanitize({
//   onSanitize: ({ req, key }) => {
//     console.log(`This request[${key}] is sanitized`);
//   },
//   // Prevent issue with Express 5
//   dryRun: false,
//   allowDots: true
// }));
// In app.js or server.js
// app.use(async (req, res, next) => {
//   if (req.session.userId) {
//     try {
//       const user = await User.findById(req.session.userId);
//       res.locals.user = user; // accessible in all EJS templates
//     } catch (err) {
//       console.error('Session user lookup failed:', err);
//     }
//   }
//   next();
// });

app.use(cookieParser());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));
app.use(i18n.init);

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));




// Routes
app.use('/', homeRoutes);
app.use('/user', userRoutes);
app.use('/doctor', doctorRoutes);
app.use('/admin', adminRoutes);
app.use('/auth', authRoutes); 
app.use('/blogs', blogRoutes);
app.use('/admin/blogs', isAdmin, adminBlogRoutes);
app.use('/misc/duriel/teko/login', miscRoutes);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
