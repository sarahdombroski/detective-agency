import db from './db.js';

export const createInvestigation = async (userId, caseId) => {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const query = `
      INSERT INTO investigations (user_id, case_id)
      SELECT $1, id
      FROM cases
      WHERE id = $2 AND status = 'published'
      ON CONFLICT (user_id, case_id) DO NOTHING
      RETURNING *
    `;

    const result = await client.query(query, [userId, caseId]);
    const investigation = result.rows[0];

    if (investigation) {
      await client.query(
        `INSERT INTO status_history
         (investigation_id, from_status, to_status, changed_by)
         VALUES ($1, NULL, 'investigating', $2)`,
        [investigation.id, userId]
      );
    }

    await client.query('COMMIT');
    return investigation || null;

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getInvestigationById = async (id) => {
  const query = `
    SELECT *
    FROM investigations
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const getInvestigationsByUserId = async (userId) => {
  const query = `
    SELECT i.*, c.title, c.description, c.difficulty
    FROM investigations i
    JOIN cases c ON i.case_id = c.id
    WHERE i.user_id = $1
    ORDER BY i.started_at DESC
  `;

  const result = await db.query(query, [userId]);
  return result.rows;
};

export const getInvestigationByUserAndCase = async (userId, caseId) => {
  const query = `
    SELECT *
    FROM investigations
    WHERE user_id = $1 AND case_id = $2
  `;

  const result = await db.query(query, [userId, caseId]);
  return result.rows[0] || null;
};

export const updateInvestigationStatus = async (
  id,
  newStatus,
  changedBy
) => {
  const validStatuses = [
    'investigating',
    'under_review',
    'revision_needed',
    'solved'
  ];

  if (!validStatuses.includes(newStatus)) {
    throw new Error('Invalid investigation status');
  }

  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const currentResult = await client.query(
      `SELECT status
       FROM investigations
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    const current = currentResult.rows[0];

    if (!current) {
      await client.query('ROLLBACK');
      return null;
    }

    if (current.status === newStatus) {
      await client.query('COMMIT');
      return current;
    }

    const updateQuery = `
      UPDATE investigations
      SET status = $1,
          completed_at = CASE
            WHEN $1 = 'solved' THEN NOW()
            ELSE NULL
          END
      WHERE id = $2
      RETURNING *
    `;

    const result = await client.query(updateQuery, [newStatus, id]);

    await client.query(
      `INSERT INTO status_history
       (investigation_id, from_status, to_status, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [id, current.status, newStatus, changedBy]
    );

    await client.query('COMMIT');
    return result.rows[0];

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getAllInvestigations = async () => {
  const query = `
    SELECT i.*, u.username, c.title AS case_title
    FROM investigations i
    JOIN users u ON i.user_id = u.id
    JOIN cases c ON i.case_id = c.id
    ORDER BY i.started_at DESC
  `;

  const result = await db.query(query);
  return result.rows;
};
