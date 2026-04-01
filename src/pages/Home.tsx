import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import SoftwareCard, { Software } from '../components/SoftwareCard';
import { motion } from 'motion/react';
import { TrendingUp, Star, Clock, ChevronRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [featured, setFeatured] = useState<Software[]>([]);
  const [trending, setTrending] = useState<Software[]>([]);
  const [latest, setLatest] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const softwareRef = collection(db, 'software');

        // Featured
        const featuredQuery = query(softwareRef, where('isFeatured', '==', true), limit(4));
        const featuredSnap = await getDocs(featuredQuery);
        setFeatured(featuredSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Software)));

        // Trending
        const trendingQuery = query(softwareRef, where('isTrending', '==', true), limit(8));
        const trendingSnap = await getDocs(trendingQuery);
        setTrending(trendingSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Software)));

        // Latest
        const latestQuery = query(softwareRef, orderBy('createdAt', 'desc'), limit(8));
        const latestSnap = await getDocs(latestQuery);
        setLatest(latestSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Software)));

      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-16">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6"
          >
            <Zap size={14} /> New Release
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-[1.1]"
          >
            Download the <span className="text-emerald-500">Best Software</span> for Any Device.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 mb-8 leading-relaxed"
          >
            Safe, fast, and verified downloads. Explore thousands of applications for Windows, Mac, Android, and iOS.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/listing" className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/25">
              Browse All Software
            </Link>
            <Link to="/listing?trending=true" className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl font-bold transition-all backdrop-blur-sm">
              Trending Now
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Section */}
      {featured.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center">
                <Star size={24} fill="currentColor" />
              </div>
              <h2 className="text-2xl font-black">Featured Software</h2>
            </div>
            <Link to="/listing?featured=true" className="text-sm font-bold text-emerald-500 flex items-center gap-1 hover:underline">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map(item => (
              <SoftwareCard key={item.id} software={item} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Section */}
      {trending.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-500/10 text-rose-500 rounded-xl flex items-center justify-center">
                <TrendingUp size={24} />
              </div>
              <h2 className="text-2xl font-black">Trending Downloads</h2>
            </div>
            <Link to="/listing?trending=true" className="text-sm font-bold text-emerald-500 flex items-center gap-1 hover:underline">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map(item => (
              <SoftwareCard key={item.id} software={item} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Updates Section */}
      {latest.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center">
                <Clock size={24} />
              </div>
              <h2 className="text-2xl font-black">Latest Updates</h2>
            </div>
            <Link to="/listing?sort=latest" className="text-sm font-bold text-emerald-500 flex items-center gap-1 hover:underline">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {latest.map(item => (
              <SoftwareCard key={item.id} software={item} />
            ))}
          </div>
        </section>
      )}

      {/* Newsletter Section */}
      <section className="bg-emerald-500 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-md text-center md:text-left">
          <h2 className="text-3xl font-black mb-4">Never miss an update.</h2>
          <p className="text-emerald-100">Subscribe to our newsletter and get the latest software releases directly in your inbox.</p>
        </div>
        <form className="flex flex-col sm:flex-row w-full max-w-md gap-4 sm:gap-2" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full sm:flex-1 px-6 py-4 bg-white/20 border border-white/30 rounded-2xl placeholder:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-white transition-all"
          />
          <button className="w-full sm:w-auto px-8 py-4 bg-white text-emerald-500 font-bold rounded-2xl hover:bg-emerald-50 transition-colors whitespace-nowrap">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
