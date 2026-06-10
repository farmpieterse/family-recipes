import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useRatings } from '../hooks/useRatings'
import StarRating from '../components/ui/StarRating'

export default function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState(null)
  const [ingredients, setIngredients] = useState([])
  const [steps, setSteps] = useState([])
  const [presentation, setPresentation] = useState(null)
  const [loading, setLoading] = useState(true)
  const { userRating, averageRating, totalRatings, submitRating } = useRatings(id)
  const [photos, setPhotos] = useState([])

  useEffect(() => {
    const fetchAll = async () => {
      const { data: rec } = await supabase
        .from('recipes')
        .select(`
          *,
          meal_category:categories!recipes_meal_category_id_fkey(id, name),
          ingredient_category:categories!recipes_ingredient_category_id_fkey(id, name)
        `)
        .eq('id', id)
        .single()
      setRecipe(rec)

    const { data: imgs } = await supabase
        .from('recipe_photos')
        .select('*')
        .eq('recipe_id', id)
      setPhotos(imgs || [])

    const { data: ings } = await supabase
        .from('ingredients')
        .select('*')
        .eq('recipe_id', id)
        .order('sort_order')
      setIngredients(ings || [])

      const { data: stps } = await supabase
        .from('steps')
        .select('*')
        .eq('recipe_id', id)
        .order('step_number')
      setSteps(stps || [])

      const { data: pres } = await supabase
        .from('presentation')
        .select('*')
        .eq('recipe_id', id)
        .single()
      setPresentation(pres)

      setLoading(false)
    }
    fetchAll()
  }, [id])

  if (loading) return <div className="p-8 text-center">Loading recipe...</div>
  if (!recipe) return <div className="p-8 text-center text-red-500">Recipe not found</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => navigate('/recipes')} className="text-gray-500 hover:text-gray-700">
            ← Back to Recipes
          </button>
          <button
            onClick={() => navigate(`/recipes/${id}/edit`)}
            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition text-sm"
          >
            Edit Recipe
          </button>
        </div>

        {/* Title & Meta */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{recipe.title}</h1>

          <div className="flex gap-2 mb-3 flex-wrap">
            {recipe.meal_category && (
              <span className="bg-orange-100 text-orange-600 text-sm px-3 py-1 rounded-full">
                {recipe.meal_category.name}
              </span>
            )}
            {recipe.ingredient_category && (
              <span className="bg-green-100 text-green-600 text-sm px-3 py-1 rounded-full">
                {recipe.ingredient_category.name}
              </span>
            )}
          </div>

          {recipe.loaded_by_name && (
            <p className="text-sm text-gray-400 mb-3">👤 Added by: <span className="text-gray-600 font-medium">{recipe.loaded_by_name}</span></p>
          )}

          {recipe.description && (
            <p className="text-gray-600">{recipe.description}</p>
          )}
        </div>

        {/* Title & Meta */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          ... title content ...
        </div>

        {/* Photos - ADD HERE */}
        {photos.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">📷 Photos</h2>
            <div className="flex gap-4 flex-wrap">
              {photos.map(photo => (
                <img
                  key={photo.id}
                  src={photo.storage_path}
                  alt="Recipe"
                  className="w-48 h-48 object-cover rounded-lg shadow-sm"
                />
              ))}
            </div>
          </div>
        )}

        {/* Ratings */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          ... ratings content ...
        </div>
        {/* Ratings */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">⭐ Ratings</h2>
          <div className="flex flex-col gap-4">

            {/* Average */}
            <div className="flex items-center gap-3">
              <StarRating rating={Math.round(averageRating)} readonly size="lg" />
              <div>
                <span className="text-2xl font-bold text-gray-800">{averageRating || 0}</span>
                <span className="text-gray-400 text-sm ml-1">/ 5</span>
                <p className="text-gray-400 text-xs">{totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'}</p>
              </div>
            </div>

            {/* User rating */}
            <div className="border-t pt-4">
              <p className="text-sm text-gray-500 mb-2">Your rating:</p>
              <StarRating
                rating={userRating}
                onRate={submitRating}
                size="md"
              />
              {userRating > 0 && (
                <p className="text-xs text-gray-400 mt-1">Click a star to update your rating</p>
              )}
            </div>
          </div>
        </div>

        {/* History */}
        {recipe.history && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">📖 History</h2>
            <p className="text-gray-600">{recipe.history}</p>
          </div>
        )}

        {/* Ingredients */}
        {ingredients.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">🛒 Ingredients</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b">
                  <th className="pb-2">Ingredient</th>
                  <th className="pb-2">Quantity</th>
                  <th className="pb-2">Unit</th>
                </tr>
              </thead>
              <tbody>
                {ingredients.map((ing) => (
                  <tr key={ing.id} className="border-b last:border-0">
                    <td className="py-2 text-gray-700">{ing.name}</td>
                    <td className="py-2 text-gray-600">{ing.quantity || '-'}</td>
                    <td className="py-2 text-gray-600">{ing.unit || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Steps */}
        {steps.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">👨‍🍳 Preparation Steps</h2>
            {steps.map((step) => (
              <div key={step.id} className="mb-4 flex gap-4">
                <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">
                  {step.step_number}
                </div>
                <div>
                  <p className="text-gray-700">{step.instruction}</p>
                  {step.tip && (
                    <p className="text-orange-500 text-sm mt-1">💡 Tip: {step.tip}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Presentation */}
        {presentation?.idea && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">🍽️ Presentation Ideas</h2>
            <p className="text-gray-600">{presentation.idea}</p>
          </div>
        )}

        {/* Footer */}
        <div className="flex gap-4 mt-4">
          <button
            onClick={() => navigate('/recipes')}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition"
          >
            ← All Recipes
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-orange-50 text-orange-500 py-3 rounded-lg hover:bg-orange-100 transition"
          >
            🏠 Home
          </button>
        </div>

      </div>
    </div>
  )
}