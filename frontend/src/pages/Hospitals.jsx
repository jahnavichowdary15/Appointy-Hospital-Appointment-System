
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { indianStates } from '../data/indiaLocations';
import { Link } from 'react-router-dom';

const Hospitals = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Load cities whenever the selected state changes
  useEffect(() => {
    setCity('');
    setCities([]);
    setHospitals([]);
    setSearched(false);

    if (!state) return;

    axios
      .get(`${backendUrl}/api/hospital/cities`, {
        params: { state }
      })
      .then(({ data }) => {
        setCities(data.success ? data.cities : []);
      })
      .catch(error => {
        console.error('Could not load hospital cities:', error);
        setCities([]);
      });
  }, [state, backendUrl]);

  // Search hospitals
  const searchHospitals = async (event) => {
    event.preventDefault();

    if (!state || !city) return;

    setLoading(true);
    setSearched(true);
    setHospitals([]);

    try {
      const { data } = await axios.get(
        `${backendUrl}/api/hospital/list`,
        {
          params: { state, city }
        }
      );

      setHospitals(
        data.success ? data.hospitals : []
      );
    } catch (error) {
      console.error('Hospital search failed:', error);
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="py-10 min-h-[60vh]">

      {/* Page heading */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-3xl font-semibold text-gray-800">
          Find Hospitals Across India
        </p>

        <p className="text-gray-500 mt-3">
          Choose a state and city to discover hospitals registered with DoctorCare.
        </p>
      </div>

      {/* Hospital search form */}
      <form
        onSubmit={searchHospitals}
        className="max-w-4xl mx-auto bg-white border rounded-xl shadow-sm p-5 md:p-7 grid md:grid-cols-3 gap-4"
      >

        <label className="text-sm text-gray-600">
          Country

          <input
            value="India"
            readOnly
            className="mt-2 w-full border rounded-lg p-3 bg-gray-50 text-gray-700"
          />
        </label>

        <label className="text-sm text-gray-600">
          State

          <select
            required
            value={state}
            onChange={e => setState(e.target.value)}
            className="mt-2 w-full border rounded-lg p-3 bg-white"
          >
            <option value="">Select state</option>

            {indianStates.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-gray-600">
          City

          <select
            required
            value={city}
            onChange={e => setCity(e.target.value)}
            disabled={!state || cities.length === 0}
            className="mt-2 w-full border rounded-lg p-3 bg-white disabled:bg-gray-100"
          >
            <option value="">
              {!state
                ? 'Select state first'
                : cities.length
                  ? 'Select city'
                  : 'No registered cities yet'}
            </option>

            {cities.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={loading || !state || !city}
          className="md:col-span-3 bg-primary text-white rounded-lg py-3 font-medium hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search Hospitals'}
        </button>

      </form>

      {/* Loading */}
      {loading && (
        <p className="text-center mt-8 text-gray-500">
          Searching hospitals...
        </p>
      )}

      {/* No hospitals found */}
      {!loading && searched && hospitals.length === 0 && (
        <div className="text-center mt-10">
          <p className="font-semibold text-gray-700">
            No hospitals found in {city}, {state}.
          </p>

          <p className="text-sm text-gray-500 mt-2">
            Please try another city or check back later.
          </p>
        </div>
      )}

      {/* Hospital results */}
      {!loading && hospitals.length > 0 && (
        <section className="mt-10">

          <h2 className="text-xl font-semibold mb-5">
            Hospitals in {city}, {state}{' '}

            <span className="text-sm font-normal text-gray-500">
              ({hospitals.length} found)
            </span>
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {hospitals.map(hospital => (

              <Link
                key={hospital._id}
                to={`/hospitals/${hospital._id}`}
                className="block border rounded-xl overflow-hidden bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer"
              >

                {/* Hospital image */}
                {hospital.image ? (
                  <img
                    src={hospital.image}
                    alt={hospital.name}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="h-44 bg-blue-50 flex items-center justify-center text-5xl">
                    🏥
                  </div>
                )}

                {/* Hospital details */}
                <div className="p-5">

                  <h3 className="font-semibold text-lg text-gray-800">
                    {hospital.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    {hospital.address}
                  </p>

                  <p className="text-sm text-gray-600 mt-2">
                    {hospital.city}, {hospital.state}
                  </p>

                  {hospital.specialities?.length > 0 && (
                    <p className="text-sm text-primary mt-3">
                      {hospital.specialities.join(' · ')}
                    </p>
                  )}

                  <p className="text-sm text-primary font-medium mt-4">
                    View Hospital & Doctors →
                  </p>

                  {hospital.phone && (
                    <p className="text-sm text-gray-500 mt-2">
                      Phone: {hospital.phone}
                    </p>
                  )}

                </div>

              </Link>

            ))}

          </div>
        </section>
      )}

    </main>
  );
};

export default Hospitals;
