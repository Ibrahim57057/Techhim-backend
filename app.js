const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const moduleRoutes = require('./routes/moduleRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const questionRoutes = require('./routes/questionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const errorHandler = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());

const authLimiter = rateLimit({
  max: 10,
  windowMs: 15 * 60 * 1000,
  message: { status: 'fail', message: 'Too many attempts. Please try again in 15 minutes.' },
});
app.use('/auth', authLimiter);

app.use(express.json());
app.use(mongoSanitize());

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/courses', courseRoutes);
app.use('/enrollments', enrollmentRoutes);
app.use('/payments', paymentRoutes);
app.use('/modules', moduleRoutes);
app.use('/upload', uploadRoutes);
app.use('/assessments', assessmentRoutes);
app.use('/certificates', certificateRoutes);
app.use('/questions', questionRoutes);
app.use('/analytics', analyticsRoutes);

// Catches any request to a URL that doesn't match anything above
app.all('*', (req, res) => {
  res.status(404).json({ status: 'fail', message: `Can't find ${req.originalUrl} on this server.` });
});

// Must be LAST — Express recognizes this as an error handler specifically
// because it takes 4 arguments (err, req, res, next), not 3.
app.use(errorHandler);

module.exports = app;