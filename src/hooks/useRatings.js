import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useRatings(recipeId) {
  const [userRating, setUserRating] = useState(0)
  const [averageRating, setAverageRating] = useState(0)
  const [totalRatings, setTotalRatings] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!recipeId) return
    fetchRatings()
  }, [recipeId])

  const fetchRatings = async () => {
    setLoading(true)

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()

    // Get all ratings for this recipe
    const { data: ratings } = await supabase
      .from('recipe_ratings')
      .select('*')
      .eq('recipe_id', recipeId)

    if (ratings) {
      const total = ratings.length
      const avg = total > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / total
        : 0
      setAverageRating(Math.round(avg * 10) / 10)
      setTotalRatings(total)

      // Find current user's rating
      const myRating = ratings.find(r => r.user_id === user?.id)
      setUserRating(myRating?.rating || 0)
    }

    setLoading(false)
  }

  const submitRating = async (rating) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('recipe_ratings')
      .upsert({
        recipe_id: recipeId,
        user_id: user.id,
        rating,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'recipe_id,user_id' })

    await fetchRatings()
  }

  return { userRating, averageRating, totalRatings, loading, submitRating }
}