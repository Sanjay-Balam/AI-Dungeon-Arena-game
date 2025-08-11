// Load environment variables
import { config } from "dotenv";

// Load .env file
config();

// Validate required environment variables
const requiredEnvVars = [
  'MONGODB_URL',
  'JWT_SECRET'
];

const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingEnvVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\nPlease create a .env file based on .env.example');
  process.exit(1);
}

// Set default values for optional environment variables
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
process.env.PORT = process.env.PORT || '5000';
process.env.DEFAULT_DB_NAME = process.env.DEFAULT_DB_NAME || 'ai-dungeon-arena';
process.env.JWT_SECRET_FOR_TABLET_USER = process.env.JWT_SECRET_FOR_TABLET_USER || process.env.JWT_SECRET;
process.env.DEFAULT_ROOM_MAX_PLAYERS = process.env.DEFAULT_ROOM_MAX_PLAYERS || '4';
process.env.DEFAULT_TURN_TIMER = process.env.DEFAULT_TURN_TIMER || '30000';
process.env.AI_RESPONSE_TIMEOUT = process.env.AI_RESPONSE_TIMEOUT || '10000';

// Log configuration in development
if (process.env.NODE_ENV === 'development') {
  console.log('🔧 Environment Configuration:');
  console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
  console.log(`   PORT: ${process.env.PORT}`);
  console.log(`   DEFAULT_DB_NAME: ${process.env.DEFAULT_DB_NAME}`);
  console.log(`   MONGODB_URL: ${process.env.MONGODB_URL?.replace(/\/\/.*@/, '//***:***@')}`);
  console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? '***' : 'NOT SET'}`);
  console.log(`   OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '***' : 'NOT SET'}`);
  console.log('');
}

export default process.env;