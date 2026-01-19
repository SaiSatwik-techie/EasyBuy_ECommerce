import './App.css'
import StoreNavbar from './Components/Navbar/Navbar'
import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import ProtectedRoute from './components/ProtectedRoute'
// Lazy load components
const Home = lazy(() => import('./pages/Home/Home'))
const Product = lazy(() => import('./Product/Product'))
const Cart = lazy(() => import('./pages/Cart/Cart'))
const Wishlist = lazy(() => import('./pages/Wishlist/Wishlist'))
const Checkout = lazy(() => import('./pages/Checkout/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess/OrderSuccess'))
const Login = lazy(() => import('./pages/Login/Login'))
const Register = lazy(() => import('./pages/Register/Register'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail/VerifyEmail'))
const OrderHistory = lazy(() => import('./pages/OrderHistory/OrderHistory'))
const UserProfile = lazy(() => import('./pages/UserProfile/UserProfile'))

function App() {
  return (
    <div style={{ overflow: 'hidden' }}>
      <StoreNavbar />
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/Product/:id' element={<Product />} />
          <Route path='/cart' element={<Cart />} />
          <Route path='/wishlist' element={<Wishlist />} />
          <Route path='/checkout' element={<Checkout />} />
          <Route path='/order-success' element={<OrderSuccess />} />
          <Route path='/verify-email' element={<VerifyEmail />} />
          <Route path='/order-history' element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
          <Route path='/profile' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App;
