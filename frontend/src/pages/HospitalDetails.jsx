import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'

const HospitalDetails = () => {
  const { hospitalId } = useParams()
  const backendUrl = import.meta.env.VITE_BACKEND_URL
  const [hospital, setHospital] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadHospital = async () => {
      try {
        setLoading(true)
        const { data } = await axios.get(`${backendUrl}/api/hospital/${hospitalId}`)
        if (!data.success) throw new Error(data.message || 'Could not load hospital')
        setHospital(data.hospital)
        setDoctors(data.doctors || [])
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Could not load hospital')
      } finally {
        setLoading(false)
      }
    }
    loadHospital()
  }, [backendUrl, hospitalId])

  if (loading) return <p className='py-16 text-center text-gray-500'>Loading hospital...</p>
  if (error || !hospital) return <p className='py-16 text-center text-red-500'>{error || 'Hospital not found'}</p>

  return (
    <main className='py-10'>
      <Link to='/hospitals' className='text-primary text-sm'>← Back to hospitals</Link>
      <section className='mt-5 border rounded-xl overflow-hidden bg-white'>
        {hospital.image ? <img src={hospital.image} alt={hospital.name} className='w-full h-64 object-cover' /> : <div className='h-48 bg-blue-50 flex items-center justify-center text-6xl'>🏥</div>}
        <div className='p-6'>
          <h1 className='text-2xl font-semibold text-gray-800'>{hospital.name}</h1>
          <p className='text-gray-600 mt-2'>{hospital.address}, {hospital.city}, {hospital.state}</p>
          <a href={`tel:${hospital.phone}`} className='inline-block mt-3 text-primary'>Call: {hospital.phone}</a>
          {hospital.description && <p className='mt-4 text-gray-600'>{hospital.description}</p>}
          {hospital.specialities?.length > 0 && <p className='mt-3 text-sm text-primary'>{hospital.specialities.join(' · ')}</p>}
        </div>
      </section>

      <section className='mt-10'>
        <h2 className='text-2xl font-semibold text-gray-800'>Doctors at {hospital.name}</h2>
        <p className='text-gray-500 mt-1'>{doctors.length} doctor(s) associated with this hospital</p>
        {doctors.length === 0 ? <p className='mt-6 p-5 bg-gray-50 rounded-lg text-gray-600'>No doctors have been added to this hospital yet.</p> :
          <div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6'>
            {doctors.map(doctor => <article key={doctor._id} className='border rounded-xl overflow-hidden hover:shadow-md'>
              <img src={doctor.image} alt={doctor.name} className='w-full h-52 object-cover bg-blue-50' />
              <div className='p-4'>
                <h3 className='font-semibold text-lg'>{doctor.name}</h3>
                <p className='text-sm text-gray-500'>{doctor.speciality}</p>
                <p className='text-sm text-gray-600 mt-2'>{doctor.degree} · {doctor.experience}</p>
                <p className='text-sm text-gray-700 mt-2'>Consultation fee: ₹{doctor.fees}</p>
                <Link to={`/appointment/${doctor._id}`} className='inline-block mt-4 bg-primary text-white rounded-full px-5 py-2 text-sm'>Book Appointment</Link>
              </div>
            </article>)}
          </div>}
      </section>
    </main>
  )
}
export default HospitalDetails
