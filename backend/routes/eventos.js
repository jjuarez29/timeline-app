const router = require('express').Router();
const Evento = require('../models/Evento');
const { autenticar } = require('../middleware/auth');

router.use(autenticar);

// GET /api/eventos?tema=ID  — lista eventos de un tema
router.get('/', async (req, res) => {
  try {
    const filtro = {};
    if (req.query.tema) filtro.tema = req.query.tema;
    const eventos = await Evento.find(filtro)
      .sort({ fecha: 1 })
      .populate('creadoPor', 'nombre');
    res.json(eventos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/eventos/:id
router.get('/:id', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id).populate('creadoPor', 'nombre');
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json(evento);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/eventos
router.post('/', async (req, res) => {
  try {
    const { tema, fecha, numero, titulo, descripcion, link, meta } = req.body;
    if (!tema || !fecha || !titulo)
      return res.status(400).json({ error: 'tema, fecha y título son obligatorios' });
    const evento = await Evento.create({
      tema, fecha, numero, titulo, descripcion, link, meta,
      creadoPor: req.usuario._id
    });
    res.status(201).json(evento);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/eventos/:id
router.put('/:id', async (req, res) => {
  try {
    const evento = await Evento.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json(evento);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/eventos/:id
router.delete('/:id', async (req, res) => {
  try {
    const evento = await Evento.findByIdAndDelete(req.params.id);
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json({ mensaje: 'Evento eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
