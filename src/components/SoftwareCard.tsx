import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Download, Monitor, Smartphone, Laptop, Apple } from 'lucide-react';
import { motion } from 'motion/react';

export interface Software {
  id: string;
  name: string;
  slug: string;
  version: string;
  developer: string;
  category: string;
  platform: 'Windows' | 'Mac' | 'Android' | 'iOS';
  shortDescription: string;
  logoUrl: string;
  downloadUrl?: string;
  rating: number;
  downloadCount: number;
  isFeatured?: boolean;
  tags?: string[];
}

interface SoftwareCardProps {
  software: Software;
}

const platformIcons = {
  Windows: <Monitor size={14} />,
  Mac: <Apple size={14} />,
  Android: <Smartphone size={14} />,
  iOS: <Laptop size={14} />,
};

export default function SoftwareCard({ software }: SoftwareCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300"
    >
      <Link to={`/software/${software.slug}`} className="block p-5">
        <div className="flex items-start gap-4 mb-4">
          <img
            src={software.logoUrl || `https://picsum.photos/seed/${software.slug}/100/100`}
            alt={software.name}
            className="w-16 h-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-800"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                {platformIcons[software.platform]} {software.platform}
              </span>
              <span className="text-[10px] font-medium text-slate-400">v{software.version}</span>
            </div>
            <h3 className="text-lg font-bold truncate group-hover:text-emerald-500 transition-colors">
              {software.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {software.shortDescription}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-amber-500">
              <Star size={14} fill="currentColor" />
              <span className="text-xs font-bold">{software.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <Download size={14} />
              <span className="text-xs font-medium">{software.downloadCount.toLocaleString()}</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-500 group-hover:underline">
            View Details
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
