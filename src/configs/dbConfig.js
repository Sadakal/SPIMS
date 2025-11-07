import mysql from 'mysql2/promise';

// Create pool configuration safely
export let pool;

try {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'cdac',
    database: process.env.DB_NAME || 'sparepartsinventary',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // Test the connection immediately
  (async () => {
    try {
      const connection = await pool.getConnection();
      console.log('Database connected successfully!');
      connection.release();
    } catch (err) {
      console.error('Database connection failed:', err.message);
      process.exit(1); // Exit if database connection fails
    }
  })();

} catch (error) {
  console.error('Failed to create MySQL pool:', error.message);
  process.exit(1);
}



