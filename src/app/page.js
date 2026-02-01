'use client'
import { useState } from 'react'
import { Utensils, MapPin, Clock, Truck, Heart, Building, Users } from 'lucide-react'

const MOCK_DONATIONS = [
  { id: 1, donor: 'Whole Foods Market', type: 'Produce', quantity: '50 lbs', expiry: '2 hours', distance: '0.5 mi', status: 'available' },
  { id: 2, donor: 'Local Bakery', type: 'Bread & Pastries', quantity: '30 items', expiry: '4 hours', distance: '1.2 mi', status: 'available' },
  { id: 3, donor: 'Restaurant Milano', type: 'Prepared Meals', quantity: '25 servings', expiry: '3 hours', distance: '0.8 mi', status: 'claimed' },
  { id: 4, donor: 'Grocery Outlet', type: 'Dairy Products', quantity: '20 lbs', expiry: '1 day', distance: '2.1 mi', status: 'available' },
]

const MOCK_SHELTERS = [
  { id: 1, name: 'Hope Community Center', need: 'Any food', capacity: 100, current: 45 },
  { id: 2, name: 'St. Mary\'s Kitchen', need: 'Prepared meals', capacity: 75, current: 60 },
  { id: 3, name: 'Youth Haven', need: 'Fresh produce', capacity: 50, current: 30 },
]

export default function Home() {
  const [donations, setDonations] = useState(MOCK_DONATIONS)
  const [view, setView] = useState('donations')

  const claimDonation = (id) => {
    setDonations(prev => prev.map(d => d.id === id ? { ...d, status: 'claimed' } : d))
  }

  const stats = {
    rescued: 1250,
    meals: 5000,
    co2: 2.5
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-lime-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <Utensils className="text-green-600" />
          Food Rescue
        </h1>
        <p className="text-gray-600 mb-8">Connecting surplus food with shelters in real-time</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600">{stats.rescued} lbs</p>
            <p className="text-sm text-gray-500">Food Rescued This Month</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600">{stats.meals}</p>
            <p className="text-sm text-gray-500">Meals Provided</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600">{stats.co2} tons</p>
            <p className="text-sm text-gray-500">CO₂ Prevented</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView('donations')}
            className={`px-4 py-2 rounded-lg font-medium ${view === 'donations' ? 'bg-green-500 text-white' : 'bg-white text-gray-700'}`}
          >
            <Building className="inline mr-2" size={18} /> Available Donations
          </button>
          <button
            onClick={() => setView('shelters')}
            className={`px-4 py-2 rounded-lg font-medium ${view === 'shelters' ? 'bg-green-500 text-white' : 'bg-white text-gray-700'}`}
          >
            <Users className="inline mr-2" size={18} /> Shelters Nearby
          </button>
        </div>

        {view === 'donations' ? (
          <div className="space-y-4">
            {donations.map((donation) => (
              <div key={donation.id} className={`bg-white rounded-xl p-5 shadow-sm ${donation.status === 'claimed' ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{donation.donor}</h3>
                    <p className="text-green-600 font-medium">{donation.type} - {donation.quantity}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><Clock size={14} /> Expires in {donation.expiry}</span>
                      <span className="flex items-center gap-1"><MapPin size={14} /> {donation.distance}</span>
                    </div>
                  </div>
                  {donation.status === 'available' ? (
                    <button
                      onClick={() => claimDonation(donation.id)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium flex items-center gap-2 hover:bg-green-600"
                    >
                      <Truck size={18} /> Claim
                    </button>
                  ) : (
                    <span className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg">Claimed</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {MOCK_SHELTERS.map((shelter) => (
              <div key={shelter.id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                      <Heart className="text-red-500" size={18} /> {shelter.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Needs: {shelter.need}</p>
                    <div className="mt-2">
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500" style={{ width: `${(shelter.current / shelter.capacity) * 100}%` }} />
                        </div>
                        <span className="text-sm text-gray-500">{shelter.current}/{shelter.capacity} capacity</span>
                      </div>
                    </div>
                  </div>
                  <button className="px-4 py-2 border border-green-500 text-green-600 rounded-lg font-medium hover:bg-green-50">
                    Donate Here
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
