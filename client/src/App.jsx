import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import PageTitle from './components/PageTitle';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { PageSkeleton } from './components/ui';

// Lazy Loaded Public Pages
const LandingPage = lazy(() => import('./pages/LandingPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const FAQPage = lazy(() => import('./pages/public/FAQPage'));
const CategoriesPage = lazy(() => import('./pages/public/CategoriesPage'));
const EntrepreneurDirectory = lazy(() => import('./pages/public/EntrepreneurDirectory'));
const EntrepreneurDetails = lazy(() => import('./pages/public/EntrepreneurDetails'));
const ProductDetails = lazy(() => import('./pages/public/ProductDetails'));
const CartPage = lazy(() => import('./pages/public/CartPage'));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage'));

// Lazy Loaded Dashboard Layout & Generic
const DashboardLayout = lazy(() => import('./pages/DashboardLayout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Lazy Loaded Customer Pages
const CustomerOrders = lazy(() => import('./pages/customer/CustomerPages').then(m => ({ default: m.CustomerOrders })));
const Wishlist = lazy(() => import('./pages/customer/CustomerPages').then(m => ({ default: m.Wishlist })));
const Notifications = lazy(() => import('./pages/customer/CustomerPages').then(m => ({ default: m.Notifications })));
const CustomerServices = lazy(() => import('./pages/customer/CustomerPages').then(m => ({ default: m.CustomerServices })));
const CustomerProfile = lazy(() => import('./pages/customer/CustomerPages').then(m => ({ default: m.CustomerProfile })));

// Lazy Loaded Entrepreneur Pages
const ManageProducts = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.ManageProducts })));
const AddProduct = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.AddProduct })));
const ManageRequests = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.ManageRequests })));
const Earnings = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.Earnings })));
const EntrepreneurReviews = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.EntrepreneurReviews })));
const Availability = lazy(() => import('./pages/entrepreneur/EntrepreneurPages').then(m => ({ default: m.Availability })));
const EntrepreneurProfile = lazy(() => import('./pages/entrepreneur/EntrepreneurProfile'));

// Lazy Loaded Admin Pages
const AdminOverview = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.AdminOverview })));
const UserManagement = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.UserManagement })));
const Verification = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.Verification })));
const ProductModeration = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.ProductModeration })));
const ManageCategories = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.ManageCategories })));
const ReviewModeration = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.ReviewModeration })));
const Reports = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.Reports })));
const Analytics = lazy(() => import('./pages/admin/AdminPages').then(m => ({ default: m.Analytics })));

function DynamicTitleHandler() {
  const location = useLocation();
  const path = location.pathname;

  let title = 'Home';
  if (path === '/') title = 'Home';
  else if (path === '/marketplace') title = 'Marketplace';
  else if (path === '/services') title = 'Services';
  else if (path === '/entrepreneurs') title = 'Entrepreneurs';
  else if (path === '/about') title = 'About';
  else if (path === '/login') title = 'Login';
  else if (path === '/register') title = 'Register';
  else if (path === '/contact') title = 'Contact Us';
  else if (path === '/faq') title = 'FAQ';
  else if (path === '/categories') title = 'Categories';
  else if (path === '/cart') title = 'Shopping Cart';
  else if (path.startsWith('/product/')) title = 'Product Details';
  else if (path.startsWith('/entrepreneur/')) title = 'Entrepreneur Profile';
  else if (path === '/dashboard') title = 'Dashboard';
  else if (path === '/dashboard/profile') title = 'Profile';
  else if (path === '/dashboard/business-profile') title = 'Business Profile';
  else if (path === '/dashboard/orders') title = 'My Orders';
  else if (path === '/dashboard/wishlist') title = 'Wishlist';
  else if (path === '/dashboard/notifications') title = 'Notifications';
  else if (path === '/dashboard/services') title = 'My Services';
  else if (path === '/dashboard/products') title = 'Manage Products';
  else if (path === '/dashboard/products/add') title = 'Add Product';
  else if (path === '/dashboard/manage-services') title = 'Manage Requests';
  else if (path === '/dashboard/earnings') title = 'Earnings';
  else if (path === '/dashboard/reviews') title = 'Reviews';
  else if (path === '/dashboard/calendar') title = 'Availability Calendar';
  else if (path === '/dashboard/admin/users') title = 'User Management';
  else if (path === '/dashboard/admin/products') title = 'Manage Products';
  else if (path === '/dashboard/admin/reviews') title = 'Manage Reviews';
  else if (path === '/dashboard/admin/verification') title = 'Verification';
  else if (path === '/dashboard/admin/categories') title = 'Manage Categories';
  else if (path === '/dashboard/admin/reports') title = 'Reports';
  else if (path === '/dashboard/admin/analytics') title = 'Analytics';
  else if (path.startsWith('/dashboard')) title = 'Dashboard';

  return <PageTitle title={title} />;
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router>
          <DynamicTitleHandler />
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FAQPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/entrepreneurs" element={<EntrepreneurDirectory />} />
                  <Route path="/entrepreneur/:id" element={<EntrepreneurDetails />} />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/cart" element={<CartPage />} />

                  {/* Dashboard Nested Routes */}
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    
                    {/* Customer / Generic Profile */}
                    <Route path="profile" element={<CustomerProfile />} />
                    <Route path="orders" element={<CustomerOrders />} />
                    <Route path="wishlist" element={<Wishlist />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="services" element={<CustomerServices />} />

                    {/* Entrepreneur */}
                    <Route path="products" element={<ManageProducts />} />
                    <Route path="products/add" element={<AddProduct />} />
                    <Route path="manage-services" element={<ManageRequests />} />
                    <Route path="earnings" element={<Earnings />} />
                    <Route path="reviews" element={<EntrepreneurReviews />} />
                    <Route path="calendar" element={<Availability />} />
                    <Route path="business-profile" element={<EntrepreneurProfile />} />

                    {/* Admin */}
                    <Route path="admin/users" element={<UserManagement />} />
                    <Route path="admin/products" element={<ProductModeration />} />
                    <Route path="admin/reviews" element={<ReviewModeration />} />
                    <Route path="admin/verification" element={<Verification />} />
                    <Route path="admin/categories" element={<ManageCategories />} />
                    <Route path="admin/reports" element={<Reports />} />
                    <Route path="admin/analytics" element={<Analytics />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
