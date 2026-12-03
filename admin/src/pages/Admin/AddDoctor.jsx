import React, { useContext, useEffect, useState } from 'react'
import { assets } from '../../assets/assets'
import { toast } from 'react-toastify'
import axios from 'axios'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'

const AddDoctor = () => {

  const [docImg, setDocImg] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [experience, setExperience] = useState('1 Year')
  const [fees, setFees] = useState('')
  const [about, setAbout] = useState('')
  const [speciality, setSpeciality] = useState('General physician')
  const [degree, setDegree] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [hospitalId, setHospitalId] = useState('')
  const [hospitals, setHospitals] = useState([])

  const { backendUrl } = useContext(AdminContext)
  const { aToken } = useContext(AdminContext)

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/admin/all-hospitals`, { headers: { aToken } })
        if (data.success) setHospitals(data.hospitals.filter(hospital => hospital.available))
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load hospitals')
      }
    }
    if (aToken) fetchHospitals()
  }, [backendUrl, aToken])

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    try {
      if (!hospitalId) {
        return toast.error('Please select the hospital where this doctor works')
      }
      if (!docImg) {
        return toast.error('Image Not Selected');
      }

      const formData = new FormData();

      formData.append('image', docImg);
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('experience', experience);
      formData.append('fees', Number(fees));
      formData.append('about', about);
      formData.append('speciality', speciality);
      formData.append('degree', degree);
      formData.append('hospitalId', hospitalId);
      formData.append('address', JSON.stringify({ line1: address1, line2: address2 }));

      // Debugging FormData (optional, can remove later)
      formData.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });

      const response = await axios.post(`${backendUrl}/api/admin/add-doctor`, formData, {
        headers: { aToken}  })
      const data= response.data;
      if (data.success) {
                toast.success(data.message)
                setDocImg(false)
                setName('')
                setPassword('')
                setEmail('')
                setAddress1('')
                setAddress2('')
                setDegree('')
                setAbout('')
                setFees('')
                setHospitalId('')
            } else {
                toast.error(data.message)
            }

    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error);
    }
  }


  return (
    <form onSubmit={onSubmitHandler} className='m-5 w-full'>

      <p className='mb-3 text-lg font-medium'>Add Doctor</p>

      <div className='bg-white px-8 py-8 border rounded w-full max-w-4xl max-h-[80vh] overflow-y-scroll'>
        <div className='flex items-center gap-4 mb-8 text-gray-500'>
          <label htmlFor="doc-img">
            <img className='w-16 bg-gray-100 rounded-full cursor-pointer' src={docImg ? URL.createObjectURL(docImg) : assets.upload_area} alt="" />
          </label>
          <input onChange={(e) => setDocImg(e.target.files[0])} type="file" name="" id="doc-img" hidden />
          <p>Upload doctor <br /> picture</p>
        </div>

        <div className='flex flex-col lg:flex-row items-start gap-10 text-gray-600'>

          <div className='w-full lg:flex-1 flex flex-col gap-4'>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Your name</p>
              <input onChange={e => setName(e.target.value)} value={name} className='border rounded px-3 py-2' type="text" placeholder='Name' required />
            </div>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Doctor Email</p>
              <input onChange={e => setEmail(e.target.value)} value={email} className='border rounded px-3 py-2' type="email" placeholder='Email' required />
            </div>


            <div className='flex-1 flex flex-col gap-1'>
              <p>Set Password</p>
              <input onChange={e => setPassword(e.target.value)} value={password} className='border rounded px-3 py-2' type="password" placeholder='Password' required />
            </div>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Experience</p>
              <select onChange={e => setExperience(e.target.value)} value={experience} className='border rounded px-2 py-2' >
                <option value="1 Year">1 Year</option>
                <option value="2 Year">2 Years</option>
                <option value="3 Year">3 Years</option>
                <option value="4 Year">4 Years</option>
                <option value="5 Year">5 Years</option>
                <option value="6 Year">6 Years</option>
                <option value="8 Year">8 Years</option>
                <option value="9 Year">9 Years</option>
                <option value="10 Year">10+ Years</option>
              </select>
            </div>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Fees</p>
              <input onChange={e => setFees(e.target.value)} value={fees} className='border rounded px-3 py-2' type="number" placeholder='Doctor fees' required />
            </div>

          </div>

          <div className='w-full lg:flex-1 flex flex-col gap-4'>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Speciality</p>
              <select onChange={e => setSpeciality(e.target.value)} value={speciality} className='border rounded px-2 py-2'>
               
<option value="General physician">General physician</option>
<option value="Gynecologist">Gynecologist</option>
<option value="Dermatologist">Dermatologist</option>
<option value="Pediatricians">Pediatricians</option>
<option value="Neurologist">Neurologist</option>
<option value="Gastroenterologist">Gastroenterologist</option>
<option value="Cardiologist">Cardiologist</option>
<option value="Orthopedist">Orthopedist</option>
<option value="ENT Specialist">ENT Specialist</option>
<option value="Ophthalmologist">Ophthalmologist</option>
<option value="Psychiatrist">Psychiatrist</option>
<option value="Dentist">Dentist</option>
<option value="Urologist">Urologist</option>
<option value="Endocrinologist">Endocrinologist</option>
<option value="Oncologist">Oncologist</option>
<option value="Pulmonologist">Pulmonologist</option>
<option value="Nephrologist">Nephrologist</option>
<option value="Rheumatologist">Rheumatologist</option>
<option value="Hematologist">Hematologist</option>
<option value="General Surgeon">General Surgeon</option>
<option value="Neurosurgeon">Neurosurgeon</option>
<option value="Cardiothoracic Surgeon">Cardiothoracic Surgeon</option>
<option value="Physiotherapist">Physiotherapist</option>
<option value="Radiologist">Radiologist</option>
<option value="Anesthesiologist">Anesthesiologist</option>

              </select>
            </div>


            <div className='flex-1 flex flex-col gap-1'>
              <p>Hospital</p>
              <select value={hospitalId} onChange={e => setHospitalId(e.target.value)} className='border rounded px-3 py-2' required>
                <option value=''>Select hospital</option>
                {hospitals.map(hospital => <option key={hospital._id} value={hospital._id}>{hospital.name} — {hospital.city}, {hospital.state}</option>)}
              </select>
              {hospitals.length === 0 && <p className='text-xs text-red-500'>No active hospitals found. Add a hospital first in Hospitals.</p>}
            </div>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Degree</p>
              <input onChange={e => setDegree(e.target.value)} value={degree} className='border rounded px-3 py-2' type="text" placeholder='Degree' required />
            </div>

            <div className='flex-1 flex flex-col gap-1'>
              <p>Address</p>
              <input onChange={e => setAddress1(e.target.value)} value={address1} className='border rounded px-3 py-2' type="text" placeholder='Address 1' required />
              <input onChange={e => setAddress2(e.target.value)} value={address2} className='border rounded px-3 py-2' type="text" placeholder='Address 2' required />
            </div>

          </div>

        </div>

        <div>
          <p className='mt-4 mb-2'>About Doctor</p>
          <textarea onChange={e => setAbout(e.target.value)} value={about} className='w-full px-4 pt-2 border rounded' rows={5} placeholder='write about doctor'></textarea>
        </div>

        <button type='submit' className='bg-primary px-10 py-3 mt-4 text-white rounded-full'>Add doctor</button>

      </div>


    </form>
  )
}

export default AddDoctor