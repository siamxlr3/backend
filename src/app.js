const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const globalRateLimiter = require('./middlewares/rateLimiter');
const { errorHandler } = require('./middlewares/errorHandler');
const { performanceLogger } = require('./middlewares/performanceLogger');
const apiRoutesV1 = require('./routes/v1');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Attach performance monitor
app.use(performanceLogger);

app.use('/api', globalRateLimiter);
app.use('/api/v1', apiRoutesV1);

app.use(errorHandler);

module.exports = app;
