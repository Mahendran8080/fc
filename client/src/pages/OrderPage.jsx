import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ShoppingCart, CheckCircle, ArrowLeft } from 'lucide-react'
import { getProducts } from '../api/products'
import { createOrder } from '../api/orders'

const OrderPage = () => {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [orderLoading, setOrderLoading] = useState(false)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProduct()
  }, [productId])

  const fetchProduct = async () => {
    try {
      const response = await getProducts()
      if (response.success) {
        const foundProduct = response.data.find(p => p._id === productId)
        if (foundProduct) {
          setProduct(foundProduct)
        } else {
          setError('Product not found')
        }
      }
    } catch (error) {
      setError('Failed to load product details')
    } finally {
      setLoading(false)
    }
  }

  const handleOrder = async () => {
    setOrderLoading(true)
    setError('')

    try {
      const response = await createOrder(productId)
      if (response.success) {
        setOrder(response.data)
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to place order')
    } finally {
      setOrderLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Placed Successfully!</h2>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Token</h3>
              <div className="text-4xl font-bold text-primary-600 mb-2">
                {order.tokenNumber}
              </div>
              <p className="text-sm text-gray-600">Please keep this token number for reference</p>
            </div>
            
            <div className="border-t pt-6 space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-medium">{order.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Product:</span>
                <span className="font-medium">{order.productId.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">₹{order.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-medium text-green-600">Paid</span>
              </div>
            </div>
            
            <div className="flex space-x-4 mt-8">
              <button
                onClick={() => navigate('/my-orders')}
                className="flex-1 btn-primary"
              >
                View All Orders
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 btn-secondary"
              >
                Order More
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirm Your Order</h1>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          
          <div className="border rounded-lg p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900">{product.name}</h3>
              <span className="text-2xl font-bold text-primary-600">₹{product.price}</span>
            </div>
            
            {product.description && (
              <p className="text-gray-600 mb-4">{product.description}</p>
            )}
            
            {product.category && (
              <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {product.category}
              </div>
            )}
          </div>
          
          <div className="border-t pt-6">
            <div className="flex justify-between items-center text-lg font-semibold mb-6">
              <span>Total Amount:</span>
              <span className="text-primary-600">₹{product.price}</span>
            </div>
            
            <button
              onClick={handleOrder}
              disabled={orderLoading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {orderLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              ) : (
                <ShoppingCart className="h-5 w-5 mr-2" />
              )}
              {orderLoading ? 'Processing...' : 'Place Order & Pay'}
            </button>
            
            <p className="text-xs text-gray-500 text-center mt-3">
              By clicking "Place Order & Pay", you confirm your purchase and payment.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderPage