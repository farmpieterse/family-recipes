import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function useUpload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const uploadPhoto = async (file, recipeId) => {
    setUploading(true)
    setError(null)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${recipeId}/${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('recipe-photos')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('recipe-photos')
        .getPublicUrl(fileName)

      return data.publicUrl
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setUploading(false)
    }
  }

  const deletePhoto = async (storagePath) => {
    const { error } = await supabase.storage
      .from('recipe-photos')
      .remove([storagePath])
    if (error) throw error
  }

  return { uploadPhoto, deletePhoto, uploading, error }
}