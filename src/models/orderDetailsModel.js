import { pool } from '../configs/dbConfig.js';

export async function getDetailsByOrder(orderId) {
  const [rows] = await pool.execute('SELECT * FROM orderdetails WHERE orderId = ?', [orderId]);
  return rows;
}



