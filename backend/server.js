const app = require('./src/app');
const prisma = require('./src/utils/prisma');

const PORT = process.env.PORT || 5000;

async function main() {
  try {
    // Attempt database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

main();
