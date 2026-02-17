import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import axios from 'axios';

// Bypass ngrok browser warning globally
axios.defaults.headers.common['ngrok-skip-browser-warning'] = 'true';

// Public Pages
import Home from './pages/Home';
import CabBooking from './pages/CabBooking'; // Detailed flow
import Booking from './pages/Booking'; // Confirmation flow

import CabSelection from './pages/CabSelection'; // Step 2: Choose Vehicle
import CabRental from './pages/CabRental'; // Alternate flow
import FareBreakdown from './pages/FareBreakdown';
import BookingSuccess from './pages/BookingSuccess';
import Auth from './pages/Auth';
import StaffDashboard from './pages/StaffDashboard';
import DriverDashboard from './pages/DriverDashboard';

// User Portal
import UserLayout from './components/user/UserLayout';
import UserDashboard from './pages/user/UserDashboard';
import MyTrips from './pages/user/MyTrips';

// Admin Portal
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import VehicleManagement from './pages/admin/VehicleManagement';
import TripMonitoring from './pages/admin/TripMonitoring';
import UserManagement from './pages/admin/UserManagement';
import PerformanceLogs from './pages/admin/PerformanceLogs';
import AdminRoute from './components/admin/AdminRoute';
import TripDetails from './pages/TripDetails';
import DriverManager from './pages/admin/DriverManager';
import LiveTracking from './pages/LiveTracking';
import LiveMonitoring from './pages/admin/LiveMonitoring';
import ReviewManagement from './pages/admin/ReviewManagement';

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <Routes>
        {/* Routes with Navbar */}
        <Route element={
          <>
            <Navbar />
            <Outlet />
          </>
        }>
          <Route path="/" element={<Home />} />
          <Route path="/cab-booking" element={<CabBooking />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/cab-rental" element={<CabRental />} />
          <Route path="/fare-breakdown" element={<FareBreakdown />} />
          <Route path="/trip-details" element={<TripDetails />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/live-tracking/:bookingId" element={<LiveTracking />} />
          <Route path="/track/:bookingId" element={<LiveTracking />} />
          <Route path="/staff-dashboard" element={<StaffDashboard />} />
          <Route path="/driver-dashboard" element={<DriverDashboard />} />

          {/* Dashboard is now inside the Navbar layout */}
          <Route path="/dashboard" element={<UserLayout><UserDashboard /></UserLayout>} />
          <Route path="/my-trips" element={<UserLayout><MyTrips /></UserLayout>} />
        </Route>

        {/* Unified Authentication */}
        <Route path="/login" element={<Auth />} />
        <Route path="/signup" element={<Auth />} />
        <Route path="/admin" element={<Auth />} />
        <Route path="/admin/login" element={<Auth />} />
        <Route path="/admin/signup" element={<Auth />} />
        <Route path="/staff/login" element={<Auth />} />
        <Route path="/driver/login" element={<Auth />} />


        {/* Admin Protected Routes */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="vehicles" element={<VehicleManagement />} />
          <Route path="trips" element={<TripMonitoring />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="drivers" element={<DriverManager />} />
          <Route path="live-monitoring" element={<LiveMonitoring />} />
          <Route path="reviews" element={<ReviewManagement />} />
          <Route path="performance" element={<PerformanceLogs />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

