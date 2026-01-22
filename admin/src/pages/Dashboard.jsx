import { useState, useEffect } from 'react'
import { Package, Receipt, Users, TrendingUp } from 'lucide-react'
import { getAllProducts } from '../api/products'
import { getAllOrders } from '../api/orders'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    todayOrders: 0,
    revenue: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        getAllProducts(),
        getAllOrders()
      ])

      if (productsResponse.success && ordersResponse.success) {
        const products = productsResponse.data
        const orders = ordersResponse.data
        
        const today = new Date().toDateString()
        const todayOrders = orders.filter(order => 
          new Date(order.createdAt).toDateString() === today
        )
        
        const revenue = orders.reduce((sum, order) => sum + order.price, 0)

        setStats({
          totalProducts: products.length,
          totalOrders: orders.length,
          todayOrders: todayOrders.length,
          revenue
        })
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: Receipt,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Today\'s Orders',
      value: stats.todayOrders,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.revenue}`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your food token system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card p-6 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/products"
              className="block w-full btn-primary text-center"
            >
              Manage Products
            </a>
            <a
              href="/orders"
              className="block w-full btn-secondary text-center"
            >
              View All Orders
            </a>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">System Status</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Database</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Orders Processing</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard