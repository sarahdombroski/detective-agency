import db from './db.js';

export const createSuspect = async (caseId, name, description, alibi, motive) => {
  const query = `
    INSERT INTO suspects (case_id, name, description, alibi, motive)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;

  const result = await db.query(query, [caseId, name, description, alibi, motive]);
  return result.rows[0];
};

export const getSuspectsByCaseId = async (caseId) => {
  const query = `
    SELECT id, case_id, name, description, alibi, motive, created_at
    FROM suspects
    WHERE case_id = $1
    ORDER BY name ASC
  `;

  const result = await db.query(query, [caseId]);
  return result.rows;
};

export const getSuspectById = async (id) => {
  const query = `
    SELECT id, case_id, name, description, alibi, motive, created_at
    FROM suspects
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const updateSuspect = async (id, name, description, alibi, motive) => {
  const query = `
    UPDATE suspects
    SET name = $1, description = $2, alibi = $3, motive = $4
    WHERE id = $5
    RETURNING *
  `;

  const result = await db.query(query, [name, description, alibi, motive, id]);
  return result.rows[0] || null;
};

export const deleteSuspect = async (id) => {
  const query = `
    DELETE FROM suspects
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rowCount > 0;
};
