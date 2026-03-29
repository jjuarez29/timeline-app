const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { autenticar, soloAdmin } = require('../middleware/auth');

const generarToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/registrar  (solo admins pueden crear usuarios)
router.post('/registrar', autenticar, soloAdmin, async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    if (!nombre || !email || !password)
      return res.status(400).json({ error: 'nombre, email y password son obligatorios' });

    const existe = await Usuario.findOne({ email });
    if (existe) return res.status(409).json({ error: 'El email ya está registrado' });

    const usuario = await Usuario.create({ nombre, email, password, rol });
    res.status(201).json({ usuario, token: generarToken(usuario._id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'email y password requeridos' });

    const usuario = await Usuario.findOne({ email });
    if (!usuario || !usuario.activo)
      return res.status(401).json({ error: 'Credenciales incorrectas' });

    const ok = await usuario.compararPassword(password);
    if (!ok) return res.status(401).json({ error: 'Credenciales incorrectas' });

    res.json({ usuario, token: generarToken(usuario._id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/yo  — devuelve el usuario autenticado
router.get('/yo', autenticar, (req, res) => {
  res.json({ usuario: req.usuario });
});

// POST /api/auth/primer-admin  — crea el primer admin (solo funciona si no hay usuarios)
router.post('/primer-admin', async (req, res) => {
  try {
    const hay = await Usuario.countDocuments();
    if (hay > 0) return res.status(403).json({ error: 'Ya existen usuarios' });
    const { nombre, email, password } = req.body;
    const admin = await Usuario.create({ nombre, email, password, rol: 'admin' });
    res.status(201).json({ usuario: admin, token: generarToken(admin._id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
