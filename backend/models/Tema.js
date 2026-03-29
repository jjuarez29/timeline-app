const mongoose = require('mongoose');

const temaSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  descripcion: { type: String, trim: true, default: '' },
  color: { type: String, default: '#6366f1' },  // color de acento en la UI
  icono: { type: String, default: '📁' },
  orden: { type: Number, default: 0 },
  activo: { type: Boolean, default: true },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  // Campo flexible para metadata extra (documentos, links, etc.)
  meta: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

// Índice para ordenar por posición en la barra lateral
temaSchema.index({ orden: 1 });

module.exports = mongoose.model('Tema', temaSchema);
