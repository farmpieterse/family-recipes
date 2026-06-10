import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-orange-500">🍽️ Family Recipes</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">👤 {profile?.display_name || user?.email}</span>
            <button
              onClick={signOut}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div
            onClick={() => navigate('/recipes')}
            className="bg-white rounded-xl shadow-sm p-8 text-center cursor-pointer hover:shadow-md transition"
          >
            <div className="text-5xl mb-4">📖</div>
            <h2 className="text-xl font-semibold text-gray-800">View Recipes</h2>
            <p className="text-gray-500 text-sm mt-2">Browse all family recipes</p>
          </div>
          <div
            onClick={() => navigate('/recipes/new')}
            className="bg-white rounded-xl shadow-sm p-8 text-center cursor-pointer hover:shadow-md transition"
          >
            <div className="text-5xl mb-4">➕</div>
            <h2 className="text-xl font-semibold text-gray-800">Add Recipe</h2>
            <p className="text-gray-500 text-sm mt-2">Share a new family recipe</p>
          </div>
        </div>
      </div>
    </div>
  )
}