import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/library_management',
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  openLibraryBaseUrl: 'https://openlibrary.org',
  // Placeholders for future AI integrations or external providers
  aiRecommendationApiUrl: process.env.AI_RECOMMENDATION_API_URL || '',
  aiAnalyticsApiUrl: process.env.AI_ANALYTICS_API_URL || ''
};

