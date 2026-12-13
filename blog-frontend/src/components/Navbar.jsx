import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth()
  // Use NavLink's active state for a clear indication of the current section.
  const navClass = ({ isActive }) => isActive ? 'nav-link active' : 'nav-link'

  return (
    <header className="site-header">
      <nav className="navbar page-shell" aria-label="Main navigation">
        <Link className="brand" to="/">Ink<span>space</span></Link>
        <div className="nav-actions">
          <NavLink className={navClass} to="/">Explore</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink className={navClass} to="/my-posts">My posts</NavLink>
              <NavLink className="button button-small" to="/create-post">Write a post</NavLink>
              <span className="nav-user">{user?.username}</span>
              <button className="button button-quiet button-small" onClick={logout} type="button">Log out</button>
            </>
          ) : (
            <>
              <NavLink className={navClass} to="/login">Log in</NavLink>
              <NavLink className="button button-small" to="/register">Get started</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
