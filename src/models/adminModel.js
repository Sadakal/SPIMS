import { pool } from '../configs/dbConfig.js';

export async function createAdmin(admin) {
  const sql = `INSERT INTO admin (role_id, admin_name, email, password, phone, isActive)
               VALUES (?, ?, ?, ?, ?, 1)`;
  const params = [admin.role_id, admin.admin_name, admin.email, admin.password, admin.phone];
  const [result] = await pool.execute(sql, params);
  return { admin_Id: result.insertId, ...admin };
}

export async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM admin WHERE email = ? AND isActive = 1', [email]);
  return rows[0] || null;
}

export async function findById(admin_Id) {
  const [rows] = await pool.execute('SELECT * FROM admin WHERE admin_Id = ?', [admin_Id]);
  return rows[0] || null;
}

export async function getAllAdmins() {
  const [rows] = await pool.execute('SELECT * FROM admin');
  return rows;
}

export async function updateAdmin(admin_Id, data) {
  const fields = [];
  const values = [];
  Object.entries(data).forEach(([k, v]) => {
    fields.push(`${k} = ?`);
    values.push(v);
  });
  if (fields.length === 0) return await findById(admin_Id);
  const sql = `UPDATE admin SET ${fields.join(', ')} WHERE admin_Id = ?`;
  values.push(admin_Id);
  await pool.execute(sql, values);
  return findById(admin_Id);
}

export async function softDeleteAdmin(admin_Id) {
  await pool.execute('UPDATE admin SET isActive = 0 WHERE admin_Id = ?', [admin_Id]);
}


