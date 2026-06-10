import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useRecipes } from '../hooks/useRecipes'
import { useAuth } from '../hooks/useAuth'
import PhotoUpload from '../components/ui/PhotoUpload'

export default function RecipeForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addRecipe, updateRecipe } = useRecipes()
  const { user } = useAuth()
  const isEditing = Boolean(id)

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [savedRecipeId, setSavedRecipeId] = useState(id || null)
  const [existingPhotos, setExistingPhotos] = useState([])

const [form, setForm] = useState({
  title: '',
  description: '',
  history: '',
  meal_category_id: '',
  ingredient_category_id: '',
  loaded_by_name: '',
})
  const [ingredients, setIngredients] = useState([
    { name: '', quantity: '', unit: '' }
  ])

  const [steps, setSteps] = useState([
    { step_number: 1, instruction: '', tip: '' }
  ])

  const [presentation, setPresentation] = useState('')

  // Load categories
//  useEffect(() => {
//    const fetchCategories = async () => {
//      const { data } = await supabase.from('categories').select('*').order('name')
//      setCategories(data || [])
//    }
//    fetchCategories()
//  }, [])

useEffect(() => {
  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    console.log('Categories data:', data)
    console.log('Categories error:', error)
    setCategories(data || [])
  }
  fetchCategories()
}, [])

useEffect(() => {
  if (!isEditing) return
  const fetchPhotos = async () => {
    const { data } = await supabase
      .from('recipe_photos')
      .select('*')
      .eq('recipe_id', id)
    setExistingPhotos(data || [])
  }
  fetchPhotos()
}, [id])

  // Load existing recipe if editing
  useEffect(() => {
    if (!isEditing) return
    const fetchRecipe = async () => {
      const { data } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', id)
        .single()
      if (data) {
        setForm({
          title: data.title || '',
          description: data.description || '',
          history: data.history || '',
          meal_category_id: data.meal_category_id || '',
          ingredient_category_id: data.ingredient_category_id || '',
        })
      }

      const { data: ings } = await supabase
        .from('ingredients')
        .select('*')
        .eq('recipe_id', id)
        .order('sort_order')
      if (ings?.length) setIngredients(ings)

      const { data: stps } = await supabase
        .from('steps')
        .select('*')
        .eq('recipe_id', id)
        .order('step_number')
      if (stps?.length) setSteps(stps)

      const { data: pres } = await supabase
        .from('presentation')
        .select('*')
        .eq('recipe_id', id)
        .single()
      if (pres) setPresentation(pres.idea || '')
    }
    fetchRecipe()
  }, [id])

  // Form field change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Ingredient handlers
  const handleIngredientChange = (index, field, value) => {
    const updated = [...ingredients]
    updated[index][field] = value
    setIngredients(updated)
  }

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '', unit: '' }])
  }

  const removeIngredient = (index) => {
    setIngredients(ingredients.filter((_, i) => i !== index))
  }

  // Step handlers
  const handleStepChange = (index, field, value) => {
    const updated = [...steps]
    updated[index][field] = value
    setSteps(updated)
  }

  const addStep = () => {
    setSteps([...steps, { step_number: steps.length + 1, instruction: '', tip: '' }])
  }

  const removeStep = (index) => {
    const updated = steps
      .filter((_, i) => i !== index)
      .map((s, i) => ({ ...s, step_number: i + 1 }))
    setSteps(updated)
  }

  // Submit
  const handleSubmit = async () => {
    if (!form.title) {
      setError('Recipe title is required')
      return
    }
    setLoading(true)
    setError(null)

    try {
      const recipeData = {
        ...form,
        loaded_by: user.id,
        meal_category_id: form.meal_category_id || null,
        ingredient_category_id: form.ingredient_category_id || null,
      }

      let recipeId = id

      if (isEditing) {
        await updateRecipe(id, recipeData)
      } else {
        const newRecipe = await addRecipe(recipeData)
        recipeId = newRecipe.id
        setSavedRecipeId(recipeId)
      }

      if (isEditing) {
        await updateRecipe(id, recipeData)
      } else {
        const newRecipe = await addRecipe(recipeData)
        recipeId = newRecipe.id
      }

      // Save ingredients
      await supabase.from('ingredients').delete().eq('recipe_id', recipeId)
      const validIngredients = ingredients.filter(i => i.name.trim())
      if (validIngredients.length) {
        await supabase.from('ingredients').insert(
          validIngredients.map((ing, idx) => ({
            recipe_id: recipeId,
            name: ing.name,
            quantity: ing.quantity || null,
            unit: ing.unit || null,
            sort_order: idx,
          }))
        )
      }

      // Save steps
      await supabase.from('steps').delete().eq('recipe_id', recipeId)
      const validSteps = steps.filter(s => s.instruction.trim())
      if (validSteps.length) {
        await supabase.from('steps').insert(
          validSteps.map((step, idx) => ({
            recipe_id: recipeId,
            step_number: idx + 1,
            instruction: step.instruction,
            tip: step.tip || null,
          }))
        )
      }

      // Save presentation
      await supabase.from('presentation').delete().eq('recipe_id', recipeId)
      if (presentation.trim()) {
        await supabase.from('presentation').insert({
          recipe_id: recipeId,
          idea: presentation,
        })
      }

      navigate(`/recipes/${recipeId}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const mealCategories = categories.filter(c => c.type === 'meal_type')
  const ingredientCategories = categories.filter(c => c.type === 'ingredient_type')

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-orange-500">
            {isEditing ? 'Edit Recipe' : 'Add New Recipe'}
          </h1>
          <button
            onClick={() => navigate(-1)}
            className="text-gray-500 hover:text-gray-700"
          >
            ← Back
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Basic Info</h2>
          <div className="flex flex-col gap-4">
            <input
              name="title"
              placeholder="Recipe Title *"
              value={form.title}
              onChange={handleChange}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <textarea
              name="description"
              placeholder="Short description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <textarea
              name="history"
              placeholder="History or story behind this recipe (optional)"
              value={form.history}
              onChange={handleChange}
              rows={3}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <div className="grid grid-cols-2 gap-4">
              <select
                name="meal_category_id"
                value={form.meal_category_id}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="">Meal Type...</option>
                {mealCategories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                name="ingredient_category_id"
                value={form.ingredient_category_id}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="">Ingredient Type...</option>
                {ingredientCategories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Ingredients</h2>
          {ingredients.map((ing, index) => (
            <div key={index} className="flex gap-2 mb-3">
              <input
                  name="loaded_by_name"
                  placeholder="Your name (who is loading this recipe)"
                  value={form.loaded_by_name}
                  onChange={handleChange}
                  className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
             <input
                placeholder="Ingredient name"
                value={ing.name}
                onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <input
                placeholder="Qty"
                value={ing.quantity}
                onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                className="w-20 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <input
                placeholder="Unit"
                value={ing.unit}
                onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                className="w-24 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <button
                onClick={() => removeIngredient(index)}
                className="text-red-400 hover:text-red-600 px-2"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            onClick={addIngredient}
            className="text-orange-500 hover:text-orange-600 text-sm mt-2"
          >
            + Add Ingredient
          </button>
        </div>

        {/* Steps */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Preparation Steps</h2>
          {steps.map((step, index) => (
            <div key={index} className="mb-4 border rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-orange-500">Step {index + 1}</span>
                <button
                  onClick={() => removeStep(index)}
                  className="text-red-400 hover:text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>
              <textarea
                placeholder="Instruction"
                value={step.instruction}
                onChange={(e) => handleStepChange(index, 'instruction', e.target.value)}
                rows={2}
                className="w-full border rounded-lg px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <input
                placeholder="Tip (optional)"
                value={step.tip}
                onChange={(e) => handleStepChange(index, 'tip', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          ))}
          <button
            onClick={addStep}
            className="text-orange-500 hover:text-orange-600 text-sm mt-2"
          >
            + Add Step
          </button>
        </div>

        {/* Presentation */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Presentation Ideas</h2>
          <textarea
            placeholder="How to present and serve this dish..."
            value={presentation}
            onChange={(e) => setPresentation(e.target.value)}
            rows={3}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        {/* Photos */}
        {savedRecipeId && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">📷 Photos</h2>
            <PhotoUpload
              recipeId={savedRecipeId}
              existingPhotos={existingPhotos}
              onPhotosChange={setExistingPhotos}
            />
          </div>
        )}

        {!savedRecipeId && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">📷 Photos</h2>
            <p className="text-sm text-gray-400">Save the recipe first, then you can add photos.</p>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition font-semibold disabled:opacity-50"
        >
          {loading ? 'Saving...' : isEditing ? 'Update Recipe' : 'Save Recipe'}
        </button>

      </div>
    </div>
  )
}