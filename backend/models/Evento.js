const mongoose = require('mongoose');

const eventoSchema = new mongoose.Schema({
  tema: { type: mongoose.Schema.Types.ObjectId, ref: 'Tema', required: true, index: true },
  fecha: { type: Date, required: true },
  numero: { type: String, trim: true, default: '' },  // nº de referencia libre (ej: "01", "REF-42")
  titulo: { type: String, required: true, trim: true },
  descripcion: { type: String, trim: true, default: '' },
  link: { type: String, trim: true, default: '' },
  tipoLink: { type: String, enum: ['youtube', 'web', 'ninguno'], default: 'ninguno' },
  // Campos extra flexibles — MongoDB documental al máximo
  // Aquí puedes guardar lo que quieras: { autor, etiquetas, adjuntos, ... }
  meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }
}, { timestamps: true });

// Ordenar por fecha por defecto
eventoSchema.index({ tema: 1, fecha: 1 });

// Detectar automáticamente si el link es YouTube
eventoSchema.pre('save', function(next) {
  if (this.link) {
    const esYoutube = /youtube\.com|youtu\.be/.test(this.link);
    this.tipoLink = esYoutube ? 'youtube' : 'web';
  } else {
    this.tipoLink = 'ninguno';
  }
  next();
});

// Helper para extraer ID de video de YouTube
eventoSchema.virtual('youtubeId').get(function() {
  if (this.tipoLink !== 'youtube') return null;
  const match = this.link.match(/(?:v=|youtu\.be\/)([^&\s]+)/);
  return match ? match[1] : null;
});

eventoSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Evento', eventoSchema);
