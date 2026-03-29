const router = require('express').Router();
const Tema = require('../models/Tema');
const { autenticar, soloAdmin } = require('../middleware/auth');

// Todos los endpoints requieren autenticación
router.use(autenticar);

// GET /api/temas
router.get('/', async (req, res) => {
  try {
    const temas = await Tema.find({ activo: true }).sort('orden').populate('creadoPor', 'nombre');
    res.json(temas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/temas/:id
router.get('/:id', async (req, res) => {
  try {
    const tema = await Tema.findById(req.params.id);
    if (!tema) return res.status(404).json({ error: 'Tema no encontrado' });
    res.json(tema);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/temas
router.post('/', async (req, res) => {
  try {
    const { nombre, descripcion, color, icono, orden, meta } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });
    const tema = await Tema.create({
      nombre, descripcion, color, icono, orden, meta,
      creadoPor: req.usuario._id
    });
    res.status(201).json(tema);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/temas/:id
router.put('/:id', async (req, res) => {
  try {
    const tema = await Tema.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!tema) return res.status(404).json({ error: 'Tema no encontrado' });
    res.json(tema);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/temas/:id  (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const tema = await Tema.findByIdAndUpdate(req.params.id, { activo: false }, { new: true });
    if (!tema) return res.status(404).json({ error: 'Tema no encontrado' });
    res.json({ mensaje: 'Tema eliminado', tema });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/temas/reordenar  — recibe array de { id, orden }
router.put('/accion/reordenar', async (req, res) => {
  try {
    const { orden } = req.body;
    await Promise.all(orden.map(({ id, pos }) =>
      Tema.findByIdAndUpdate(id, { orden: pos })
    ));
    res.json({ mensaje: 'Orden actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
