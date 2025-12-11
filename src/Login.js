import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, User, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import axios from 'axios';
import loginImage from './images/3.jpg';

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Check for registration success state
    useEffect(() => {
        if (location.state?.registrationSuccess) {
            setSuccessMessage('Registration successful! Please log in to continue.');
            if (location.state.username) {
                setEmail(location.state.username);
            }
            // Clear the state to prevent showing the message again on refresh
            window.history.replaceState({}, document.title);
        }
    }, [location]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            const formData = new URLSearchParams();
            formData.append('username', email.trim());
            formData.append('password', password);

            const response = await axios.post('http://localhost:8000/login', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                timeout: 10000 // 10 seconds timeout
            });
            
            // Save the token and user data
            onLogin(response.data.access_token);
            
            // Redirect to profile or previous page
            const from = location.state?.from?.pathname || '/profile';
            navigate(from, { replace: true });
            
        } catch (err) {
            setIsLoading(false);
            
            if (err.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                if (err.response.status === 401) {
                    setError('Invalid username or password. Please try again.');
                } else if (err.response.status === 400) {
                    setError('Please fill in all required fields.');
                } else if (err.response.status >= 500) {
                    setError('Server error. Please try again later.');
                } else {
                    setError('An error occurred. Please try again.');
                }
            } else if (err.request) {
                // The request was made but no response was received
                setError('No response from server. Please check your internet connection.');
            } else if (err.code === 'ECONNABORTED') {
                setError('Request timeout. Please check your connection and try again.');
            } else {
                // Something happened in setting up the request
                setError('An error occurred. Please try again.');
                console.error('Login error:', err);
            }
        }
    };

    const ImagePlaceholder = ({ className }) => (
        <div className={`hidden lg:block relative ${className}`}>
            <img src={loginImage} alt="Login Illustration" className="absolute inset-0 w-full h-full object-cover rounded-r-2xl" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="relative h-full flex flex-col justify-end p-10 text-white">
                <LogIn className="w-16 h-16 mb-4 text-white" />
                <h2 className="mt-6 text-3xl font-bold">Welcome Back</h2>
                <p className="mt-2 text-gray-200">Securely access your account and analysis history.</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-6xl mx-auto bg-white dark:bg-gray-800/50 rounded-2xl shadow-xl overflow-hidden grid lg:grid-cols-2"
            >
                <div className="p-8 sm:p-12">
                    <div className="text-center lg:text-left mb-10">
                        <Link to="/" className="inline-block mb-6 text-blue-600 dark:text-blue-400 hover:underline">
                            &larr; Back to Home
                        </Link>
                        <div className="w-full">
                            {successMessage && (
                                <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg flex items-start">
                                    <CheckCircle className="w-5 h-5 mt-0.5 mr-2 flex-shrink-0" />
                                    <span>{successMessage}</span>
                                </div>
                            )}
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sign in to your account</h2>
                            <p className="mt-2 text-gray-600 dark:text-gray-300">
                                Don't have an account?{' '}
                                <Link to="/register" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                    Sign up here
                                </Link>
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative">
                            <User className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div className="relative">
                            <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {error && (
                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm text-center">
                                {error}
                            </motion.p>
                        )}

                        <div className="flex items-center justify-between">
                            <button type="button" className="text-sm text-blue-600 dark:text-blue-400 hover:underline focus:outline-none">
                                Forgot Password?
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-full shadow-sm text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign in</span>
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <ImagePlaceholder />
            </motion.div>
        </div>
    );
};

export default Login; 