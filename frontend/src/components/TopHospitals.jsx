import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const TopHospitals = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL
  const [hospitals, setHospitals] = useState([])
  useEffect(() => {
    axios.get(`${backendUrl}/api/hospital/list`)
      .then(({ data }) => { if (data.success) setHospitals((data.hospitals || []).slice(0, 6)) })
      .catch(error => console.error('Could not load top hospitals:', error))
  }, [backendUrl])

  if (!hospitals.length) return null
  return <section className='my-16'>
    <div className='text-center mb-7'>
      <h2 className='text-3xl font-medium text-[#262626]'>Top Hospitals</h2>
      <p className='text-sm text-gray-500 mt-2'>Explore hospitals registered with Appointy</p>
    </div>
    <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-5'>
      {hospitals.map(hospital => <Link to={`/hospitals/${hospital._id}`} key={hospital._id} className='border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white'>
        {hospital.image ? <img src={hospital.image} alt={hospital.name} className='w-full h-44 object-cover' /> : <div className='h-44 bg-blue-50 flex items-center justify-center text-5xl'>🏥</div>}
        <div className='p-4'>
          <h3 className='font-semibold text-lg text-gray-800'>{hospital.name}</h3>
          <p className='text-sm text-gray-500 mt-1'>{hospital.city}, {hospital.state}</p>
          <span className='inline-block mt-3 text-sm text-primary'>View Hospital →</span>
        </div>
      </Link>)}
    </div>
  </section>
}
export default TopHospitals
