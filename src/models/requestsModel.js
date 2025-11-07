import { pool } from '../configs/dbConfig.js';

export async function createRequest(reqData) {
  const sql = `INSERT INTO requests (sparePart_id, supplier_id, admin_id, requested_quantity, request_date, status, remarks, expected_delivery_date)
               VALUES (?, ?, ?, ?, NOW(), ?, ?, ?)`;
  const params = [reqData.sparePart_id, reqData.supplier_id, reqData.admin_id, reqData.requested_quantity, reqData.status || 'PENDING', reqData.remarks || null, reqData.expected_delivery_date || null];
  const [result] = await pool.execute(sql, params);
  return { request_id: result.insertId, ...reqData, status: reqData.status || 'PENDING' };
}

export async function listRequests() {
  const [rows] = await pool.execute('SELECT * FROM requests ORDER BY request_date DESC');
  return rows;
}

export async function getRequestsBySupplier(supplier_id) {
  const [rows] = await pool.execute('SELECT * FROM requests WHERE supplier_id = ? ORDER BY request_date DESC', [supplier_id]);
  return rows;
}

export async function getById(request_id) {
  const [rows] = await pool.execute('SELECT * FROM requests WHERE request_id = ?', [request_id]);
  return rows[0] || null;
}

export async function updateRequest(request_id, data) {
  const fields = [];
  const values = [];
  Object.entries(data).forEach(([k, v]) => {
    fields.push(`${k} = ?`);
    values.push(v);
  });
  if (fields.length === 0) return await getById(request_id);
  const sql = `UPDATE requests SET ${fields.join(', ')}, response_date = CASE WHEN ? IN ('ACCEPTED','REJECTED') THEN NOW() ELSE response_date END WHERE request_id = ?`;
  values.push(data.status || null);
  values.push(request_id);
  await pool.execute(sql, values);
  return getById(request_id);
}


