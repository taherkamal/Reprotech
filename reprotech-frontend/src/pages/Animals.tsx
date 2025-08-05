import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { PlusIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline'
import { AnimalForm } from '../components/forms/AnimalForm'
import { toast } from 'react-hot-toast'

const Animals = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingAnimal, setEditingAnimal] = useState<any>(null)
  const [viewingAnimal, setViewingAnimal] = useState<any>(null)
  const pageSize = 10

  const { data: animalsData, isLoading, refetch } = useQuery({
    queryKey: ['animals', currentPage, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        page_size: pageSize.toString(),
      })
      if (searchTerm) {
        params.append('query', searchTerm)
      }
      const response = await api.get(`/v1/animals?${params}`)
      return response.data
    },
  })

  const animals = animalsData?.items || []
  const total = animalsData?.total || 0
  const totalPages = Math.ceil(total / pageSize)

  const handleAddSuccess = () => {
    setShowAddForm(false)
    refetch()
    toast.success('Animal added successfully!')
  }

  const handleEditSuccess = () => {
    setEditingAnimal(null)
    refetch()
    toast.success('Animal updated successfully!')
  }

  const handleDelete = async (animalId: number) => {
    if (window.confirm('Are you sure you want to delete this animal?')) {
      try {
        await api.delete(`/v1/animals/${animalId}`)
        refetch()
        toast.success('Animal deleted successfully!')
      } catch (error: any) {
        toast.error(error.response?.data?.detail || 'Failed to delete animal')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Animals</h1>
          <p className="text-gray-600">Manage animal records and information</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Animal
        </button>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search animals..."
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-gray-500">
            {total} animals found
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Animal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Species
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Breed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Internal Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {animals.map((animal: any) => (
                    <tr key={animal.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {animal.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {animal.tag_number}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {animal.species?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {animal.breed?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          animal.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {animal.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {animal.primary_internal_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setViewingAnimal(animal)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View Details"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingAnimal(animal)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit Animal"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(animal.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Animal"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, total)} of {total} results
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Animal Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <AnimalForm
              onSuccess={handleAddSuccess}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </div>
      )}

      {/* Edit Animal Modal */}
      {editingAnimal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <AnimalForm
              animal={editingAnimal}
              onSuccess={handleEditSuccess}
              onCancel={() => setEditingAnimal(null)}
            />
          </div>
        </div>
      )}

      {/* View Animal Modal */}
      {viewingAnimal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">Animal Details</h2>
                <button
                  onClick={() => setViewingAnimal(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PlusIcon className="h-6 w-6 transform rotate-45" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Name</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Tag Number</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.tag_number}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Electronic ID</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.electronic_id || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Species</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.species?.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Breed</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.breed?.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Sex</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.sex}</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Status</dt>
                      <dd className="text-sm text-gray-900">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          viewingAnimal.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {viewingAnimal.status}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Internal Number</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.primary_internal_number}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Location</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.location || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Birth Date</dt>
                      <dd className="text-sm text-gray-900">
                        {viewingAnimal.birth_date ? new Date(viewingAnimal.birth_date).toLocaleDateString() : 'N/A'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Age</dt>
                      <dd className="text-sm text-gray-900">
                        {viewingAnimal.age_days ? `${Math.floor(viewingAnimal.age_days / 365)} years` : 'N/A'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Notes</dt>
                      <dd className="text-sm text-gray-900">{viewingAnimal.notes || 'N/A'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={() => setEditingAnimal(viewingAnimal)}
                  className="btn-primary"
                >
                  Edit Animal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Animals 
