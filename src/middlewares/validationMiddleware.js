const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegister = (req, res, next) => {
  const { nombre_usuario, nombre_completo, email, password } = req.body;

  if (!nombre_usuario || !nombre_completo || !email || !password) {
    return res.status(400).json({
      error: 'Los campos nombre_usuario, nombre_completo, email y password son obligatorios',
    });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'El email no tiene un formato válido' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Los campos email y password son obligatorios' });
  }

  next();
};

export const validatePost = (req, res, next) => {
  const { url_imagen } = req.body;

  if (!url_imagen || typeof url_imagen !== 'string') {
    return res.status(400).json({ error: 'El campo url_imagen es obligatorio' });
  }

  next();
};
