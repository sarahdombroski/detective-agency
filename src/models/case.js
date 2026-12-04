import db from './db.js';

export const getAllCases = async (sortBy = 'difficulty') => {
  const orderByClause = sortBy === 'title' ? 'c.title' :
                        sortBy === 'status' ? 'c.status' :
                        'c.title, c.status';
  const query = `
    SELECT c.id, c.title, c.description, c.difficulty, c.status,
      c.created_by, c.created_at, c.updated_at
    FROM cases c
    ORDER BY ${orderByClause}
  `;
  const result = await db.query(query);

  return result.rows.map(caseRow => ({
    id: caseRow.id,
    title: caseRow.title,
    description: caseRow.description,
    difficulty: caseRow.difficulty,
    status: caseRow.status,
    created_by: caseRow.created_by,
    created_at: caseRow.created_at,
    updated_at: caseRow.updated_at
  }));
};

export const getAllPublishedCases = async (sortBy = 'difficulty') => {
  const orderByClause = sortBy === 'title' ? 'c.title' :
                        'c.title';
  const query = `
    SELECT c.id, c.title, c.description, c.difficulty, c.status,
      c.created_by, c.created_at, c.updated_at
    FROM cases c
    WHERE c.status = 'published'
    ORDER BY ${orderByClause}
  `;
  const result = await db.query(query);

  return result.rows.map(caseRow => ({
    id: caseRow.id,
    title: caseRow.title,
    description: caseRow.description,
    difficulty: caseRow.difficulty,
    status: caseRow.status,
    created_by: caseRow.created_by,
    created_at: caseRow.created_at,
    updated_at: caseRow.updated_at
  }));
};

export const getCaseById = async (id) => {
  const query = `
    SELECT c.id, c.title, c.description, c.difficulty, c.status,
      c.created_by, c.created_at, c.updated_at
    FROM cases c
    WHERE c.id = $1
  `;

  const result = await db.query(query, [id]);
  const foundCase = result.rows[0];
  if (!foundCase) return null;
  return {
    id: foundCase.id,
    title: foundCase.title,
    description: foundCase.description,
    difficulty: foundCase.difficulty,
    status: foundCase.status,
    created_by: foundCase.created_by,
    created_at: foundCase.created_at,
    updated_at: foundCase.updated_at
  };
}

export const createCase = async (title, description, difficulty, created_by) => {
  const query = `
    INSERT INTO cases (title, description, difficulty, created_by)
    VALUES ($1, $2, $3, $4)
    RETURNING id, title, description, difficulty, status, created_by, created_at
  `;
  const result = await db.query(query, [title, description, difficulty, created_by]);
  return result.rows[0];
}

export const updateCase = async (id, title, description, difficulty) => {
  const query = `
    UPDATE cases
    SET title = $1, description = $2, difficulty = $3, updated_at = CURRENT_TIMESTAMP
    WHERE id = $4
    RETURNING id, title, description, difficulty, status, created_by, created_at
  `;
  const result = await db.query(query, [title, description, difficulty, id]);
  return result.rows[0] || null;
}

export const deleteCase = async (id) => {
  const query = `
    UPDATE cases
    SET status = 'archived'
    WHERE id = $1
  `;
  const result = await db.query(query, [id]);
  return result.rowCount > 0;
}

export const publishCase = async (id) => {
  const query = `
    UPDATE cases
    SET status = 'published'
    WHERE id = $1
    RETURNING id, title, description, difficulty, status, created_by, created_at
  `;
  const result = await db.query(query, [id]);
  return result.rows[0];
}

export const getCaseAnswer = async (id) => {
  const query = `
  SELECT cs.*, su.name AS correct_suspect_name
  FROM case_solutions cs
  JOIN suspects su
    ON cs.correct_suspect_id = su.id
  WHERE cs.case_id = $1
  `;
  const result = await db.query(query, [id]);
  return result.rows[0] || null;
}