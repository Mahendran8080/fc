import api from './auth'

export const createOrder = async (productId) => {
  const response = await api.post('/orders', { productId })
  return response.data
}

export const getMyOrders = async () => {
  const response = await api.get('/orders/my')
  return response.data
}