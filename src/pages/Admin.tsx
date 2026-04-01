import React, { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, getDocs, query, where, doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Plus, Trash2, Edit2, ShieldCheck, AlertCircle, CheckCircle2, X, Search, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingScreenshots, setIsUploadingScreenshots] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    version: '1.0.0',
    developer: '',
    category: 'Utilities',
    platform: 'Windows',
    shortDescription: '',
    description: '',
    logoUrl: '',
    downloadUrl: '',
    isFeatured: false,
    isTrending: false,
    rating: 5,
    downloadCount: 0,
    screenshots: [] as string[],
    demoUrl: '',
    tags: [] as string[]
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Check if user is admin in Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().role === 'admin') {
            setIsAdmin(true);
          } else if (user.email === 'umarmayo990@gmail.com') {
            // Default admin fallback
            setIsAdmin(true);
          }
        } catch (error) {
          console.error('Error checking admin status:', error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const [softwareList, setSoftwareList] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryParentId, setNewCategoryParentId] = useState('');

  const fetchCategories = async () => {
    try {
      const snap = await getDocs(collection(db, 'categories'));
      const cats = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as { id: string, name: string, parentId?: string }));
      setCategories(cats);
      // Set default category if not set
      if (cats.length > 0 && !formData.category) {
        setFormData(prev => ({ ...prev, category: cats[0].name }));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const slug = newCategoryName.toLowerCase().trim().replace(/\s+/g, '-');
      const categoryData: any = {
        name: newCategoryName.trim(),
        slug
      };
      if (newCategoryParentId) {
        categoryData.parentId = newCategoryParentId;
      }
      await addDoc(collection(db, 'categories'), categoryData);
      setNewCategoryName('');
      setNewCategoryParentId('');
      setShowCategoryModal(false);
      fetchCategories();
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      // Using a custom alert or just logging since window.alert is also discouraged
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('File size should be less than 2MB.');
      return;
    }

    setIsUploadingLogo(true);
    try {
      const storageRef = ref(storage, `logos/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      setFormData(prev => ({ ...prev, logoUrl: downloadURL }));
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      let message = 'Failed to upload logo. Please try again.';
      if (error.code === 'storage/unauthorized') {
        message = 'Storage access denied. Please ensure Firebase Storage is enabled and rules allow uploads.';
      } else if (error.code === 'storage/quota-exceeded') {
        message = 'Storage quota exceeded.';
      }
      alert(`${message}\n\nError: ${error.message || error.code || 'Unknown error'}`);
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleScreenshotsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingScreenshots(true);
    const newScreenshots: string[] = [...(formData.screenshots || [])];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        if (file.size > 5 * 1024 * 1024) {
          alert(`File ${file.name} is too large (max 5MB).`);
          continue;
        }

        const storageRef = ref(storage, `screenshots/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        newScreenshots.push(downloadURL);
      }
      setFormData(prev => ({ ...prev, screenshots: newScreenshots }));
    } catch (error: any) {
      console.error('Error uploading screenshots:', error);
      alert('Failed to upload some screenshots. Please try again.');
    } finally {
      setIsUploadingScreenshots(false);
    }
  };

  const removeScreenshot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index)
    }));
  };

  const fetchSoftware = async () => {
    try {
      const snap = await getDocs(collection(db, 'software'));
      setSoftwareList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching software:', error);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchSoftware();
      fetchCategories();
    }
  }, [isAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    setIsSubmitting(true);
    try {
      const softwareData = {
        ...formData,
        updatedAt: serverTimestamp()
      };

      if (editingId) {
        await updateDoc(doc(db, 'software', editingId), softwareData);
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'software'), {
          ...softwareData,
          createdAt: serverTimestamp()
        });
      }

      setSuccess(true);
      setFormData({
        name: '',
        slug: '',
        version: '1.0.0',
        developer: '',
        category: 'Utilities',
        platform: 'Windows',
        shortDescription: '',
        description: '',
        logoUrl: '',
        downloadUrl: '',
        isFeatured: false,
        isTrending: false,
        rating: 5,
        downloadCount: 0,
        screenshots: [],
        demoUrl: '',
        tags: []
      });
      fetchSoftware();
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, editingId ? `software/${editingId}` : 'software');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      slug: item.slug,
      version: item.version,
      developer: item.developer,
      category: item.category,
      platform: item.platform,
      shortDescription: item.shortDescription,
      description: item.description || '',
      logoUrl: item.logoUrl || '',
      downloadUrl: item.downloadUrl || '',
      isFeatured: item.isFeatured || false,
      isTrending: item.isTrending || false,
      rating: item.rating || 5,
      downloadCount: item.downloadCount || 0,
      screenshots: item.screenshots || [],
      demoUrl: item.demoUrl || '',
      tags: item.tags || []
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this software?')) return;
    try {
      await deleteDoc(doc(db, 'software', id));
      fetchSoftware();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `software/${id}`);
    }
  };

  const seedDemoData = async () => {
    if (!isAdmin) return;
    setIsSubmitting(true);
    const demoSoftware = [
      {
        name: 'VLC Media Player',
        slug: 'vlc-media-player',
        version: '3.0.18',
        developer: 'VideoLAN',
        category: 'Multimedia',
        platform: 'Windows',
        shortDescription: 'Free and open source cross-platform multimedia player.',
        description: 'VLC is a free and open source cross-platform multimedia player and framework that plays most multimedia files as well as DVDs, Audio CDs, VCDs, and various streaming protocols.',
        logoUrl: 'https://picsum.photos/seed/vlc/200/200',
        downloadUrl: 'https://www.videolan.org/vlc/download-windows.html',
        isFeatured: true,
        isTrending: true,
        rating: 4.8,
        downloadCount: 1250000,
        tags: ['video', 'player', 'open-source', 'multimedia']
      },
      {
        name: 'Google Chrome',
        slug: 'google-chrome',
        version: '122.0.6261',
        developer: 'Google',
        category: 'Internet',
        platform: 'Windows',
        shortDescription: 'A fast, secure, and free web browser, built for the modern web.',
        description: 'Google Chrome is a cross-platform web browser developed by Google. It was first released in 2008 for Microsoft Windows, built with free software components from Apple WebKit and Mozilla Firefox.',
        logoUrl: 'https://picsum.photos/seed/chrome/200/200',
        downloadUrl: 'https://www.google.com/chrome/',
        isFeatured: true,
        isTrending: true,
        rating: 4.5,
        downloadCount: 5000000,
        tags: ['browser', 'google', 'internet', 'fast']
      },
      {
        name: 'Spotify',
        slug: 'spotify-android',
        version: '8.9.18',
        developer: 'Spotify AB',
        category: 'Multimedia',
        platform: 'Android',
        shortDescription: 'Music, podcasts, and videos from artists all over the world.',
        description: 'With Spotify, you have access to a world of free music, curated playlists, artists, and podcasts you love. Discover new music, podcasts, top songs or listen to your favorite artists, albums.',
        logoUrl: 'https://picsum.photos/seed/spotify/200/200',
        downloadUrl: 'https://www.spotify.com/download/',
        isFeatured: false,
        isTrending: true,
        rating: 4.7,
        downloadCount: 100000000
      },
      {
        name: 'Visual Studio Code',
        slug: 'vs-code-mac',
        version: '1.87.0',
        developer: 'Microsoft',
        category: 'Utilities',
        platform: 'Mac',
        shortDescription: 'Code editing. Redefined. Free. Built on open source.',
        description: 'Visual Studio Code is a code editor redefined and optimized for building and debugging modern web and cloud applications. Visual Studio Code is free and available on your favorite platform - Windows, macOS, and Linux.',
        logoUrl: 'https://picsum.photos/seed/vscode/200/200',
        downloadUrl: 'https://code.visualstudio.com/download',
        isFeatured: true,
        isTrending: false,
        rating: 4.9,
        downloadCount: 25000000
      },
      {
        name: 'Adobe Photoshop',
        slug: 'photoshop-mac',
        version: '2024',
        developer: 'Adobe',
        category: 'Multimedia',
        platform: 'Mac',
        shortDescription: 'The world’s best imaging and graphic design software.',
        description: 'Adobe Photoshop is a raster graphics editor developed and published by Adobe Inc. for Windows and macOS. It was originally created in 1987 by Thomas and John Knoll.',
        logoUrl: 'https://picsum.photos/seed/photoshop/200/200',
        downloadUrl: 'https://www.adobe.com/products/photoshop.html',
        isFeatured: true,
        isTrending: true,
        rating: 4.8,
        downloadCount: 1500000
      },
      {
        name: 'WhatsApp Messenger',
        slug: 'whatsapp-ios',
        version: '24.5.75',
        developer: 'Meta',
        category: 'Internet',
        platform: 'iOS',
        shortDescription: 'Simple. Personal. Real-time messaging.',
        description: 'WhatsApp from Meta is a FREE messaging and video calling app. It’s used by over 2B people in more than 180 countries. It’s simple, reliable, and private, so you can easily keep in touch with your friends and family.',
        logoUrl: 'https://picsum.photos/seed/whatsapp/200/200',
        downloadUrl: 'https://www.whatsapp.com/download',
        isFeatured: false,
        isTrending: true,
        rating: 4.6,
        downloadCount: 5000000000
      },
      {
        name: 'Avast Antivirus',
        slug: 'avast-windows',
        version: '24.2.6105',
        developer: 'Avast Software',
        category: 'Security',
        platform: 'Windows',
        shortDescription: 'Free antivirus and security for all your devices.',
        description: 'Avast Free Antivirus is a cloud-light, award-winning free security service packed with the largest threat-detection network, machine-learning virus protection, and home network security.',
        logoUrl: 'https://picsum.photos/seed/avast/200/200',
        downloadUrl: 'https://www.avast.com/free-antivirus-download',
        isFeatured: false,
        isTrending: false,
        rating: 4.4,
        downloadCount: 435000000
      },
      {
        name: 'Microsoft Word',
        slug: 'word-ios',
        version: '2.83',
        developer: 'Microsoft',
        category: 'Office',
        platform: 'iOS',
        shortDescription: 'Create, edit, and share documents on the go.',
        description: 'The trusted Word app lets you create, edit, view, and share your files with others quickly and easily. Send, view and edit Office docs attached to emails from your phone with this powerful word processing app from Microsoft.',
        logoUrl: 'https://picsum.photos/seed/word/200/200',
        downloadUrl: 'https://www.microsoft.com/microsoft-365/word',
        isFeatured: true,
        isTrending: false,
        rating: 4.7,
        downloadCount: 1000000000
      }
    ];

    try {
      for (const item of demoSoftware) {
        await addDoc(collection(db, 'software'), {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'software');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-6">
        <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle size={40} />
        </div>
        <h2 className="text-3xl font-black">Access Denied</h2>
        <p className="text-slate-500 dark:text-slate-400">
          You do not have administrative privileges to access this area.
        </p>
        <button
          onClick={() => window.history.back()}
          className="px-8 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-xl"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <ShieldCheck className="text-emerald-500" /> Admin Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <button
            onClick={seedDemoData}
            disabled={isSubmitting}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold text-sm transition-colors disabled:opacity-50"
          >
            Seed Demo Data
          </button>
          {success && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm"
            >
              <CheckCircle2 size={18} /> Success!
            </motion.div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-12">
        {/* Add New Software Section (Left) */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black flex items-center gap-2">
              {editingId ? <Edit2 className="text-amber-500" /> : <Plus className="text-emerald-500" />}
              {editingId ? 'Edit Software' : 'Add New Software'}
            </h2>
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    name: '', slug: '', version: '1.0.0', developer: '', category: 'Utilities',
                    platform: 'Windows', shortDescription: '', description: '', logoUrl: '',
                    downloadUrl: '', isFeatured: false, isTrending: false, rating: 5, downloadCount: 0,
                    screenshots: [], demoUrl: '', tags: []
                  });
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500">Software Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g. VLC Media Player"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500">Slug (URL Path)</label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g. vlc-media-player"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500">Version</label>
              <input
                type="text"
                required
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g. 3.0.18"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500">Developer</label>
              <input
                type="text"
                required
                value={formData.developer}
                onChange={(e) => setFormData({ ...formData, developer: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g. VideoLAN"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500">Platform</label>
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value as any })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
              >
                <option value="Windows">Windows</option>
                <option value="Mac">Mac</option>
                <option value="Android">Android</option>
                <option value="iOS">iOS</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-500">Category</label>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="text-xs font-bold text-emerald-500 hover:text-emerald-600 flex items-center gap-1"
                >
                  <Plus size={12} /> Add New
                </button>
              </div>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
              >
                {categories.length > 0 ? (
                  categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))
                ) : (
                  <>
                    <option value="Utilities">Utilities</option>
                    <option value="Security">Security</option>
                    <option value="Multimedia">Multimedia</option>
                    <option value="Internet">Internet</option>
                    <option value="Office">Office</option>
                    <option value="Games">Games</option>
                  </>
                )}
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Logo URL & Gallery</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="Logo URL..."
                />
                <label className="cursor-pointer group" title="Upload Logo">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={isUploadingLogo}
                  />
                  <div className={`h-full px-4 flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all ${isUploadingLogo ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    {isUploadingLogo ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <Upload size={20} />
                    )}
                  </div>
                </label>
                <label className="cursor-pointer group" title="Add Screenshots to Gallery">
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept="image/*"
                    onChange={handleScreenshotsUpload}
                    disabled={isUploadingScreenshots}
                  />
                  <div className={`h-full px-4 flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-xl transition-all border border-slate-200 dark:border-slate-700 ${isUploadingScreenshots ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    {isUploadingScreenshots ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <ImageIcon size={20} />
                    )}
                  </div>
                </label>
              </div>

              {/* Screenshots Preview */}
              {formData.screenshots && formData.screenshots.length > 0 && (
                <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {formData.screenshots.map((url, index) => (
                    <div key={index} className="relative aspect-video rounded-lg overflow-hidden group border border-slate-200 dark:border-slate-700">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeScreenshot(index)}
                        className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Live Demo URL (Optional)</label>
              <input
                type="url"
                value={formData.demoUrl}
                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="https://example.com/demo"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Download URL</label>
              <input
                type="url"
                value={formData.downloadUrl}
                onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="https://example.com/download"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Short Description</label>
              <input
                type="text"
                required
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="A brief summary of the software..."
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Full Description (Markdown)</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full h-48 px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Detailed description, features, etc..."
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-slate-500">Tags (Comma separated)</label>
              <input
                type="text"
                value={formData.tags.join(', ')}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag !== '') })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g. video, player, open-source"
              />
            </div>

            <div className="flex items-center gap-8 md:col-span-2 py-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-5 h-5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="font-bold">Featured Software</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isTrending}
                  onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })}
                  className="w-5 h-5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="font-bold">Trending Now</span>
              </label>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-4 text-white font-black rounded-2xl shadow-xl transition-all disabled:opacity-50 ${editingId ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/25' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25'}`}
              >
                {isSubmitting ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update Software' : 'Add Software to Database')}
              </button>
            </div>
          </form>
        </section>

        {/* Manage Software Section (Right) */}
        <section className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col">
          <h2 className="text-2xl font-black mb-8">Manage Software</h2>
          
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search software to edit..."
              value={adminSearchQuery}
              onChange={(e) => setAdminSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar min-h-[400px]">
            {softwareList
              .filter(item => 
                item.name.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
                item.category.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
                item.platform.toLowerCase().includes(adminSearchQuery.toLowerCase())
              )
              .map((item) => (
              <div key={item.id} className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <img src={item.logoUrl || `https://picsum.photos/seed/${item.slug}/100/100`} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="text-xs text-slate-500">{item.platform} • {item.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 hover:bg-amber-500/10 text-amber-500 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {softwareList.length > 0 && softwareList.filter(item => 
                item.name.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
                item.category.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
                item.platform.toLowerCase().includes(adminSearchQuery.toLowerCase())
              ).length === 0 && (
              <div className="text-center py-12 text-slate-500">
                No software matches your search.
              </div>
            )}
            {softwareList.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                No software found in database.
              </div>
            )}
          </div>
        </section>
      </div>
      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black">Add New Category</h3>
              <button onClick={() => setShowCategoryModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500">Category Name</label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="e.g. Productivity"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500">Parent Category (Optional)</label>
                <select
                  value={newCategoryParentId}
                  onChange={(e) => setNewCategoryParentId(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all"
                >
                  <option value="">None (Top Level)</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim()}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-500/25 transition-all disabled:opacity-50"
              >
                Create Category
              </button>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-500 mb-4">Existing Categories</h4>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {(() => {
                    const renderAdminCategories = (parentId: string | null = null, level = 0) => {
                      const filtered = categories.filter(c => (c.parentId || null) === parentId);
                      if (filtered.length === 0) return null;

                      return filtered.map(cat => (
                        <div key={cat.id} className="space-y-2">
                          <div 
                            className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl group"
                            style={{ marginLeft: `${level * 16}px` }}
                          >
                            <div className="flex flex-col">
                              <span className="text-sm font-bold">{cat.name}</span>
                            </div>
                            <button
                              onClick={() => handleDeleteCategory(cat.id, cat.name)}
                              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all"
                              title="Delete Category"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          {renderAdminCategories(cat.id, level + 1)}
                        </div>
                      ));
                    };

                    const rendered = renderAdminCategories();
                    return rendered || <div className="text-center py-4 text-xs text-slate-400">No categories found.</div>;
                  })()}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
