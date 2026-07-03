import pool from '../config/db.js';

export const findUserByEmailOrUsername = async (email, nombreUsuario) => {
  const result = await pool.query(
    'SELECT * FROM usuarios WHERE email = $1 OR nombre_usuario = $2',
    [email, nombreUsuario]
  );
  return result.rows[0];
};

export const findUserByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
  return result.rows[0];
};

export const createUser = async ({ nombreUsuario, nombreCompleto, email, hashedPassword }) => {
  const result = await pool.query(
    `INSERT INTO usuarios (nombre_usuario, nombre_completo, email, password)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nombre_usuario, nombre_completo, email, foto_perfil, biografia`,
    [nombreUsuario, nombreCompleto, email, hashedPassword]
  );
  return result.rows[0];
};
