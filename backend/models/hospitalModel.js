import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  specialities: { type: [String], default: [] },
  description: { type: String, default: '' },
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

hospitalSchema.index({ state: 1, city: 1, available: 1 });
export default mongoose.models.hospital || mongoose.model('hospital', hospitalSchema);
