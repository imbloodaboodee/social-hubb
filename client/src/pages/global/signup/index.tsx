import { Form, Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { TextInput } from '../../../components/atoms/input/TextInput';
import { useAuth } from '../../../contexts/AuthContext';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [error, setError] = useState('');
  useEffect(() => {
    if (localStorage.getItem('user')) {
      navigate('/');
    }
  });

  const fieldValidationSchema = yup.object({
    fullName: yup.string().required('Full name is required'),
    email: yup.string().email('Invalid email').required('Email is required'),
    username: yup.string().required('Username is required'),
    phoneNumber: yup.string().required('Phone number is required'),
    password: yup
      .string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required'),
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="h-auto w-96 rounded-2xl border border-gray-700 bg-gray-800 p-8 shadow-2xl">
        <h1 className="mb-8 bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-center text-5xl font-extrabold text-transparent">
          Social Hub
        </h1>

        <Formik
          initialValues={{
            fullName: '',
            email: '',
            username: '',
            password: '',
            confirmPassword: '',
            phoneNumber: '',
          }}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await register({
                fullName: values.fullName,
                email: values.email,
                username: values.username,
                password: values.password,
                confirmPassword: values.confirmPassword,
                phoneNumber: values.phoneNumber,
              });
              navigate('/');
            } catch (err: any) {
              setError(err);
            } finally {
              setSubmitting(false);
            }
          }}
          validationSchema={fieldValidationSchema}
        >
          {({ handleSubmit, isSubmitting }) => {
            return (
              <Form onSubmit={handleSubmit}>
                {/* Tên đầy đủ */}
                <TextInput
                  inputsize="large"
                  type="text"
                  placeholder="Full Name"
                  name="fullName"
                  className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                {/* Email */}
                <TextInput
                  inputsize="large"
                  type="email"
                  placeholder="Email"
                  name="email"
                  className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                {/* Username */}
                <TextInput
                  inputsize="large"
                  type="text"
                  placeholder="Username"
                  name="username"
                  className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                {/* Phone Number */}
                <TextInput
                  inputsize="large"
                  type="text"
                  placeholder="Phone Number"
                  name="phoneNumber"
                  className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                {/* Password */}
                <TextInput
                  inputsize="large"
                  name="password"
                  type="password"
                  placeholder="Password"
                  className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                {/* Confirm Password */}
                <TextInput
                  inputsize="large"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  className="mb-6 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                {error && <p className="mb-6 text-red-400">{error}</p>}
                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full rounded-lg bg-red-600 py-3 text-white transition duration-300 ease-in-out hover:bg-red-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Registering...' : 'Register'}
                </button>
              </Form>
            );
          }}
        </Formik>

        {/* Links */}
        <div className="mt-6 text-center">
          <a
            href="/login"
            className="font-medium text-red-500 hover:text-red-400 hover:underline"
          >
            Already have an account? Log in
          </a>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
