const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the configured MONGODB_URI.
 * Exits the process on initial connection failure when not in test mode.
 */
const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(uri);
  const hello = await conn.connection.db.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== 'isdbgrid') {
    await mongoose.disconnect();
    throw new Error(
      'MongoDB transactions require a replica set or sharded cluster. Configure MONGODB_URI for a transaction-capable deployment.'
    );
  }

  return conn;
};

module.exports = connectDB;
