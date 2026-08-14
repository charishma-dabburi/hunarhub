import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Link } from 'react-router-dom';
import { Grid } from 'lucide-react';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/api/categories');
        setCategories(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching categories", error);
        // Fallback mock data if API fails or is empty for display purposes
        setCategories([
          { _id: '1', name: 'Cobbler', description: 'Expert footwear repair, custom leather shoes & bags' },
          { _id: '2', name: 'Potter (Kumhar)', description: 'Traditional clay pots, earthen vessels, ceramics & sculpture' },
          { _id: '3', name: 'Tailor', description: 'Custom clothing, embroidery, alterations & traditional attire' },
          { _id: '4', name: 'Artisan', description: 'Handcrafted woodwork, paintings, jewelry & home décor' },
          { _id: '5', name: 'Small Vendor', description: 'Authentic local produce, spices, homemade snacks & crafts' }
        ]);
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen py-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Explore Categories</h1>
          <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">Find specialized local talent across various disciplines.</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <Link 
                key={category._id} 
                to={`/marketplace?category=${encodeURIComponent(category.name)}`}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 hover:shadow-md hover:border-primary transition-all group text-center"
              >
                <div className="mx-auto w-16 h-16 bg-indigo-50 dark:bg-indigo-900/40 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                  <Grid className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{category.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{category.description || 'Explore local offerings in this category.'}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
