import db from './db.js';

export const createSubmission = async (
  investigationId,
  suspectId,
  theory,
  reasoning
) => {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const investigationResult = await client.query(
      `SELECT *
       FROM investigations
       WHERE id = $1
       FOR UPDATE`,
      [investigationId]
    );

    const investigation = investigationResult.rows[0];

    if (!investigation ||
        !['investigating', 'revision_needed'].includes(investigation.status)) {
      throw new Error('Investigation is not open for submissions');
    }

    const suspectResult = await client.query(
      `SELECT id FROM suspects
       WHERE id = $1 AND case_id = $2`,
      [suspectId, investigation.case_id]
    );

    if (!suspectResult.rows[0]) {
      throw new Error('Suspect does not belong to this case');
    }

    const query = `
      INSERT INTO submissions
        (investigation_id, suspect_id, theory, reasoning)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const result = await client.query(query, [
      investigationId,
      suspectId,
      theory,
      reasoning
    ]);

    await client.query(
      `UPDATE investigations
       SET status = 'under_review'
       WHERE id = $1`,
      [investigationId]
    );

    await client.query(
      `INSERT INTO status_history
        (investigation_id, from_status, to_status, changed_by)
       VALUES ($1, $2, 'under_review', $3)`,
      [investigationId, investigation.status, investigation.user_id]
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

export const getSubmissionById = async (id) => {
  const query = `
    SELECT s.*, i.case_id, i.user_id, i.status AS investigation_status, 
            c.title AS case_title, c.description AS case_description,
            su.name AS suspect_name, u.username AS detective_username
    FROM submissions s
    JOIN investigations i
      ON s.investigation_id = i.id
    JOIN cases C
      ON i.case_id = c.id
    JOIN suspects su
      ON s.suspect_id = su.id
    JOIN users u
      ON i.user_id = u.id
    WHERE s.id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const getSubmissionsByInvestigationId = async (investigationId) => {
  const query = `
    SELECT s.*, su.name AS suspect_name
    FROM submissions s
    JOIN suspects su ON s.suspect_id = su.id
    WHERE s.investigation_id = $1
    ORDER BY s.submitted_at DESC, s.id DESC
  `;

  const result = await db.query(query, [investigationId]);
  return result.rows;
};

export const getPendingSubmissions = async () => {
  const query = `
    SELECT s.*, u.username, c.title AS case_title,
           su.name AS suspect_name
    FROM submissions s
    JOIN investigations i ON s.investigation_id = i.id
    JOIN users u ON i.user_id = u.id
    JOIN cases c ON i.case_id = c.id
    JOIN suspects su ON s.suspect_id = su.id
    WHERE s.review_status = 'pending'
    ORDER BY s.submitted_at ASC
  `;

  const result = await db.query(query);
  return result.rows;
};

export const updateSubmission = async (
  id,
  suspectId,
  theory,
  reasoning
) => {
  const query = `
    UPDATE submissions s
    SET suspect_id = $1,
        theory = $2,
        reasoning = $3
    FROM investigations i
    WHERE s.id = $4
      AND s.investigation_id = i.id
      AND i.status IN ('investigating', 'revision_needed')
      AND s.review_status = 'pending'
      AND EXISTS (
        SELECT 1 FROM suspects su
        WHERE su.id = $1 AND su.case_id = i.case_id
      )
    RETURNING s.*
  `;

  const result = await db.query(query, [
    suspectId, theory, reasoning, id
  ]);

  return result.rows[0] || null;
};

export const reviewSubmission = async (
  id,
  reviewerId,
  reviewStatus,
  feedback
) => {
  if (!['approved', 'revision_needed'].includes(reviewStatus)) {
    throw new Error('Invalid review status');
  }

  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const submissionResult = await client.query(
      `SELECT s.*, i.status AS investigation_status
       FROM submissions s
       JOIN investigations i ON s.investigation_id = i.id
       WHERE s.id = $1
       FOR UPDATE OF s, i`,
      [id]
    );

    const submission = submissionResult.rows[0];

    if (!submission ||
        submission.review_status !== 'pending' ||
        submission.investigation_status !== 'under_review') {
      await client.query('ROLLBACK');
      return null;
    }

    const result = await client.query(
      `UPDATE submissions
       SET review_status = $1,
           reviewer_id = $2,
           feedback = $3,
           reviewed_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [reviewStatus, reviewerId, feedback, id]
    );

    const newStatus = reviewStatus === 'approved'
      ? 'solved'
      : 'revision_needed';

    await client.query(
      `UPDATE investigations
       SET status = $1::varchar,
           completed_at = CASE
             WHEN $1::varchar = 'solved' THEN NOW()
             ELSE NULL
           END
       WHERE id = $2::integer`,
      [newStatus, submission.investigation_id]
    );

    await client.query(
      `INSERT INTO status_history
        (investigation_id, from_status, to_status, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [
        submission.investigation_id,
        submission.investigation_status,
        newStatus,
        reviewerId
      ]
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

export const deleteSubmission = async (id, userId) => {
  const query = `
    DELETE FROM submissions s
    USING investigations i
    WHERE s.id = $1
      AND s.investigation_id = i.id
      AND i.user_id = $2
      AND i.status = 'investigating'
      AND s.review_status = 'pending'
    RETURNING s.id
  `;

  const result = await db.query(query, [id, userId]);
  return result.rowCount > 0;
};