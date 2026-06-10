import { useState, useMemo } from 'react'
import { useRecipes } from '../hooks/useRecipes'
import { useNavigate } from 'react-router-dom'
import StarRating from '../components/ui/StarRating'

export default function RecipeList() {
  const { recipes, loading, error, deleteRecipe } = useRecipes()
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [filterMeal, setFilterMeal] = useState('')
  const [filterIngredient, setFilterIngredient] = useState('')
  const navigate = useNavigate()

  // Get unique categories from loaded recipes
  const mealTypes = useMemo(() => {
    const types = recipes
      .filter(r => r.meal_category)
      .map(r => r.meal_category)
    return [...new Map(types.map(t => [t.id, t])).values()]
  }, [recipes])

  const ingredientTypes = useMemo(() => {
    const types = recipes
      .filter(r => r.ingredient_category)
      .map(r => r.ingredient_category)
    return [...new Map(types.map(t => [t.id, t])).values()]
  }, [recipes])

  // Filter and sort
  const filtered = useMemo(() => {
    let result = recipes.filter(r => {
      const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
        (r.loaded_by_name || '').toLowerCase().includes(search.toLowerCase())
      const matchMeal = !filterMeal || r.meal_category_id === filterMeal
      const matchIngredient = !filterIngredient || r.ingredient_category_id === filterIngredient
      return matchSearch && matchMeal && matchIngredient
    })

    switch (sortBy) {
      case 'newest': return [...result].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      case 'oldest': return [...result].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      case 'title': return [...result].sort((a, b) => a.title.localeCompare(b.title))
      case 'person': return [...result].sort((a, b) => (a.loaded_by_name || '').localeCompare(b.loaded_by_name || ''))
      case 'meal': return [...result].sort((a, b) => (a.meal_category?.name || '').localeCompare(b.meal_category?.name || ''))
      case 'ingredient': return [...result].sort((a, b) => (a.ingredient_category?.name || '').localeCompare(b.ingredient_category?.name || ''))
      default: return result
    }
  }, [recipes, search, sortBy, filterMeal, filterIngredient])

  if (loading) return <div className="p-8 text-center">Loading recipes...</div>
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-gray-600">🏠</button>
            <h1 className="text-3xl font-bold text-orange-500">🍽️ All Recipes</h1>
          </div>
          <button
            onClick={() => navigate('/recipes/new')}
            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition"
          >
            + Add Recipe
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-col gap-3">
          <input
            type="text"
            placeholder="Search by recipe name or person..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="title">Sort: Title A-Z</option>
              <option value="person">Sort: Person</option>
              <option value="meal">Sort: Meal Type</option>
              <option value="ingredient">Sort: Ingredient Type</option>
            </select>
            <select
              value={filterMeal}
              onChange={(e) => setFilterMeal(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">All Meal Types</option>
              {mealTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <select
              value={filterIngredient}
              onChange={(e) => setFilterIngredient(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">All Ingredient Types</option>
              {ingredientTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          {(search || filterMeal || filterIngredient) && (
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>{filtered.length} of {recipes.length} recipes</span>
              <button
                onClick={() => { setSearch(''); setFilterMeal(''); setFilterIngredient('') }}
                className="text-orange-500 hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Recipe Grid */}
        {filtered.length === 0 ? (
          <div className="text-center text-gray-500 mt-16">
            <p className="text-xl">No recipes found</p>
            <p className="text-sm mt-2">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(recipe => (
              <div
                key={recipe.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden"
              >
                {/* Photo */}
                {recipe.recipe_photos?.length > 0 ? (
                  <img
                    src={recipe.recipe_photos.find(p => p.is_primary)?.storage_path || recipe.recipe_photos[0].storage_path}
                    alt={recipe.title}
                    className="w-full h-28 object-cover"
                  />
                ) : (
                  <div className="w-full h-28 bg-orange-50 flex items-center justify-center">
                      <span className="text-3xl">🍽️</span>
                  </div>
                )}

                <div className="p-3">
                  <h2 className="text-lg font-semibold text-gray-800 mb-1">{recipe.title}</h2>

                  {recipe.loaded_by_name && (
                    <p className="text-xs text-gray-400 mb-2">👤 {recipe.loaded_by_name}</p>
                  )}

                  <div className="flex gap-2 mb-3 flex-wrap">
                    {recipe.meal_category && (
                      <span className="bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full">
                        {recipe.meal_category.name}
                      </span>
                    )}
                    {recipe.ingredient_category && (
                      <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">
                        {recipe.ingredient_category.name}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <StarRating rating={Math.round(recipe.average_rating)} readonly size="sm" />
                    {recipe.total_ratings > 0 && (
                      <span className="text-xs text-gray-400">
                        {recipe.average_rating} ({recipe.total_ratings})
                      </span>
                    )}
                  </div>

                  {recipe.description && (
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">{recipe.description}</p>
                  )}

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => navigate(`/recipes/${recipe.id}`)}
                      className="flex-1 bg-orange-50 text-orange-500 py-1.5 rounded-lg hover:bg-orange-100 transition text-sm"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/recipes/${recipe.id}/edit`)}
                      className="flex-1 bg-gray-50 text-gray-600 py-1.5 rounded-lg hover:bg-gray-100 transition text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm('Delete this recipe?')) {
                          await deleteRecipe(recipe.id)
                        }
                      }}
                      className="flex-1 bg-red-50 text-red-500 py-1.5 rounded-lg hover:bg-red-100 transition text-sm"
                    >
                      Delete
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