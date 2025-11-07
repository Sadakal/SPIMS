import { pool } from '../configs/dbConfig.js';

export async function logTransaction(entry) {
  const sql = `INSERT INTO inventorymanagement (orderDetailsID, sparePart_id, remainingStock, updatedAt, transactionType)
               VALUES (?, ?, ?, NOW(), ?)`;
  const params = [entry.orderDetailsID || null, entry.sparePart_id, entry.remainingStock, entry.transactionType];
  const [result] = await pool.execute(sql, params);
  return { transactionID: result.insertId, ...entry };
}

export async function listTransactions() {
  const [rows] = await pool.execute('SELECT * FROM inventorymanagement ORDER BY updatedAt DESC');
  return rows;
}


