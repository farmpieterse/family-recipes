import { useState } from 'react'
import { useUpload } from '../../hooks/useUpload'
import { supabase } from '../../lib/supabase'

export default function PhotoUpload({ recipeId, existingPhotos = [], onPhotosChange }) {
  const { uploadPhoto, uploading } = useUpload()
  const [photos, setPhotos] = useState(existingPhotos)

    const handleFileChange = async (e) => {
    const files = Array.from(e.target.files)
    if (photos.length + files.length > 2) {
        alert('Maximum 2 photos allowed per recipe')
        return
    }

    for (const file of files) {
        if (!file.type.startsWith('image/')) {
        alert('Only image files are allowed')
        continue
        }
        if (file.size > 5 * 1024 * 1024) {
        alert('Image must be under 5MB')
        continue
        }

        const fileExt = file.name.split('.').pop()
        const fileName = `${recipeId}/${Date.now()}.${fileExt}`

        // Upload to storage
        const { error: uploadError } = await supabase.storage
        .from('recipe-photos')
        .upload(fileName, file)

        if (uploadError) {
        alert('Upload failed: ' + uploadError.message)
        continue
        }

        // Get public URL
        const { data: urlData } = supabase.storage
        .from('recipe-photos')
        .getPublicUrl(fileName)

        const publicUrl = urlData.publicUrl

        // Save to recipe_photos table
        const { data } = await supabase
        .from('recipe_photos')
        .insert({
            recipe_id: recipeId,
            storage_path: publicUrl,
            is_primary: photos.length === 0,
        })
        .select()
        .single()

        if (data) {
        const updated = [...photos, data]
        setPhotos(updated)
        onPhotosChange && onPhotosChange(updated)
        }
    }
    }

  const handleDelete = async (photo) => {
    await supabase.from('recipe_photos').delete().eq('id', photo.id)
    const updated = photos.filter(p => p.id !== photo.id)
    setPhotos(updated)
    onPhotosChange && onPhotosChange(updated)
  }

  return (
    <div>
      {/* Photo previews */}
      <div className="flex gap-4 mb-4 flex-wrap">
        {photos.map((photo) => (
          <div key={photo.id} className="relative">
            <img
              src={photo.storage_path}
              alt="Recipe"
              className="w-32 h-32 object-cover rounded-lg border"
            />
            {photo.is_primary && (
              <span className="absolute top-1 left-1 bg-orange-500 text-white text-xs px-1 rounded">
                Main
              </span>
            )}
            <button
              onClick={() => handleDelete(photo)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600"
            >
              ✕
            </button>
          </div>
        ))}

        {/* Upload button */}
        {photos.length < 2 && (
          <label className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition">
            <span className="text-3xl text-gray-300">+</span>
            <span className="text-xs text-gray-400 mt-1">
              {uploading ? 'Uploading...' : 'Add Photo'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
              multiple
            />
          </label>
        )}
      </div>
      <p className="text-xs text-gray-400">Max 2 photos, 5MB each</p>
    </div>
  )
}