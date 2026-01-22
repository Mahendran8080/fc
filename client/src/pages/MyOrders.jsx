import { useState, useEffect } from 'react'
import { Receipt, Clock, CheckCircle, Package } from 'lucide-react'
import { getMyOrders } from '../api/orders'
import { io } from 'socket.io-client' // 1. Import Socket.io

// 2. Initialize socket connection (replace with your backend URL if different)
const socket = io('http://localhost:5000');

const MyOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  // 3. Real-time WebSocket Effect
  useEffect(() => {
    // Join rooms for all fetched orders so we can receive updates for them
    if (orders.length > 0) {
      orders.forEach(order => {
        socket.emit('join_order_room', order._id);
      });
    }

    // Listen for the statusUpdate event from the backend
    socket.on('statusUpdate', (data) => {
      console.log('Received real-time update:', data);
      
      // 4. Update the specific order in the state without a refresh
      setOrders((prevOrders) => 
        prevOrders.map((order) => 
          order._id === data.orderId 
            ? { ...order, status: data.status } 
            : order
        )
      );
    });

    // Cleanup listeners when the component unmounts
    return () => {
      socket.off('statusUpdate');
    };
  }, [orders.length]); // Re-run if the number of orders changes (e.g., after initial fetch)

  const fetchOrders = async () => {
    try {
      const response = await getMyOrders()
      if (response.success) {
        setOrders(response.data)
      }
    } catch (error) {
      setError('Failed to load orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ... rest of your getStatusIcon and getStatusColor functions stay the same ...
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />
      case 'preparing': return <Package className="h-5 w-5 text-blue-500" />
      case 'ready': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'completed': return <CheckCircle className="h-5 w-5 text-gray-500" />
      default: return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-700 bg-yellow-100'
      case 'preparing': return 'text-blue-700 bg-blue-100'
      case 'ready': return 'text-green-700 bg-green-100'
      case 'completed': return 'text-gray-700 bg-gray-100'
      default: return 'text-gray-700 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-3 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-600">Track your food token orders in real-time</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Orders Yet</h2>
          <p className="text-gray-600">Start ordering to see your food tokens here!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-6 hover:shadow-lg transition-all duration-300 border-l-4 border-primary-500">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary-600">
                        {order.tokenNumber}
                      </div>
                      <div className="text-xs text-gray-500">Token</div>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {order.productId.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-1">
                        Order ID: {order.orderId}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()} at{' '}
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      ₹{order.price}
                    </div>
                    <div className="text-sm text-green-600">Paid</div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(order.status)}
                    <span className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-500 ${getStatusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyOrders;