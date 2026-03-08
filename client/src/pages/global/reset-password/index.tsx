import { Formik } from 'formik';
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import Button from '../../../components/atoms/button/Button';
import { TextInput } from '../../../components/atoms/input/TextInput';
import authService, { IResetPasswordData } from '../../../services/auth';

const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');

  // Validation schema cho trang quên mật khẩu
  // Validation schema for reset password page
  const fieldValidationSchema = yup.object({
    password: yup
      .string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const { resetPassword } = authService;
  const resetPasswordHandler = async (values: IResetPasswordData) => {
    const queryParrams = new URLSearchParams(location.search);
    const resetToken = queryParrams.get('token');
    if (resetToken) {
      try {
        await resetPassword({ ...values, resetToken });
        setSuccessMessage('Password reset successful!');
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } catch (error) {
        setSuccessMessage('An error occurred. Please try again.');
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="h-auto w-96 rounded-2xl border border-gray-700 bg-gray-800 p-8 shadow-2xl">
        <h1 className="mb-8 bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-center text-5xl font-extrabold text-transparent">
          Social Hub
        </h1>

        <Formik
          initialValues={{
            password: '',
            confirmPassword: '',
          }}
          onSubmit={(values) => {
            resetPasswordHandler(values as IResetPasswordData);
          }}
          validationSchema={fieldValidationSchema}
        >
          {({ handleSubmit }) => (
            <form onSubmit={handleSubmit}>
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

              {/* Nút gửi yêu cầu */}
              <Button
                type="submit"
                size="large"
                block
                fontSize="text-xl"
                fontWeight="font-bold"
                className="w-full rounded-lg bg-red-600 py-3 text-white transition duration-300 ease-in-out hover:bg-red-700"
              >
                Send Request
              </Button>
            </form>
          )}
        </Formik>

        {successMessage && (
          <div className="mt-6 text-center">
            <p
              className={`${successMessage.includes('thành công') ? 'text-green-500' : 'text-red-500'}`}
            >
              {successMessage}
            </p>
          </div>
        )}

        {/* Links */}
        <div className="mt-6 text-center">
          <a
            href="login"
            className="font-medium text-red-500 hover:text-red-400 hover:underline"
          >
            Remember password? Log in
          </a>
          <span className="mx-2 text-gray-500">•</span>
          <a
            href="register"
            className="font-medium text-red-500 hover:text-red-400 hover:underline"
          >
            No account? Sign up
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
