import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Plans from './pages/Plans';
import AdminSubscriptions from './pages/AdminSubscriptions';
import Success from './pages/Success';
import Cancel from './pages/Cancel';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Layout from './components/Layout';

function App() {
    return (
        <Router>
            <Layout>
                <Navbar />
                <main className="flex-grow pt-24 pb-8 px-4 sm:px-6 lg:px-8 container mx-auto">
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/plans" element={<Plans />} />
                        <Route path="/success" element={<Success />} />
                        <Route path="/cancel" element={<Cancel />} />

                        {/* Protected Routes */}
                        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

                        {/* Admin Routes */}
                        <Route path="/admin/subscriptions" element={<AdminRoute><AdminSubscriptions /></AdminRoute>} />

                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </main>
            </Layout>
        </Router>
    );
}

export default App;


