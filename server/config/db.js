const mongoose = require('mongoose');

// If a query is issued before Mongoose has an active connection, it buffers
// the query and waits rather than failing immediately. Left unbounded, that
// means a request (e.g. login) can hang indefinitely while Mongoose keeps
// waiting for a connection that never completes. Bounding it means requests
// fail fast with a clear timeout error instead of hanging or having their
// connection dropped mid-request (which is what was surfacing to clients as
// SSL/TLS-looking connection failures).
mongoose.set('bufferTimeoutMS', 10000);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      // Force IPv4. On networks/hosts where IPv6 routing to Atlas is broken
      // or blocked, Node will still attempt an IPv6 route first, which stalls
      // or fails partway through the connection/TLS handshake and can surface
      // as a TLS/SSL-flavored error instead of a clean connection error.
      family: 4
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log clearly, but do NOT kill the whole process. connectDB() runs
    // before the server starts accepting requests; exiting here would take
    // down the entire API (including working routes) over what is often a
    // transient connectivity issue, and would abruptly reset any in-flight
    // request. Mongoose will keep retrying in the background, and requests
    // made while disconnected will now fail fast (see bufferTimeoutMS above)
    // with a clean, catchable error instead of hanging or the process dying.
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('Retrying MongoDB connection in 10 seconds...');
    setTimeout(connectDB, 10000);
  }
};

module.exports = connectDB;
