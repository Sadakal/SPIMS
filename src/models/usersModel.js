import { pool } from '../configs/dbConfig.js';

export async function createUser(user) {
  const sql = `INSERT INTO users (role_id, name, email, password, phone, state, city, createdAt, updatedAt, isActive)
               VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), 1)`;
  const params = [user.role_id, user.name, user.email, user.password, user.phone, user.state, user.city];
  const [result] = await pool.execute(sql, params);
  return { user_Id: result.insertId, ...user };
}

export async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? AND isActive = 1', [email]);
  return rows[0] || null;
}

export async function findById(user_Id) {
  const [rows] = await pool.execute('SELECT user_Id, role_id, name, email, phone, state, city, createdAt, updatedAt, isActive FROM users WHERE user_Id = ?', [user_Id]);
  return rows[0] || null;
}

export async function getAllUsers() {
  const [rows] = await pool.execute('SELECT user_Id, role_id, name, email, phone, state, city, createdAt, updatedAt, isActive FROM users');
  return rows;
}

export async function updateUser(user_Id, data) {
  const fields = [];
  const values = [];
  Object.entries(data).forEach(([k, v]) => {
    fields.push(`${k} = ?`);
    values.push(v);
  });
  if (fields.length === 0) return await findById(user_Id);
  const sql = `UPDATE users SET ${fields.join(', ')}, updatedAt = NOW() WHERE user_Id = ?`;
  values.push(user_Id);
  await pool.execute(sql, values);
  return findById(user_Id);
}

export async function softDeleteUser(user_Id) {
  await pool.execute('UPDATE users SET isActive = 0, updatedAt = NOW() WHERE user_Id = ?', [user_Id]);
}




