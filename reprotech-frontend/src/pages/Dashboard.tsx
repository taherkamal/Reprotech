import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { 
  UserGroupIcon, 
  BeakerIcon, 
  ArchiveBoxIcon,
  ChartBarIcon 
} from '@heroicons/react/24/outline'

const Dashboard = () => {
  const { data: animalsData } = useQuery({
    queryKey: ['animals'],
    queryFn: async () => {
      const response = await api.get('/v1/animals')
      return response.data
    },
  })

  const stats = [
    {
      name: 'Total Animals',
      value: animalsData?.total || 0,
      icon: UserGroupIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Animals',
      value: animalsData?.items?.filter((a: any) => a.status === 'active')?.length || 0,
      icon: UserGroupIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Laboratory Tests',
      value: '0', // Will be implemented when lab module is connected
      icon: BeakerIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'Biobank Samples',
      value: '0', // Will be implemented when biobank module is connected
      icon: ArchiveBoxIcon,
      color: 'bg-orange-500',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to the Reprotech Veterinary Biotechnology Platform</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.name} className="card">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-md ${item.color}`}>
                <item.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {item.name}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {item.value}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Animals</h3>
          {animalsData?.items?.slice(0, 5).map((animal: any) => (
            <div key={animal.id} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0">
              <div>
                <p className="font-medium text-gray-900">{animal.name}</p>
                <p className="text-sm text-gray-500">{animal.species?.name} • {animal.breed?.name}</p>
              </div>
              <div className="text-sm text-gray-500">
                {animal.primary_internal_number}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="btn-primary w-full">Add New Animal</button>
            <button className="btn-secondary w-full">View Laboratory</button>
            <button className="btn-secondary w-full">Manage Biobank</button>
            <button className="btn-secondary w-full">Generate Reports</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard 
