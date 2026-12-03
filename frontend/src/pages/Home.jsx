import React from 'react'
import Header from '../components/Header'
import SpecialityMenu from '../components/SpecialityMenu'
import TopDoctors from '../components/TopDoctors'
import TopHospitals from '../components/TopHospitals'
import Banner from '../components/Banner'
import { Link } from 'react-router-dom'


const Home = () => {
  return (
    <div>
      <Header />
      <section className="my-10 rounded-xl bg-blue-50 px-6 py-8 md:px-10 flex flex-col md:flex-row items-center justify-between gap-5">
        <div><h2 className="text-2xl font-semibold text-gray-800">Looking for a hospital?</h2><p className="text-gray-600 mt-2">Explore hospitals by state and city across India.</p></div>
        <Link to="/hospitals" className="bg-primary text-white px-7 py-3 rounded-full">Find Hospitals</Link>
      </section>
      <TopHospitals />
      <SpecialityMenu />
      <TopDoctors />
      <Banner />
    </div>
  )
}

export default Home