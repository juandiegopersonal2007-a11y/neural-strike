require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'change_me',
  DB_PATH: process.env.DB_PATH || './data/game.db.json',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  ENV: process.env.NODE_ENV || 'production'
};
