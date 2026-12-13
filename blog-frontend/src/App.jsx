import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import Register from './pages/Register'
import Login from './pages/Login'
import Home from './pages/Home'
import CreatePost from './pages/CreatePost'
import MyPost from './pages/MyPost'
import PostDetails from './pages/PostDetails'
import EditPost from './pages/EditPost'

// Keep route declarations central so public and authenticated pages are easy to audit.
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/create-post" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
        <Route path="/my-posts" element={<ProtectedRoute><MyPost /></ProtectedRoute>} />
        <Route path="/posts/:id/edit" element={<ProtectedRoute><EditPost /></ProtectedRoute>} />
        <Route path="/posts/:id" element={<PostDetails />} />
        {/* Unknown URLs return users to the public home page instead of a blank screen. */}
        <Route path="*" element={<Home />} />
      </Routes>
      <footer className="site-footer"><p>Inks<span>pace</span> · A place for ideas.</p></footer>
    </>
  )
}
