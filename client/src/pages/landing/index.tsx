import { motion } from 'framer-motion';
import React from 'react';
import { Link } from 'react-router-dom';
import { LOGIN, REGISTER } from '../../routes/routes';

const LandingPage: React.FC = () => {
  const features = [
    {
      icon: 'fas fa-users',
      title: 'Active Community',
      description:
        'Connect with friends, follow people you care about, and build communities based on interests.',
      color: 'blue',
    },
    {
      icon: 'fas fa-comment-dots',
      title: 'Instant Messaging',
      description:
        'Message, create groups, video call, and share moments in real-time.',
      color: 'blue',
    },
  ];

  const benefits = [
    {
      icon: 'fas fa-bolt',
      title: 'Fast Updates',
      description:
        'News feed always fresh with relevant content, catching up with trends in a single tap.',
    },
    {
      icon: 'fas fa-comments',
      title: 'Easy Interaction',
      description: 'Like, comment, share, and respond quickly with friends.',
    },
    {
      icon: 'fas fa-images',
      title: 'Multimedia Sharing',
      description:
        'Post photos, videos, stories, and albums with standout captions.',
    },
    {
      icon: 'fas fa-shield-alt',
      title: 'Safe and Private',
      description: 'Control who sees your posts with clear privacy settings.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-red-900/20 bg-gray-900/90 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                <i className="fas fa-graduation-cap text-xl"></i>
              </div>
              <h1 className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-2xl font-bold text-transparent">
                Social Hub
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to={LOGIN}
                className="px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:text-red-400"
              >
                Log in
              </Link>
              <Link
                to={REGISTER}
                className="rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-red-700 hover:shadow-lg hover:shadow-red-900/30"
              >
                Sign up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-4xl text-center"
        >
          <h2 className="mb-6 bg-gradient-to-r from-red-500 via-red-600 to-red-700 bg-clip-text text-5xl font-bold text-transparent drop-shadow-sm md:text-6xl">
            Social network connecting every moment
          </h2>
          <p className="mb-8 text-xl leading-relaxed text-gray-300">
            Share, chat, and discover communities your way. Make your mark and
            spread stories every day.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to={REGISTER}
              className="transform rounded-full bg-red-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-red-700 hover:shadow-xl hover:shadow-red-900/30"
            >
              Get Started
            </Link>
            <Link
              to={LOGIN}
              className="rounded-full border-2 border-red-600 bg-transparent px-8 py-4 text-lg font-semibold text-red-500 shadow-md transition-all duration-200 hover:bg-red-950/20 hover:shadow-lg hover:shadow-red-900/20"
            >
              Already have an account?
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <h3 className="mb-4 text-4xl font-bold text-white">
            Highlighted Features
          </h3>
          <p className="text-lg text-gray-300">
            Smooth and inspiring social interaction experience
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="transform rounded-2xl border border-gray-700 bg-gray-800 p-8 shadow-lg transition-all duration-300 hover:-translate-y-2 hover:border-red-500/30 hover:shadow-xl hover:shadow-red-900/10"
            >
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-900/20 text-red-500">
                <i className={`${feature.icon} text-3xl`}></i>
              </div>
              <h4 className="mb-4 text-2xl font-bold text-white">
                {feature.title}
              </h4>
              <p className="leading-relaxed text-gray-300">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gray-900 py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <h3 className="mb-4 text-4xl font-bold text-white">
              Benefits of Joining
            </h3>
            <p className="text-lg text-gray-300">
              Build your personal brand and stay connected every day
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="rounded-xl border border-gray-700 bg-gray-800 p-6 text-center transition-all duration-300 hover:border-red-500/30 hover:shadow-lg"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white">
                  <i className={`${benefit.icon} text-2xl`}></i>
                </div>
                <h4 className="mb-2 text-xl font-bold text-white">
                  {benefit.title}
                </h4>
                <p className="text-sm text-gray-300">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-red-700/30 bg-gradient-to-r from-red-800 to-red-600 p-12 text-center text-white shadow-2xl shadow-red-900/20"
        >
          <h3 className="mb-4 text-4xl font-bold">Ready to join?</h3>
          <p className="mb-8 text-xl text-red-100">
            Connect with the community, share your personality, and start your
            social media journey.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to={REGISTER}
              className="transform rounded-full bg-white px-8 py-4 text-lg font-semibold text-red-600 shadow-lg transition-all duration-200 hover:scale-105 hover:bg-gray-100 hover:shadow-xl"
            >
              Sign up for free
            </Link>
            <Link
              to={LOGIN}
              className="rounded-full border-2 border-white bg-transparent px-8 py-4 text-lg font-semibold text-white transition-all duration-200 hover:bg-white/10"
            >
              Log in
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900 py-8 text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-4 flex items-center justify-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <h4 className="text-xl font-bold">Social Hub</h4>
          </div>
          <p className="mb-4 text-gray-400">
            Social network connecting communities and spreading inspiration
            every day.
          </p>
          <p className="text-sm text-gray-500">
            (c) 2024 Social Hub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
