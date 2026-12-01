
import React, { useContext, useState } from 'react'
import axios from 'axios'
import { DoctorContext } from '../context/DoctorContext'
import { AdminContext } from '../context/AdminContext'
import { toast } from 'react-toastify'
import { useTheme } from '../context/ThemeContext';

const Login = () => {

  const [state, setState] = useState('Admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { theme, toggleTheme } = useTheme();

  const backendUrl = (
    import.meta.env.VITE_BACKEND_URL || ''
  ).replace(/\/+$/, '')

  const { setDToken } = useContext(DoctorContext)
  const { setAToken } = useContext(AdminContext)

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    if (loading) return

    if (!backendUrl) {
      toast.error('Backend URL is not configured. Check admin/.env')
      return
    }
  
    const loginRole = state
    setLoading(true)

    try {

      const endpoint =
        loginRole === 'Admin'
          ? '/api/admin/login'
          : '/api/doctor/login'

      const { data } = await axios.post(
        `${backendUrl}${endpoint}`,
        {
          email: email.trim(),
          password
        }
      )

      if (data.success && data.token) {

        if (loginRole === 'Admin') {
          setAToken(data.token)
          localStorage.setItem('aToken', data.token)
        } else {
          setDToken(data.token)
          localStorage.setItem('dToken', data.token)
        }

        toast.success(`${loginRole} login successful!`)

      } else {
        toast.error(data.message || 'Invalid login credentials')
      }

    } catch (error) {

      console.error(
        `${loginRole} Login Error:`,
        error.response?.data || error
      )

      if (error.response) {

        if (error.response.status === 404) {
          toast.error('Login API not found. Please check the backend route.')
        } else {
          toast.error(
            error.response.data?.message ||
            'Login failed. Please check your credentials.'
          )
        }

      } else if (error.request) {

        toast.error('Cannot connect to backend. Check your server.')

      } else {

        toast.error(error.message || 'Something went wrong.')

      }

    } finally {
      setLoading(false)
    }
  }

  const toggleLogin = () => {
    setState(state === 'Admin' ? 'Doctor' : 'Admin')
    setEmail('')
    setPassword('')
  }

 return (
  <>
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle dark and light theme"
      className="fixed top-5 right-5 z-50 border border-gray-300 dark:border-gray-600 rounded-full px-4 py-2 text-sm"
    >
      {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </button>

    <form
      onSubmit={onSubmitHandler}
      className='min-h-[80vh] flex items-center'
    >

      <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>

        <p className='text-2xl font-semibold m-auto'>
          <span className='text-primary'>{state}</span> Login
        </p>

        <div className='w-full'>
          <p>Email</p>

          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            className='border border-[#DADADA] rounded w-full p-2 mt-1'
            type='email'
            placeholder='Enter your email'
            autoComplete='username'
            required
            disabled={loading}
          />
        </div>

        <div className='w-full'>
          <p>Password</p>

          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            className='border border-[#DADADA] rounded w-full p-2 mt-1'
            type='password'
            placeholder='Enter your password'
            autoComplete='current-password'
            required
            disabled={loading}
          />
        </div>

        <button
          type='submit'
          disabled={loading}
          className='bg-primary text-white w-full py-2 rounded-md text-base disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {loading ? 'Please wait...' : 'Login'}
        </button>

        {
          state === 'Admin'
            ?
            <p>
              Doctor Login?
              {' '}
              <span
                onClick={toggleLogin}
                className='text-primary underline cursor-pointer'
              >
                Click here
              </span>
            </p>
            :
            <p>
              Admin Login?
              {' '}
              <span
                onClick={toggleLogin}
                className='text-primary underline cursor-pointer'
              >
                Click here
              </span>
            </p>
        }

      </div>

        </form>
  </>
  )
}

export default Login
