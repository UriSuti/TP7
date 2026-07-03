import pool from '../config/db.js';

export const getAllPosts = async () => {
  const result = await pool.query(
    `SELECT p.id, p.url_imagen, p.descripcion, p.likes, p.fecha_creacion,
            u.id AS usuario_id, u.nombre_usuario, u.foto_perfil
     FROM publicaciones p
     JOIN usuarios u ON u.id = p.usuario_id
     ORDER BY p.fecha_creacion DESC`
  );
  return result.rows;
};

export const createPost = async ({ usuarioId, urlImagen, descripcion }) => {
  const result = await pool.query(
    `INSERT INTO publicaciones (usuario_id, url_imagen, descripcion)
     VALUES ($1, $2, $3)
     RETURNING id, usuario_id, url_imagen, descripcion, likes, fecha_creacion`,
    [usuarioId, urlImagen, descripcion]
  );
  return result.rows[0];
};
