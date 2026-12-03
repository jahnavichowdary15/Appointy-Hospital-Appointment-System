
import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AdminContext } from '../../context/AdminContext';
import { indianStates } from '../../data/indiaLocations';

const HospitalsManager = () => {
  const { backendUrl, aToken } = useContext(AdminContext);

  const [hospitals, setHospitals] = useState([]);
  const [hospitalImage, setHospitalImage] = useState(null);
  const [preview, setPreview] = useState('');

  const [form, setForm] = useState({
    name: '',
    state: '',
    city: '',
    address: '',
    phone: '',
    specialities: '',
    description: ''
  });

  // Image preview
  useEffect(() => {
    if (!hospitalImage) {
      setPreview('');
      return;
    }

    const imageUrl = URL.createObjectURL(hospitalImage);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [hospitalImage]);

  // Load hospitals
  const loadHospitals = async () => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/admin/all-hospitals`,
        { headers: { aToken } }
      );

      if (data.success) {
        setHospitals(data.hospitals);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message
      );
    }
  };

  useEffect(() => {
    if (aToken) loadHospitals();
  }, [aToken, backendUrl]);

  // Form input changes
  const change = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'state' ? { city: '' } : {})
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm({
      name: '',
      state: '',
      city: '',
      address: '',
      phone: '',
      specialities: '',
      description: ''
    });

    setHospitalImage(null);
  };

  // Add hospital
  const submit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (hospitalImage) {
        formData.append('image', hospitalImage);
      }

      const { data } = await axios.post(
        `${backendUrl}/api/admin/add-hospital`,
        formData,
        {
          headers: { aToken }
        }
      );

      if (data.success) {
        toast.success(data.message);
        resetForm();
        loadHospitals();
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      console.error('Hospital upload error:', error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Hospital upload failed'
      );
    }
  };

  // Toggle availability
  const toggle = async (hospital) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/admin/hospital-availability`,
        {
          hospitalId: hospital._id,
          available: !hospital.available
        },
        { headers: { aToken } }
      );

      if (data.success) {
        toast.success(data.message);
        loadHospitals();
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message
      );
    }
  };

  // Delete hospital
  const remove = async (id) => {
    if (!window.confirm('Delete this hospital?')) return;

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/admin/delete-hospital`,
        { hospitalId: id },
        { headers: { aToken } }
      );

      if (data.success) {
        toast.success(data.message);
        loadHospitals();
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message
      );
    }
  };

  return (
    <section className="m-5 w-full max-w-6xl">

      <h1 className="text-xl font-semibold mb-4">
        Manage Hospitals
      </h1>

      <form
        onSubmit={submit}
        className="bg-white border rounded p-5 grid md:grid-cols-2 gap-4 text-sm text-gray-600"
      >

        <h2 className="md:col-span-2 font-medium text-gray-800">
          Add a hospital to DoctorCare
        </h2>

        <input
          name="name"
          value={form.name}
          onChange={change}
          placeholder="Hospital name"
          required
          className="border rounded p-3"
        />

        <input
          name="phone"
          value={form.phone}
          onChange={change}
          placeholder="Contact number"
          required
          className="border rounded p-3"
        />

        <select
          name="state"
          value={form.state}
          onChange={change}
          required
          className="border rounded p-3"
        >
          <option value="">Select state</option>

          {indianStates.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <input
          name="city"
          value={form.city}
          onChange={change}
          placeholder="City"
          required
          disabled={!form.state}
          className="border rounded p-3 disabled:bg-gray-100"
        />

        <input
          name="address"
          value={form.address}
          onChange={change}
          placeholder="Full address"
          required
          className="border rounded p-3 md:col-span-2"
        />

        {/* Hospital image upload */}
        <div className="md:col-span-2">
          <label className="block font-medium mb-2">
            Hospital Photo
          </label>

          <div className="flex flex-col sm:flex-row items-start gap-5">

            {preview ? (
              <img
                src={preview}
                alt="Hospital preview"
                className="w-40 h-32 object-cover rounded-lg border"
              />
            ) : (
              <div className="w-40 h-32 bg-blue-50 rounded-lg border flex items-center justify-center text-5xl">
                🏥
              </div>
            )}

            <div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  if (file.size > 5 * 1024 * 1024) {
                    toast.error('Image must be smaller than 5 MB');
                    e.target.value = '';
                    return;
                  }

                  setHospitalImage(file);
                }}
                className="border rounded p-2 w-full"
              />

              <p className="text-xs text-gray-500 mt-2">
                JPG, PNG or WEBP. Maximum size: 5 MB.
              </p>
            </div>

          </div>
        </div>

        <input
          name="specialities"
          value={form.specialities}
          onChange={change}
          placeholder="Specialities, comma separated"
          className="border rounded p-3 md:col-span-2"
        />

        <textarea
          name="description"
          value={form.description}
          onChange={change}
          placeholder="Short description (optional)"
          className="border rounded p-3 md:col-span-2"
          rows="3"
        />

        <button
          type="submit"
          className="bg-primary text-white rounded py-3 px-6 md:col-span-2"
        >
          Add Hospital
        </button>

      </form>

      {/* Registered hospitals */}
      <h2 className="font-medium mt-8 mb-3">
        Registered hospitals ({hospitals.length})
      </h2>

      <div className="bg-white border rounded overflow-x-auto">

        <table className="w-full text-sm text-left">

          <thead className="bg-gray-50">
            <tr>
              <th className="p-3">Hospital</th>
              <th className="p-3">Location</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {hospitals.map(h => (
              <tr key={h._id} className="border-t">

                <td className="p-3">
                  <div className="flex items-center gap-3">

                    {h.image ? (
                      <img
                        src={h.image}
                        alt={h.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-blue-50 rounded flex items-center justify-center">
                        🏥
                      </div>
                    )}

                    <span className="font-medium">{h.name}</span>

                  </div>
                </td>

                <td className="p-3">
                  {h.city}, {h.state}
                </td>

                <td className="p-3">{h.phone}</td>

                <td className="p-3">
                  {h.available ? 'Available' : 'Hidden'}
                </td>

                <td className="p-3 whitespace-nowrap">

                  <button
                    type="button"
                    onClick={() => toggle(h)}
                    className="text-primary mr-3"
                  >
                    {h.available ? 'Hide' : 'Show'}
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(h._id)}
                    className="text-red-500"
                  >
                    Delete
                  </button>

                </td>

              </tr>
            ))}

            {hospitals.length === 0 && (
              <tr>
                <td className="p-4 text-gray-500" colSpan="5">
                  No hospitals added yet.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>

    </section>
  );
};

export default HospitalsManager;
