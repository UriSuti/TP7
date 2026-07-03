import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByEmailOrUsername, findUserByEmail, createUser } from '../services/authService.js';

export const register = async (req, res) => {
  try {
    const { nombre_usuario, nombre_completo, email, password } = req.body;

    const existingUser = await findUserByEmailOrUsername(email, nombre_usuario);
    if (existingUser) {
      return res.status(400).json({ error: 'El email o el nombre de usuario ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const usuario = await createUser({
      nombreUsuario: nombre_usuario,
      nombreCompleto: nombre_completo,
      email,
      hashedPassword,
    });

    return res.status(201).json({ usuario });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await findUserByEmail(email);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const passwordMatch = await bcrypt.compare(password, usuario.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, nombre_usuario: usuario.nombre_usuario, email: usuario.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
    );

    return res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nombre_usuario: usuario.nombre_usuario,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        foto_perfil: usuario.foto_perfil,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
