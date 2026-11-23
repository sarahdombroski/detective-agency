import db from './db.js';

export const createUser = async (username, email, password_hash) => {
  const query = `
    INSERT INTO users (username, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, username, email, role, created_at
  `;

  const result = await db.query(query, [username, email, password_hash]);
  return result.rows[0];
};

export const getUserById = async (id) => {
  const query = `
    SELECT id, username, email, role, created_at
    FROM users
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

export const getUserByEmail = async (email) => {
  const query = `
    SELECT id, username, email, password_hash, role, created_at
    FROM users
    WHERE email = $1
  `;

  const result = await db.query(query, [email]);
  return result.rows[0] || null;
};

export const getAllUsers = async () => {
  const query = `
    SELECT id, username, email, role, created_at
    FROM users
    ORDER BY username ASC
  `;

  const result = await db.query(query);
  return result.rows;
};

export const updateUserRole = async (id, role) => {
  const query = `
    UPDATE users
    SET role = $1
    WHERE id = $2
    RETURNING id, username, email, role, created_at
  `;

  const result = await db.query(query, [role, id]);
  return result.rows[0] || null;
};

export const updateUserProfile = async (id, username, email) => {
  const query = `
    UPDATE users
    SET username = $1, email = $2
    WHERE id = $3
    RETURNING id, username, email, role, created_at
  `;

  const result = await db.query(query, [username, email, id]);
  return result.rows[0] || null;
};

export const deleteUser = async (id) => {
  const query = `
    DELETE FROM users
    WHERE id = $1
  `;

  const result = await db.query(query, [id]);
  return result.rowCount > 0;
};
