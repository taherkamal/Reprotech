import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { PlusIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon, EyeIcon, BeakerIcon } from '@heroicons/react/24/outline'
import { LaboratoryTestForm } from '../components/forms/LaboratoryTestForm'
import { toast } from 'react-hot-toast'

const Laboratory = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTest, setEditingTest] = useState<any>(null)
  const [viewingTest, setViewingTest] = useState<any>(null)
  const pageSize = 10

  const { data: testsData, isLoading, refetch } = useQuery({
    queryKey: ['laboratory-tests', currentPage, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        page_size: pageSize.toString(),
      })
      if (searchTerm) {
        params.append('query', searchTerm)
      }
      const response = await api.get(`/v1/laboratory/tests?${params}`)
      return response.data
    },
  })

  const tests = testsData?.items || []
  const total = testsData?.total || 0
  const totalPages = Math.ceil(total / pageSize)

  const handleAddSuccess = () => {
    setShowAddForm(false)
    refetch()
    toast.success('Laboratory test added successfully!')
  }

  const handleEditSuccess = () => {
    setEditingTest(null)
    refetch()
    toast.success('Laboratory test updated successfully!')
  }

  const handleDelete = async (testId: number) => {
    if (window.confirm('Are you sure you want to delete this test?')) {
      try {
        await api.delete(`/v1/laboratory/tests/${testId}`)
        refetch()
        toast.success('Test deleted successfully!')
      } catch (error: any) {
        toast.error(error.response?.data?.detail || 'Failed to delete test')
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-100 text-red-800'
      case 'HIGH':
        return 'bg-orange-100 text-orange-800'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800'
      case 'LOW':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Laboratory Tests</h1>
          <p className="text-gray-600">Manage laboratory tests and results</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="btn-primary flex items-center"
        >
          <BeakerIcon className="h-5 w-5 mr-2" />
          Add Test
        </button>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tests..."
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-gray-500">
            {total} tests found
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
                      Test
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Animal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Technician
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Test Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tests.map((test: any) => (
                    <tr key={test.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {test.test_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {test.test_type}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {test.animal?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {test.animal?.primary_internal_number || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {test.technician?.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(test.test_status)}`}>
                          {test.test_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(test.priority)}`}>
                          {test.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {test.test_date ? new Date(test.test_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setViewingTest(test)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View Details"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingTest(test)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit Test"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(test.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Test"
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

      {/* Add Test Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <LaboratoryTestForm
              onSuccess={handleAddSuccess}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </div>
      )}

      {/* Edit Test Modal */}
      {editingTest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <LaboratoryTestForm
              test={editingTest}
              onSuccess={handleEditSuccess}
              onCancel={() => setEditingTest(null)}
            />
          </div>
        </div>
      )}

      {/* View Test Modal */}
      {viewingTest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">Test Details</h2>
                <button
                  onClick={() => setViewingTest(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PlusIcon className="h-6 w-6 transform rotate-45" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Test Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Test Name</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.test_name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Test Type</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.test_type}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Status</dt>
                      <dd className="text-sm text-gray-900">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(viewingTest.test_status)}`}>
                          {viewingTest.test_status}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Priority</dt>
                      <dd className="text-sm text-gray-900">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(viewingTest.priority)}`}>
                          {viewingTest.priority}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Test Date</dt>
                      <dd className="text-sm text-gray-900">
                        {viewingTest.test_date ? new Date(viewingTest.test_date).toLocaleDateString() : 'N/A'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Collection Date</dt>
                      <dd className="text-sm text-gray-900">
                        {viewingTest.collection_date ? new Date(viewingTest.collection_date).toLocaleDateString() : 'N/A'}
                      </dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Sample & Results</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Sample ID</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.sample_id || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Sample Type</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.sample_type}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Sample Volume</dt>
                      <dd className="text-sm text-gray-900">
                        {viewingTest.sample_volume} {viewingTest.sample_units}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Interpretation</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.interpretation}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Cost</dt>
                      <dd className="text-sm text-gray-900">${viewingTest.cost || 0}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Billing Status</dt>
                      <dd className="text-sm text-gray-900">{viewingTest.billing_status}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {viewingTest.results_summary && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Results Summary</h3>
                  <p className="text-sm text-gray-700">{viewingTest.results_summary}</p>
                </div>
              )}

              {viewingTest.notes && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Notes</h3>
                  <p className="text-sm text-gray-700">{viewingTest.notes}</p>
                </div>
              )}
              
              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={() => setEditingTest(viewingTest)}
                  className="btn-primary"
                >
                  Edit Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Laboratory 
