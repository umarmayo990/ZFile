import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Heart, Users, Globe, Award } from 'lucide-react';
import { motion } from 'motion/react';

export default function About() {
  const stats = [
    { label: 'Software Apps', value: '10,000+' },
    { label: 'Monthly Users', value: '2M+' },
    { label: 'Daily Downloads', value: '50K+' },
    { label: 'Safety Rating', value: '100%' },
  ];

  const values = [
    {
      icon: <ShieldCheck className="text-emerald-500" size={32} />,
      title: 'Security First',
      description: 'Every piece of software on our platform undergoes rigorous manual and automated security checks to ensure it is 100% virus-free.'
    },
    {
      icon: <Zap className="text-emerald-500" size={32} />,
      title: 'High Performance',
      description: 'Our global CDN ensures that your downloads are delivered at the maximum speed possible, no matter where you are in the world.'
    },
    {
      icon: <Heart className="text-emerald-500" size={32} />,
      title: 'User Centric',
      description: 'We build our platform with the user in mind, focusing on simplicity, clarity, and a seamless experience across all devices.'
    }
  ];

  return (
    <div className="space-y-24 py-12">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-block px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-sm font-bold uppercase tracking-wider"
        >
          Our Story
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-black tracking-tight leading-tight"
        >
          Making software <br />
          <span className="text-emerald-500">accessible & safe</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed"
        >
          Founded in 2024, ZFile was born out of a simple mission: to create a trusted destination where anyone can find and download software without worrying about malware or complex installers.
        </motion.p>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-xl shadow-slate-200/20 dark:shadow-none"
          >
            <div className="text-3xl md:text-4xl font-black text-emerald-500 mb-2">{stat.value}</div>
            <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">{stat.label}</div>
          </motion.div>
        ))}
      </section>

      {/* Content Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl md:text-4xl font-black">Why ZFile?</h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            The internet is full of software repositories, but many are cluttered with ads, misleading "Download" buttons, and potentially unwanted programs. We decided to change that.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                < Award size={14} />
              </div>
              <span className="font-bold">Verified Developers Only</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                < Globe size={14} />
              </div>
              <span className="font-bold">Global Infrastructure</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                < Users size={14} />
              </div>
              <span className="font-bold">Community Driven Reviews</span>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-square rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src="https://picsum.photos/seed/office/800/800"
              alt="ZFile Team"
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-emerald-500 rounded-3xl -z-10"></div>
        </div>
      </section>

      {/* Values Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-black">Our Core Values</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            These principles guide everything we do, from the software we list to the way we build our platform.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((value, i) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-4"
            >
              <div className="mb-4">{value.icon}</div>
              <h3 className="text-xl font-bold">{value.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-slate-900 dark:bg-emerald-900/20 rounded-[3rem] p-12 md:p-20 text-center space-y-8 text-white">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight">Ready to explore?</h2>
        <p className="text-slate-400 max-w-xl mx-auto">
          Join millions of users who trust ZFile for their software needs. Safe, fast, and always free.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <Link
            to="/listing"
            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-500/20"
          >
            Browse Software
          </Link>
          <Link
            to="/contact"
            className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl transition-all backdrop-blur-md"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}
