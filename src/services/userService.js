import pool from '../config/db.js';

export const getUserProfileById = async (id) => {
  const userResult = await pool.query(
    `SELECT id, nombre_usuario, nombre_completo, email, foto_perfil, biografia
     FROM usuarios WHERE id = $1`,
    [id]
  );

  const usuario = userResult.rows[0];
  if (!usuario) return null;

  const publicacionesResult = await pool.query(
    `SELECT id, url_imagen, descripcion, likes, fecha_creacion
     FROM publicaciones
     WHERE usuario_id = $1
     ORDER BY fecha_creacion DESC`,
    [id]
  );

  return {
    ...usuario,
    publicaciones: publicacionesResult.rows,
    cantidad_publicaciones: publicacionesResult.rows.length,
  };
};

export const updateUserProfile = async (id, { nombreCompleto, biografia, fotoPerfil }) => {
  const result = await pool.query(
    `UPDATE usuarios
     SET nombre_completo = COALESCE($1, nombre_completo),
         biografia = COALESCE($2, biografia),
         foto_perfil = COALESCE($3, foto_perfil)
     WHERE id = $4
     RETURNING id, nombre_usuario, nombre_completo, email, foto_perfil, biografia`,
    [nombreCompleto, biografia, fotoPerfil, id]
  );
  return result.rows[0];
};
