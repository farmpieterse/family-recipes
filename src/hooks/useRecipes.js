import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useRecipes() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchRecipes()
  }, [])

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('recipes')
        .select(`
          *,
          meal_category:categories!recipes_meal_category_id_fkey(id, name),
          ingredient_category:categories!recipes_ingredient_category_id_fkey(id, name),
          recipe_photos(id, storage_path, is_primary)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      const { data: ratings } = await supabase
        .from('recipe_average_ratings')
        .select('*')

      const recipesWithRatings = (data || []).map(recipe => {
        const ratingData = ratings?.find(r => r.recipe_id === recipe.id)
        return {
          ...recipe,
          average_rating: ratingData?.average_rating || 0,
          total_ratings: ratingData?.total_ratings || 0,
        }
      })

      setRecipes(recipesWithRatings)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addRecipe = async (recipeData) => {
    const { data, error } = await supabase
      .from('recipes')
      .insert([recipeData])
      .select()
    if (error) throw error
    await fetchRecipes()
    return data[0]
  }

  const updateRecipe = async (id, recipeData) => {
    const { error } = await supabase
      .from('recipes')
      .update(recipeData)
      .eq('id', id)
    if (error) throw error
    await fetchRecipes()
  }

  const deleteRecipe = async (id) => {
    const { error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', id)
    if (error) throw error
    await fetchRecipes()
  }

  return { recipes, loading, error, fetchRecipes, addRecipe, updateRecipe, deleteRecipe }
}