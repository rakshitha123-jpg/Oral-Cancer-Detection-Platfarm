import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, User, Lock, Mail, ArrowRight } from 'lucide-react';
import axios from 'axios';
import registerImage from './images/4.jpg';

const Register = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleServerDetailToMessage = (detail) => {
    if (!detail) return null;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map((d) => (d.msg || d)).join(', ');
    // fallback
    return JSON.stringify(detail);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // Quick character limit check
    if (password.length > 50) {
      setError('Password must be 50 characters or less');
      return;
    }

    // Accurate byte-length check using TextEncoder
    try {
      const byteLength = new TextEncoder().encode(password).length;
      if (byteLength > 72) {
        setError('Password is too long (maximum 72 bytes)');
        return;
      }
    } catch (err) {
      // TextEncoder should exist in modern browsers — if not, skip this check
      console.warn('TextEncoder unavailable, skipping byte-length check', err);
    }

    setIsLoading(true);

    try {
      // Use axios for registration so error handling is consistent
      const registerResponse = await axios.post(
        'http://localhost:8000/register',
        {
          username: username.trim(),
          password,
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
        },
        {
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          withCredentials: true,
          timeout: 15000,
        }
      );

      // Accept either 201 Created or 200 OK as success depending on backend
      if (registerResponse.status !== 201 && registerResponse.status !== 200) {
        const detail = registerResponse.data?.detail;
        const msg = handleServerDetailToMessage(detail) || 'Registration failed';
        setError(msg);
        setIsLoading(false);
        return;
      }

      setSuccessMessage('Registration successful. Signing you in...');
      // 2. Auto-login after successful registration
      try {
        const loginResponse = await axios.post(
          'http://localhost:8000/token',
          new URLSearchParams({
            username: username.trim(),
            password,
            grant_type: 'password',
          }).toString(),
          {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            withCredentials: true,
            timeout: 10000,
          }
        );

        // If the token is present, call onLogin and navigate to profile
        const token = loginResponse?.data?.access_token;
        if (token) {
          onLogin(token);
          navigate('/profile');
        } else {
          // if token missing, go to login page with a success message
          navigate('/login', {
            state: {
              registrationSuccess: true,
              message: 'Registration successful! Please log in.',
              username: username.trim(),
            },
          });
        }
      } catch (loginErr) {
        console.error('Auto-login failed:', loginErr);
        // show a friendly message and redirect user to login page
        navigate('/login', {
          state: {
            registrationSuccess: true,
            message: 'Registration successful! Please log in.',
            username: username.trim(),
          },
        });
      }
    } catch (err) {
      console.error('Registration error:', err);

      // axios error handling
      if (axios.isAxiosError(err)) {
        if (err.response) {
          const status = err.response.status;
          const detail = err.response.data?.detail;
          const msg = handleServerDetailToMessage(detail);

          if (status === 400) {
            setError(msg || 'Registration failed. Please check your input or the username/email might already be taken.');
          } else if (status >= 500) {
            setError('Server error. Please try again later.');
          } else {
            setError(msg || `Registration failed (status ${status}).`);
          }
        } else if (err.request) {
          // request made but no response
          setError('No response from server. Please check your internet connection or server status.');
        } else {
          // something went wrong creating the request
          setError(err.message || 'An error occurred while preparing the request.');
        }
      } else {
        // non-axios errors
        setError(err?.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const ImagePlaceholder = ({ className }) => (
    <div className={`hidden lg:block relative ${className}`}>
      <img src={registerImage} alt="Register Illustration" className="absolute inset-0 w-full h-full object-cover rounded-l-2xl" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      <div className="relative h-full flex flex-col justify-end p-10 text-white">
        <UserPlus className="w-16 h-16 mb-4" />
        <h2 className="text-3xl font-bold">Join Our Community</h2>
        <p className="mt-2 text-gray-200">Create an account to get free, confidential analysis and track your results.</p>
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
        <div className="p-8 sm:p-12 lg:order-2">
          <div className="text-center lg:text-left mb-10">
            <Link to="/" className="inline-block mb-6 text-blue-600 dark:text-blue-400 hover:underline">
              &larr; Back to Home
            </Link>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">Create Account</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <User className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="relative">
              <UserPlus className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="relative">
              <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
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

            {successMessage && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-600 text-sm text-center">
                {successMessage}
              </motion.p>
            )}

            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">By creating an account, you agree to our Terms of Service and Privacy Policy.</p>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-4 rounded-full text-lg shadow-lg hover:shadow-xl transition-all duration-300 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </form>
        </div>

        <ImagePlaceholder className="lg:order-1" />
      </motion.div>
    </div>
  );
};

export default Register;
