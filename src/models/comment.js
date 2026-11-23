import db from './db.js';

export const createComment = async (caseId, userId, body) => {
  const query = `
    INSERT INTO comments (case_id, user_id, body)
    VALUES ($1, $2, $3)
    RETURNING *
  `;

  const result = await db.query(query, [caseId, userId, body]);
  return result.rows[0];
};

export const getCommentsByCaseId = async (caseId) => {
  const query = `
    SELECT c.*, u.username
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.case_id = $1
    ORDER BY c.created_at DESC, c.id DESC
  `;

  const result = await db.query(query, [caseId]);
  return result.rows;
};

export const getCommentById = async (id) => {
  const query = `
    SELECT c.*, u.username
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const updateComment = async (id, userId, body) => {
  const query = `
    UPDATE comments
    SET body = $1,
        updated_at = NOW()
    WHERE id = $2 AND user_id = $3
    RETURNING *
  `;

  const result = await db.query(query, [body, id, userId]);
  return result.rows[0] || null;
};

export const deleteComment = async (id, userId) => {
  const query = `
    DELETE FROM comments
    WHERE id = $1 AND user_id = $2
  `;

  const result = await db.query(query, [id, userId]);
  return result.rowCount > 0;
};