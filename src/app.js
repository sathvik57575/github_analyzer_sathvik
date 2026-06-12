require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');

const { testConnection } = require('./config/db');
const profileRoutes      = require('./routes/profiles');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'GitHub Profile Analyzer API',
    endpoints: {
      analyze:   'POST   /api/profiles/analyze/:username',
      list:      'GET    /api/profiles',
      profile:   'GET    /api/profiles/:username',
      languages: 'GET    /api/profiles/:username/languages',
      repos:     'GET    /api/profiles/:username/repos',
      scores:    'GET    /api/profiles/:username/scores',
      delete:    'DELETE /api/profiles/:username',
    },
  });
});

app.use('/api/profiles', profileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
