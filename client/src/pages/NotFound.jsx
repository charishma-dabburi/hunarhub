import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import PageTitle from '../components/PageTitle';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 bg-[#F8FAFC] dark:bg-[#050816]">
      <PageTitle title="Page Not Found" />
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-3xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6">
          <Compass className="w-10 h-10 text-purple-500 dark:text-cyan-400" />
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white">404</h1>
        <p className="mt-3 text-lg font-bold text-gray-700 dark:text-gray-200">This page wandered off the map</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">The page you're looking for doesn't exist or has moved. Let's get you back to the marketplace.</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/" className="px-6 py-3 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-sm font-extrabold rounded-full shadow-lg flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back Home
          </Link>
          <Link to="/marketplace" className="px-6 py-3 bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] text-gray-800 dark:text-white text-sm font-extrabold rounded-full">
            Explore Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
