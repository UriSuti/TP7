import { getUserProfileById, updateUserProfile } from '../services/userService.js';

export const getProfile = async (req, res) => {
  try {
    const usuario = await getUserProfileById(req.user.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.status(200).json({ usuario });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { nombre_completo, biografia, foto_perfil } = req.body;

    const usuario = await updateUserProfile(req.user.id, {
      nombreCompleto: nombre_completo,
      biografia,
      fotoPerfil: foto_perfil,
    });

    return res.status(200).json({ usuario });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
