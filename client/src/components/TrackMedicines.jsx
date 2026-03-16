import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '../hooks/useTranslation'

const TrackMedicines = () => {
  const { t } = useTranslation()
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const user = localStorage.getItem('user')
    if (!user) {
      navigate('/signin')
      return
    }

    fetchMedicines()
  }, [navigate])

  const fetchMedicines = async () => {
    const token = localStorage.getItem('token')
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/medicines/my-medicines`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        // Sort by endDate from newest to oldest
        const sortedMedicines = (data.medicines || []).sort((a, b) => 
          new Date(b.endDate) - new Date(a.endDate)
        )
        setMedicines(sortedMedicines)
      } else {
        setError(data.message || 'Failed to fetch medicines')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (medicineId) => {
    if (!window.confirm('Are you sure you want to delete this medicine entry?')) {
      return
    }

    const token = localStorage.getItem('token')
    setDeleteLoading(medicineId)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/medicines/${medicineId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setMedicines(medicines.filter(med => med._id !== medicineId))
      } else {
        setError(data.message || 'Failed to delete medicine')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setDeleteLoading(null)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const isActive = (startDate, endDate) => {
    const today = new Date()
    const start = new Date(startDate)
    const end = new Date(endDate)
    return today >= start && today <= end
  }

  const isExpired = (endDate) => {
    const today = new Date()
    const end = new Date(endDate)
    return today > end
  }

  const isUpcoming = (startDate) => {
    const today = new Date()
    const start = new Date(startDate)
    return today < start
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('Loading medicines...')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t('Track Medicines')}</h1>
          <p className="mt-2 text-gray-600">{t('View and manage all your prescribed medicines')}</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {medicines.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('No Medicines Yet')}</h3>
            <p className="text-gray-500">{t('Your prescribed medicines will appear here once they are added by your healthcare provider.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicines.map((medicine) => (
              <div 
                key={medicine._id} 
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative group border border-gray-200"
              >
                {/* Status Badge */}
                <div className="absolute top-4 right-4 z-10">
                  {isActive(medicine.startDate, medicine.endDate) && (
                    <span className="px-3 py-1 bg-black text-white text-xs font-bold rounded-full shadow-lg">
                      {t('Active')}
                    </span>
                  )}
                  {isExpired(medicine.endDate) && (
                    <span className="px-3 py-1 bg-gray-400 text-white text-xs font-bold rounded-full shadow-lg">
                      {t('Expired')}
                    </span>
                  )}
                  {isUpcoming(medicine.startDate) && (
                    <span className="px-3 py-1 bg-gray-600 text-white text-xs font-bold rounded-full shadow-lg">
                      {t('Upcoming')}
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="relative h-64 bg-cover bg-center p-6 flex flex-col justify-between" 
                     style={{
                       backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0.7), rgba(255,255,255,0.9)), 
                       url('data:image/svg+xml,%3Csvg width="100" height="100" xmlns="http://www.w3.org/2000/svg"%3E%3Cdefs%3E%3Cpattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"%3E%3Cpath d="M 20 0 L 0 0 0 20" fill="none" stroke="black" stroke-width="0.5" opacity="0.1"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width="100" height="100" fill="url(%23grid)"/%3E%3C/svg%3E')`
                     }}>
                  
                  {/* Medicine Name */}
                  <div>
                    <h3 className="text-2xl font-bold text-black mb-2 line-clamp-2">
                      {medicine.medicineName}
                    </h3>
                    <p className="text-gray-700 text-sm font-medium">
                      {t('Qty')}: {medicine.quantity}
                    </p>
                  </div>

                  {/* Bottom Info */}
                  <div>
                    {medicine.prescribedBy && (
                      <p className="text-gray-700 text-xs font-medium mb-3">
                        Dr. {medicine.prescribedBy.name}
                      </p>
                    )}
                    <div className="text-gray-700 text-xs mb-3">
                      {formatDate(medicine.startDate)} - {formatDate(medicine.endDate)}
                    </div>
                    
                    {/* Timing badges */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {medicine.timing.beforeBreakfast && (
                        <span className="px-2 py-0.5 bg-black text-white text-xs rounded font-semibold">BB</span>
                      )}
                      {medicine.timing.afterBreakfast && (
                        <span className="px-2 py-0.5 bg-gray-700 text-white text-xs rounded font-semibold">AB</span>
                      )}
                      {medicine.timing.beforeLunch && (
                        <span className="px-2 py-0.5 bg-black text-white text-xs rounded font-semibold">BL</span>
                      )}
                      {medicine.timing.afterLunch && (
                        <span className="px-2 py-0.5 bg-gray-700 text-white text-xs rounded font-semibold">AL</span>
                      )}
                      {medicine.timing.beforeDinner && (
                        <span className="px-2 py-0.5 bg-black text-white text-xs rounded font-semibold">BD</span>
                      )}
                      {medicine.timing.afterDinner && (
                        <span className="px-2 py-0.5 bg-gray-700 text-white text-xs rounded font-semibold">AD</span>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(medicine._id)}
                      disabled={deleteLoading === medicine._id}
                      className="w-full px-3 py-2 bg-white text-black border-2 border-black text-sm font-semibold rounded-lg hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                    >
                      {deleteLoading === medicine._id ? t('Deleting...') : t('Delete')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TrackMedicines
