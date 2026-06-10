import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Auth from './pages/Auth'
import Home from './pages/Home'
import RecipeList from './pages/RecipeList'
import RecipeForm from './pages/RecipeForm'
import RecipeDetail from './pages/RecipeDetail'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8 text-center">Loading...</div>
  return user ? children : <Navigate to="/auth" />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={
          <ProtectedRoute><Home /></ProtectedRoute>
        } />
        <Route path="/recipes" element={
          <ProtectedRoute><RecipeList /></ProtectedRoute>
        } />
        <Route path="/recipes/new" element={
          <ProtectedRoute><RecipeForm /></ProtectedRoute>
        } />
        <Route path="/recipes/:id/edit" element={
          <ProtectedRoute><RecipeForm /></ProtectedRoute>
        } />
        <Route path="/recipes/:id" element={
          <ProtectedRoute><RecipeDetail /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}