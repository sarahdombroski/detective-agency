import db from './db.js';

export const createEvidence = async (caseId, title, description, evidenceType) => {
  const query = `
    INSERT INTO evidence (case_id, title, description, evidence_type)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;

  const result = await db.query(query, [caseId, title, description, evidenceType]);
  return result.rows[0];
};

export const getEvidenceByCaseId = async (caseId) => {
  const query = `
    SELECT id, case_id, title, description, evidence_type, created_at
    FROM evidence
    WHERE case_id = $1
    ORDER BY created_at ASC, id ASC
  `;

  const result = await db.query(query, [caseId]);
  return result.rows;
};

export const getEvidenceById = async (id) => {
  const query = `
    SELECT id, case_id, title, description, evidence_type, created_at
    FROM evidence
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const updateEvidence = async (id, title, description, evidenceType) => {
  const query = `
    UPDATE evidence
    SET title = $1, description = $2, evidence_type = $3
    WHERE id = $4
    RETURNING *
  `;

  const result = await db.query(query, [title, description, evidenceType, id]);
  return result.rows[0] || null;
};

export const deleteEvidence = async (id) => {
  const query = `
    DELETE FROM evidence
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rowCount > 0;
};