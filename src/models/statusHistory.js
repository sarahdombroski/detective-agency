import db from './db.js';

export const createStatusHistory = async (
  investigationId,
  fromStatus,
  toStatus,
  changedBy
) => {
  const query = `
    INSERT INTO status_history
      (investigation_id, from_status, to_status, changed_by)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;

  const result = await db.query(query, [
    investigationId,
    fromStatus,
    toStatus,
    changedBy
  ]);

  return result.rows[0];
};

export const getHistoryByInvestigationId = async (investigationId) => {
  const query = `
    SELECT sh.*, u.username AS changed_by_username
    FROM status_history sh
    JOIN users u ON sh.changed_by = u.id
    WHERE sh.investigation_id = $1
    ORDER BY sh.changed_at ASC, sh.id ASC
  `;

  const result = await db.query(query, [investigationId]);
  return result.rows;
};

export const getHistoryById = async (id) => {
  const query = `
    SELECT sh.*, u.username AS changed_by_username
    FROM status_history sh
    JOIN users u ON sh.changed_by = u.id
    WHERE sh.id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};