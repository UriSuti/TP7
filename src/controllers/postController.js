import { getAllPosts, createPost } from '../services/postService.js';

export const getPosts = async (req, res) => {
  try {
    const publicaciones = await getAllPosts();
    return res.status(200).json({ publicaciones });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const addPost = async (req, res) => {
  try {
    const { url_imagen, descripcion } = req.body;

    const publicacion = await createPost({
      usuarioId: req.user.id,
      urlImagen: url_imagen,
      descripcion,
    });

    return res.status(201).json({ publicacion });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
