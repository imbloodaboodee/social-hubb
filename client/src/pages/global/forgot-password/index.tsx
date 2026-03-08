import { Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import * as yup from 'yup';
import Button from '../../../components/atoms/button/Button';
import { TextInput } from '../../../components/atoms/input/TextInput';
import authService from '../../../services/auth';

const ForgotPasswordPage: React.FC = () => {
  const [checkEmailMessage, setCheckEmailMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const COOLDOWN_TIME = 60; // 60 seconds cooldown

  // Effect to handle cooldown timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  // Validation schema cho trang quên mật khẩu
  const fieldValidationSchema = yup.object({
    email: yup.string().required('Email or phone number is required'),
  });

  const { forgotPassword } = authService;
  const forgotPasswordHandler = async (email: string) => {
    if (cooldown > 0) {
      return;
    }

    try {
      await forgotPassword(email);
      setCheckEmailMessage('Email has been sent to you');
      setCooldown(COOLDOWN_TIME);
    } catch (error) {
      setCheckEmailMessage('An error occurred. Please try again later.');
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
            email: '',
          }}
          onSubmit={(values) => {
            forgotPasswordHandler(values.email);
          }}
          validationSchema={fieldValidationSchema}
        >
          {({ handleSubmit }) => (
            <form onSubmit={handleSubmit}>
              {/* Email hoặc số điện thoại */}
              <TextInput
                inputsize="large"
                type="text"
                placeholder="Email"
                name="email"
                className="mb-5 w-full rounded-md border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 transition duration-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
              />

              {/* Nút gửi yêu cầu */}
              <Button
                type="submit"
                size="large"
                block
                fontSize="text-xl"
                fontWeight="font-bold"
                className={`w-full rounded-lg py-3 transition duration-300 ease-in-out ${
                  cooldown > 0
                    ? 'cursor-not-allowed bg-gray-600 text-gray-400'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {cooldown > 0 ? `Please wait ${cooldown}s` : 'Send Request'}
              </Button>
            </form>
          )}
        </Formik>

        {checkEmailMessage && (
          <div className="mt-6 text-center">
            <p
              className={`${cooldown > 0 ? 'text-green-500' : 'text-red-500'}`}
            >
              {checkEmailMessage}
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

export default ForgotPasswordPage;
