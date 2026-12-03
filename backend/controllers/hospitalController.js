
import hospitalModel from '../models/hospitalModel.js';
import doctorModel from '../models/doctorModel.js';
import { v2 as cloudinary } from 'cloudinary';

// Get hospitals
export const listHospitals = async (req, res) => {
  try {
    const { state, city } = req.query;

    const filter = { available: true };

    if (state) filter.state = new RegExp(`^${state.trim()}$`, 'i');
    if (city) filter.city = new RegExp(`^${city.trim()}$`, 'i');

    const hospitals = await hospitalModel.find(filter)
      .sort({ state: 1, city: 1, name: 1 });

    res.json({ success: true, hospitals });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get cities
export const listHospitalCities = async (req, res) => {
  try {
    const { state } = req.query;

    if (!state) {
      return res.json({ success: true, cities: [] });
    }

    const cities = await hospitalModel.distinct('city', {
      state: new RegExp(`^${state.trim()}$`, 'i'),
      available: true
    });

    res.json({
      success: true,
      cities: cities.sort((a, b) => a.localeCompare(b))
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add hospital with Cloudinary image upload
export const addHospital = async (req, res) => {
  try {
    const {
      name,
      state,
      city,
      address,
      phone,
      specialities,
      description
    } = req.body;

    if (![name, state, city, address, phone].every(
      value => String(value || '').trim()
    )) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required hospital details.'
      });
    }

    let imageUrl = '';

    // Upload selected hospital image to Cloudinary
    if (req.file) {
      const imageUpload = await cloudinary.uploader.upload(
        req.file.path,
        { resource_type: 'image' }
      );

      imageUrl = imageUpload.secure_url;
    }

    const hospital = await hospitalModel.create({
      name: name.trim(),
      state: state.trim(),
      city: city.trim(),
      address: address.trim(),
      phone: phone.trim(),
      image: imageUrl,
      description: description || '',
      specialities: Array.isArray(specialities)
        ? specialities
        : String(specialities || '')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
    });

    return res.status(201).json({
      success: true,
      message: 'Hospital added successfully.',
      hospital
    });

  } catch (error) {
    console.error('Add Hospital Error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Hospital upload failed.'
    });
  }
};

// Admin hospital list
export const adminListHospitals = async (_req, res) => {
  try {
    const hospitals = await hospitalModel.find()
      .sort({ createdAt: -1 });

    res.json({ success: true, hospitals });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update hospital availability
export const updateHospitalAvailability = async (req, res) => {
  try {
    const { hospitalId, available } = req.body;

    const hospital = await hospitalModel.findByIdAndUpdate(
      hospitalId,
      { available },
      { new: true }
    );

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found.'
      });
    }

    res.json({
      success: true,
      message: 'Hospital availability updated.',
      hospital
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete hospital
export const deleteHospital = async (req, res) => {
  try {
    const hospital = await hospitalModel.findByIdAndDelete(
      req.body.hospitalId
    );

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found.'
      });
    }

    res.json({ success: true, message: 'Hospital deleted.' });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Hospital details and associated doctors
export const getHospitalDetails = async (req, res) => {
  try {
    const hospital = await hospitalModel.findOne({
      _id: req.params.id,
      available: true
    });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found.'
      });
    }

    const doctors = await doctorModel.find({
      hospitalId: hospital._id,
      isArchived: { $ne: true }
    })
      .select('-password')
      .sort({ name: 1 });

    return res.json({
      success: true,
      hospital,
      doctors
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
