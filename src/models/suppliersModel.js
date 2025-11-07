import { pool } from "../configs/dbConfig.js";

export async function createSupplier(supplier) {
  const sql = `INSERT INTO suppliers (supplier_name, email, password, role_id, phone, state, city, createdAt, updatedAt, isActive, isApproved)
               VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), 1, 0)`;
  const params = [
    supplier.supplier_name,
    supplier.email,
    supplier.password,
    supplier.role_id,
    supplier.phone,
    supplier.state,
    supplier.city,
  ];
  const [result] = await pool.execute(sql, params);
  return { supplier_Id: result.insertId, ...supplier };
}

export async function findByEmail(email) {
  const [rows] = await pool.execute(
    "SELECT * FROM suppliers WHERE email = ? AND isActive = 1",
    [email]
  );
  return rows[0] || null;
}

export async function findById(supplier_Id) {
  const [rows] = await pool.execute(
    "SELECT * FROM suppliers WHERE supplier_Id = ?",
    [supplier_Id]
  );
  return rows[0] || null;
}

export async function getAllSuppliers() {
  const [rows] = await pool.execute("SELECT * FROM suppliers");
  return rows;
}

export async function updateSupplier(supplier_Id, data) {
  const fields = [];
  const values = [];
  Object.entries(data).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      fields.push(`${k} = ?`);
      values.push(v);
    }
  });
  if (fields.length === 0) return await findById(supplier_Id);
  const sql = `UPDATE suppliers SET ${fields.join(
    ", "
  )}, updatedAt = NOW() WHERE supplier_Id = ?`;
  values.push(supplier_Id);
  await pool.execute(sql, values);
  return findById(supplier_Id);
}

export async function softDeleteSupplier(supplier_Id) {
  await pool.execute(
    "UPDATE suppliers SET isActive = 0, updatedAt = NOW() WHERE supplier_Id = ?",
    [supplier_Id]
  );
}
