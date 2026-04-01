import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy, limit, startAfter, QueryConstraint } from 'firebase/firestore';
import { db } from '../firebase';
import SoftwareCard, { Software } from '../components/SoftwareCard';
import { Filter, Search, ChevronLeft, ChevronRight, SlidersHorizontal, Grid, List } from 'lucide-react';
import { motion } from 'motion/react';

export default function Listing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [software, setSoftware] = useState<Software[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const search = searchParams.get('search') || '';
  const platform = searchParams.get('platform') || '';
  const category = searchParams.get('category') || '';
  const subcategory = searchParams.get('subcategory') || '';
  const trending = searchParams.get('trending') === 'true';
  const featured = searchParams.get('featured') === 'true';
  const sort = searchParams.get('sort') || 'latest';

  useEffect(() => {
    const fetchSoftware = async () => {
      setLoading(true);
      try {
        const softwareRef = collection(db, 'software');
        const constraints: QueryConstraint[] = [];

        if (platform) constraints.push(where('platform', '==', platform));
        if (category) constraints.push(where('category', '==', category));
        if (subcategory) constraints.push(where('subcategory', '==', subcategory));
        if (trending) constraints.push(where('isTrending', '==', true));
        if (featured) constraints.push(where('isFeatured', '==', true));

        if (sort === 'latest') {
          constraints.push(orderBy('createdAt', 'desc'));
        } else if (sort === 'popular') {
          constraints.push(orderBy('downloadCount', 'desc'));
        } else if (sort === 'rating') {
          constraints.push(orderBy('rating', 'desc'));
        }

        const q = query(softwareRef, ...constraints, limit(20));
        const snap = await getDocs(q);
        let results = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Software));

        // Client-side search (Firestore doesn't support full-text search natively without third party)
        if (search) {
          const lowerSearch = search.toLowerCase();
          results = results.filter(item =>
            item.name.toLowerCase().includes(lowerSearch) ||
            item.shortDescription.toLowerCase().includes(lowerSearch)
          );
        }

        setSoftware(results);
      } catch (error) {
        console.error('Error fetching software listing:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSoftware();
  }, [search, platform, category, subcategory, trending, featured, sort]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snap = await getDocs(collection(db, 'categories'));
        const allCats = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as { id: string, name: string, parentId?: string }));
        setCategories(allCats.filter(c => !c.parentId));
        setSubcategories(allCats.filter(c => c.parentId).map(c => ({
          id: c.id,
          name: c.name,
          categoryName: allCats.find(p => p.id === c.parentId)?.name || ''
        })));
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const updateParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            {search ? `Search results for "${search}"` : platform ? `${platform} Software` : 'All Software'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Showing {software.length} applications
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 flex items-center">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-emerald-500 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-emerald-500 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <List size={18} />
            </button>
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          >
            <option value="latest">Latest Updates</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6 text-emerald-500">
              <SlidersHorizontal size={18} />
              <h3 className="font-bold">Filters</h3>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
                <div className="space-y-2">
                  {['Windows', 'Mac', 'Android', 'iOS'].map(p => (
                    <label key={p} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={platform === p}
                        onChange={() => updateParam('platform', platform === p ? '' : p)}
                        className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span className={`text-sm font-medium transition-colors ${platform === p ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                        {p}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Category</h4>
                <div className="space-y-2">
                  {categories.length > 0 ? (
                    categories.map(c => (
                      <label key={c.id} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={category === c.name}
                          onChange={() => {
                            updateParam('category', category === c.name ? '' : c.name);
                            updateParam('subcategory', '');
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span className={`text-sm font-medium transition-colors ${category === c.name ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                          {c.name}
                        </span>
                      </label>
                    ))
                  ) : (
                    ['Security', 'Utilities', 'Multimedia', 'Internet', 'Office', 'Games'].map(c => (
                      <label key={c} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={category === c}
                          onChange={() => {
                            updateParam('category', category === c ? '' : c);
                            updateParam('subcategory', '');
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span className={`text-sm font-medium transition-colors ${category === c ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                          {c}
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {category && subcategories.filter(s => s.categoryName === category).length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Sub-Category</h4>
                  <div className="space-y-2">
                    {subcategories
                      .filter(s => s.categoryName === category)
                      .map(s => (
                        <label key={s.id} className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={subcategory === s.name}
                            onChange={() => updateParam('subcategory', subcategory === s.name ? '' : s.name)}
                            className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span className={`text-sm font-medium transition-colors ${subcategory === s.name ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                            {s.name}
                          </span>
                        </label>
                      ))
                    }
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Status</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={trending}
                      onChange={() => updateParam('trending', trending ? '' : 'true')}
                      className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className={`text-sm font-medium transition-colors ${trending ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                      Trending
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={() => updateParam('featured', featured ? '' : 'true')}
                      className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className={`text-sm font-medium transition-colors ${featured ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-400 group-hover:text-emerald-500'}`}>
                      Featured
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSearchParams({})}
              className="w-full mt-8 py-2 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors border border-dashed border-slate-200 dark:border-slate-800 rounded-xl"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center min-h-[40vh]">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : software.length > 0 ? (
            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" : "space-y-4"}>
              {software.map(item => (
                <SoftwareCard key={item.id} software={item} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
                <Search size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">No software found</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                We couldn't find any software matching your criteria. Try adjusting your filters or search query.
              </p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-6 px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
