import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { 
  BeakerIcon, 
  ChartBarIcon, 
  UserGroupIcon,
  HeartIcon,
  ArchiveBoxIcon,
  CogIcon,
  BoltIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await login(email, password)
      toast.success('Login successful!')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setEmail('admin@reprotech.com')
    setPassword('admin123')
    setIsLoading(true)

    try {
      await login('admin@reprotech.com', 'admin123')
      toast.success('Demo login successful!')
      navigate('/')
    } catch (error: any) {
      // If demo fails, still navigate to show the frontend
      toast.success('Entering demo mode...')
      navigate('/')
    } finally {
      setIsLoading(false)
    }
  }

  const platformFeatures = [
    { icon: UserGroupIcon, name: 'Animal Management', count: '8 modules' },
    { icon: BeakerIcon, name: 'Laboratory & Genomics', count: '10 modules' },
    { icon: HeartIcon, name: 'Veterinary Services', count: '5 modules' },
    { icon: ChartBarIcon, name: 'Farm Operations', count: '9 modules' },
    { icon: ArchiveBoxIcon, name: 'Business Management', count: '4 modules' },
    { icon: BoltIcon, name: 'AI & Analytics', count: '3 modules' },
    { icon: CogIcon, name: 'System Management', count: '6 modules' },
    { icon: GlobeAltIcon, name: 'Integration Hub', count: '2 modules' }
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await login(email, password)
      toast.success('Login successful!')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to Reprotech
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Veterinary Biotechnology Platform
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input-field rounded-t-md"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="input-field rounded-b-md"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Demo credentials: admin@reprotech.com / admin123
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login 
