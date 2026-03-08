import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (localStorage.getItem('user')) {
      navigate('/');
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(formData);
      navigate('/');
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Logo */}
      <h1 className="mb-8 bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-5xl font-extrabold text-transparent">
        Social Hub
      </h1>

      {/* Login Form */}
      <div className="w-96 rounded-2xl border border-gray-700 bg-gray-800 p-8 shadow-2xl">
        <h2 className="mb-6 text-center text-xl font-semibold text-white">
          Login to Social Hub
        </h2>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-900/50 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Input Fields */}
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="Email or phone number"
            className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
            required
          />
          <input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            placeholder="Password"
            className="mb-6 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
            required
          />

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition duration-300 ease-in-out hover:bg-red-700"
          >
            Log In
          </button>
        </form>

        {/* Links */}
        <div className="mt-6 text-center">
          <a
            href="/forgot-password"
            className="font-medium text-red-500 hover:text-red-400 hover:underline"
          >
            Forgot Password?
          </a>
          <span className="mx-2 text-gray-500">•</span>
          <a
            href="/register"
            className="font-medium text-red-500 hover:text-red-400 hover:underline"
          >
            Sign up for Social Hub
          </a>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
