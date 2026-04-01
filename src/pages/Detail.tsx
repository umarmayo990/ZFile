import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, limit, addDoc, serverTimestamp, doc, updateDoc, increment, deleteDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType, loginWithGoogle } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Software } from '../components/SoftwareCard';
import { Star, Download, Calendar, User, CheckCircle2, Monitor, Smartphone, Laptop, Apple, ChevronRight, MessageSquare, ShieldCheck, Share2, Heart, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';

interface ExtendedSoftware extends Software {
  description?: string;
  downloadUrl?: string;
  screenshots?: string[];
  demoUrl?: string;
}

interface Review {
  id: string;
  softwareId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export default function Detail() {
  const { slug } = useParams<{ slug: string }>();
  const [software, setSoftware] = useState<ExtendedSoftware | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeScreenshot, setActiveScreenshot] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isShared, setIsShared] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const checkFavorite = async () => {
      if (!user || !software) {
        setIsFavorited(false);
        setFavoriteId(null);
        return;
      }
      try {
        const favoritesRef = collection(db, 'favorites');
        const q = query(favoritesRef, where('userId', '==', user.uid), where('softwareId', '==', software.id));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setIsFavorited(true);
          setFavoriteId(snap.docs[0].id);
        } else {
          setIsFavorited(false);
          setFavoriteId(null);
        }
      } catch (error) {
        console.error('Error checking favorite status:', error);
      }
    };
    checkFavorite();
  }, [user, software]);

  const toggleFavorite = async () => {
    if (!user) {
      loginWithGoogle();
      return;
    }
    if (!software) return;

    try {
      if (isFavorited && favoriteId) {
        await deleteDoc(doc(db, 'favorites', favoriteId));
        setIsFavorited(false);
        setFavoriteId(null);
      } else {
        const favoriteData = {
          userId: user.uid,
          softwareId: software.id,
          createdAt: serverTimestamp()
        };
        const docRef = await addDoc(collection(db, 'favorites'), favoriteData);
        setIsFavorited(true);
        setFavoriteId(docRef.id);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'favorites');
    }
  };

  useEffect(() => {
    const fetchDetail = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const softwareRef = collection(db, 'software');
        const q = query(softwareRef, where('slug', '==', slug), limit(1));
        const snap = await getDocs(q);

        if (!snap.empty) {
          const data = { id: snap.docs[0].id, ...snap.docs[0].data() } as ExtendedSoftware;
          setSoftware(data);

          // Fetch reviews
          const reviewsRef = collection(db, 'reviews');
          const rq = query(reviewsRef, where('softwareId', '==', data.id), limit(10));
          const rsnap = await getDocs(rq);
          setReviews(rsnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
        }
      } catch (error) {
        console.error('Error fetching software detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  const handleDownload = async () => {
    if (!software) return;
    try {
      const softwareDoc = doc(db, 'software', software.id);
      await updateDoc(softwareDoc, {
        downloadCount: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `software/${software.id}`);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !software) return;

    setIsSubmitting(true);
    try {
      const reviewData = {
        softwareId: software.id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        rating: newReview.rating,
        comment: newReview.comment,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reviews'), reviewData);
      setNewReview({ rating: 5, comment: '' });

      // Refresh reviews
      const reviewsRef = collection(db, 'reviews');
      const rq = query(reviewsRef, where('softwareId', '==', software.id), limit(10));
      const rsnap = await getDocs(rq);
      setReviews(rsnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));

    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShare = async () => {
    if (!software) return;
    const shareData = {
      title: software.name,
      text: software.shortDescription,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setIsShared(true);
        setTimeout(() => setIsShared(false), 2000);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Error sharing:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!software) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-black mb-4">Software not found</h2>
        <Link to="/listing" className="text-emerald-500 font-bold hover:underline">Back to listing</Link>
      </div>
    );
  }

  const screenshots = software.screenshots && software.screenshots.length > 0 
    ? software.screenshots 
    : (software.isFeatured ? [
        `https://picsum.photos/seed/${software.slug}-1/800/450`,
        `https://picsum.photos/seed/${software.slug}-2/800/450`,
        `https://picsum.photos/seed/${software.slug}-3/800/450`,
      ] : [`https://picsum.photos/seed/${software.slug}/800/450`]);

  return (
    <div className="space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-emerald-500">Home</Link>
        <ChevronRight size={14} />
        <Link to={`/listing?platform=${software.platform}`} className="hover:text-emerald-500">{software.platform}</Link>
        <ChevronRight size={14} />
        <span className="text-slate-900 dark:text-slate-100">{software.name}</span>
      </nav>

      {/* Header Section */}
      <section className="flex flex-col md:flex-row gap-8 items-start">
        <img
          src={software.logoUrl || `https://picsum.photos/seed/${software.slug}/200/200`}
          alt={software.name}
          className="w-32 h-32 md:w-48 md:h-48 rounded-3xl object-cover bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800"
          referrerPolicy="no-referrer"
        />
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              {software.platform === 'Windows' && <Monitor size={14} />}
              {software.platform === 'Mac' && <Apple size={14} />}
              {software.platform === 'Android' && <Smartphone size={14} />}
              {software.platform === 'iOS' && <Laptop size={14} />}
              {software.platform}
            </span>
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-bold text-slate-500">
              v{software.version}
            </span>
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-bold text-slate-500">
              {software.category}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">{software.name}</h1>
          <p className="text-xl text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            {software.shortDescription}
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-2">
            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={20} fill={i < Math.floor(software.rating) ? "currentColor" : "none"} />
                ))}
              </div>
              <span className="text-lg font-bold">{software.rating.toFixed(1)}</span>
              <span className="text-slate-400 text-sm">({reviews.length} reviews)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <Download size={20} />
              <span className="font-bold">{software.downloadCount.toLocaleString()}</span>
              <span className="text-sm">downloads</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full md:w-auto">
          {software.demoUrl && (
            <a
              href={software.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-64 px-8 py-4 bg-white dark:bg-slate-900 border-2 border-emerald-500 text-emerald-500 hover:bg-emerald-50 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3"
            >
              <ExternalLink size={24} /> Live Demo
            </a>
          )}
          <a
            href={software.downloadUrl || software.logoUrl || 'https://picsum.photos/seed/download/100/100'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleDownload}
            className="w-full md:w-64 px-8 py-5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-3"
          >
            <Download size={24} /> Download Now
          </a>
          <div className="flex gap-2">
            <button
              onClick={toggleFavorite}
              className={`flex-1 py-3 border rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                isFavorited
                  ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <Heart size={18} fill={isFavorited ? "currentColor" : "none"} />
              {isFavorited ? 'Favorited' : 'Favorite'}
            </button>
            <button
              onClick={handleShare}
              className={`flex-1 py-3 border rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                isShared
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <Share2 size={18} />
              {isShared ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
      </section>

      {/* Screenshots Gallery */}
      <section className="space-y-4">
        <div className="relative aspect-video rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <img
            src={screenshots[activeScreenshot]}
            alt={`${software.name} screenshot ${activeScreenshot + 1}`}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {screenshots.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveScreenshot(i)}
              className={`relative flex-shrink-0 w-32 aspect-video rounded-xl overflow-hidden border-2 transition-all ${activeScreenshot === i ? 'border-emerald-500 scale-95' : 'border-transparent opacity-60 hover:opacity-100'}`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      </section>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Description */}
          <section className="prose prose-slate dark:prose-invert max-w-none">
            <h2 className="text-2xl font-black mb-6">Description & Features</h2>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
              <ReactMarkdown>
                {software.description || "No detailed description available."}
              </ReactMarkdown>
            </div>
          </section>

          {/* Tags */}
          {software.tags && software.tags.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-black">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {software.tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-sm font-medium hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors cursor-default">
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black">User Reviews</h2>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm font-bold">
                <MessageSquare size={16} /> {reviews.length} Comments
              </div>
            </div>

            {user ? (
              <form onSubmit={handleSubmitReview} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <span className="font-bold">Your Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className={`p-1 transition-colors ${newReview.rating >= star ? 'text-amber-500' : 'text-slate-300'}`}
                      >
                        <Star size={24} fill={newReview.rating >= star ? "currentColor" : "none"} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  placeholder="Write your review here..."
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all"
                  required
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="bg-slate-100 dark:bg-slate-800 rounded-3xl p-8 text-center">
                <p className="text-slate-500 dark:text-slate-400 mb-4">You must be signed in to leave a review.</p>
                <button onClick={() => loginWithGoogle()} className="px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl">Sign In</button>
              </div>
            )}

            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center font-bold">
                        {review.userName[0]}
                      </div>
                      <div>
                        <h4 className="font-bold">{review.userName}</h4>
                        <p className="text-xs text-slate-400">
                          {review.createdAt?.seconds ? format(new Date(review.createdAt.seconds * 1000), 'MMM dd, yyyy') : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Info */}
        <aside className="space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6">
            <h3 className="text-xl font-black flex items-center gap-2">
              <ShieldCheck className="text-emerald-500" /> Technical Info
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Version</span>
                <span className="text-sm font-bold">{software.version}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Developer</span>
                <span className="text-sm font-bold">{software.developer}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Platform</span>
                <span className="text-sm font-bold">{software.platform}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Category</span>
                <span className="text-sm font-bold">{software.category}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Updated</span>
                <span className="text-sm font-bold">Mar 19, 2026</span>
              </div>
            </div>

            <div className="pt-4">
              <h4 className="text-sm font-bold mb-4 flex items-center gap-2">
                <Monitor size={16} /> System Requirements
              </h4>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li className="flex justify-between"><span>OS:</span> <span className="font-medium text-slate-900 dark:text-slate-100">Windows 10/11</span></li>
                <li className="flex justify-between"><span>CPU:</span> <span className="font-medium text-slate-900 dark:text-slate-100">Intel i3 or better</span></li>
                <li className="flex justify-between"><span>RAM:</span> <span className="font-medium text-slate-900 dark:text-slate-100">4 GB</span></li>
                <li className="flex justify-between"><span>Disk:</span> <span className="font-medium text-slate-900 dark:text-slate-100">500 MB</span></li>
              </ul>
            </div>
          </div>

          <div className="bg-emerald-500 rounded-3xl p-8 text-white">
            <h3 className="text-xl font-black mb-4">Safe & Secure</h3>
            <p className="text-sm text-emerald-100 leading-relaxed mb-6">
              All software on ZFile is manually tested and verified for viruses and malware.
            </p>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <CheckCircle2 size={16} /> 100% Virus Free
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
