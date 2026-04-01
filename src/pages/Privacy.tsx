import React from 'react';
import { Shield, Lock, Eye, FileText, Bell, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export default function Privacy() {
  const sections = [
    {
      icon: <Eye className="text-emerald-500" size={24} />,
      title: 'Information We Collect',
      content: 'We collect information you provide directly to us, such as when you create an account, download software, or contact us for support. This may include your name, email address, and any other information you choose to provide.'
    },
    {
      icon: <Globe className="text-emerald-500" size={24} />,
      title: 'Log Data',
      content: 'When you visit our website, our servers may automatically log the standard data provided by your web browser. It may include your computer’s Internet Protocol (IP) address, your browser type and version, the pages you visit, the time and date of your visit, and other statistics.'
    },
    {
      icon: <Lock className="text-emerald-500" size={24} />,
      title: 'How We Use Your Information',
      content: 'We use the information we collect to provide, maintain, and improve our services, to develop new ones, and to protect ZFile and our users. We also use this information to offer you tailored content – like giving you more relevant search results and ads.'
    },
    {
      icon: <Shield className="text-emerald-500" size={24} />,
      title: 'Data Security',
      content: 'We take the security of your data seriously and implement a variety of security measures to maintain the safety of your personal information. However, please be aware that no method of transmission over the internet is 100% secure.'
    },
    {
      icon: <FileText className="text-emerald-500" size={24} />,
      title: 'Third-Party Services',
      content: 'We may employ third-party companies and individuals due to the following reasons: To facilitate our Service; To provide the Service on our behalf; To perform Service-related services; or To assist us in analyzing how our Service is used.'
    },
    {
      icon: <Bell className="text-emerald-500" size={24} />,
      title: 'Changes to This Policy',
      content: 'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically for any changes.'
    }
  ];

  return (
    <div className="py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16 space-y-4"
      >
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">Privacy Policy</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">
          Last updated: March 20, 2026
        </p>
      </motion.div>

      <div className="space-y-12">
        <section className="prose dark:prose-invert max-w-none">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
            Your privacy is important to us. It is ZFile's policy to respect your privacy regarding any information we may collect from you across our website, and other sites we own and operate.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4"
            >
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                {section.icon}
              </div>
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        <section className="bg-emerald-500/5 border border-emerald-500/20 rounded-3xl p-8 md:p-12 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Shield className="text-emerald-500" />
            Contact Us About Privacy
          </h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us at:
          </p>
          <div className="flex flex-col md:flex-row gap-4 md:gap-12">
            <div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Email</div>
              <a href="mailto:privacy@zfile.com" className="text-emerald-500 font-bold hover:underline">
                privacy@zfile.com
              </a>
            </div>
            <div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Address</div>
              <div className="font-bold">123 Software Lane, Tech City, TC 12345</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
