import { pool } from '../configs/dbConfig.js';

export async function getRoles() {
  const [rows] = await pool.execute('SELECT * FROM roletable');
  return rows;
}

export async function createRole(role_name) {
  const [result] = await pool.execute('INSERT INTO roletable (role_name) VALUES (?)', [role_name]);
  return { role_id: result.insertId, role_name };
}


