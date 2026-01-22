import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Package, Receipt, LogOut, Shield } from 'lucide-react'
import { logout, getCurrentUser } from '../api/auth'

const Navbar = ({ setIsAuthenticated }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const user = getCurrentUser()

  const handleLogout = () => {
    logout()
    setIsAuthenticated(false)
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/products', label: 'Products', icon: Package },
    { path: '/orders', label: 'Orders', icon: Receipt },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">Food Tokens Admin</span>
          </Link>

          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center space-x-1 ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-700">
              <Shield className="h-4 w-4" />
              <span className="text-sm font-medium">{user?.name}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="text-gray-700 hover:text-red-600 p-2 rounded-md transition-colors duration-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar