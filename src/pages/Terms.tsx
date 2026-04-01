import React from 'react';
import { FileText, ShieldCheck, Scale, AlertCircle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Terms() {
  const sections = [
    {
      icon: <CheckCircle2 className="text-emerald-500" size={24} />,
      title: '1. Acceptance of Terms',
      content: 'By accessing and using ZFile, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using ZFile services, you shall be subject to any posted guidelines or rules applicable to such services.'
    },
    {
      icon: <ShieldCheck className="text-emerald-500" size={24} />,
      title: '2. Use License',
      content: 'Permission is granted to temporarily download one copy of the materials (information or software) on ZFile\'s website for personal, non-commercial transitory viewing only.'
    },
    {
      icon: <AlertCircle className="text-emerald-500" size={24} />,
      title: '3. Disclaimer',
      content: 'The materials on ZFile\'s website are provided on an \'as is\' basis. ZFile makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability.'
    },
    {
      icon: <Scale className="text-emerald-500" size={24} />,
      title: '4. Limitations',
      content: 'In no event shall ZFile or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on ZFile\'s website.'
    },
    {
      icon: <FileText className="text-emerald-500" size={24} />,
      title: '5. Accuracy of Materials',
      content: 'The materials appearing on ZFile\'s website could include technical, typographical, or photographic errors. ZFile does not warrant that any of the materials on its website are accurate, complete or current.'
    },
    {
      icon: <HelpCircle className="text-emerald-500" size={24} />,
      title: '6. Links',
      content: 'ZFile has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by ZFile of the site.'
    }
  ];

  return (
    <div className="py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16 space-y-4"
      >
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">Terms of Service</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">
          Last updated: March 20, 2026
        </p>
      </motion.div>

      <div className="space-y-12">
        <section className="prose dark:prose-invert max-w-none">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
            Please read these Terms of Service ("Terms", "Terms of Service") carefully before using the ZFile website (the "Service") operated by ZFile ("us", "we", or "our"). Your access to and use of the Service is conditioned on your acceptance of and compliance with these Terms.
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
              className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm"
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

        <section className="bg-slate-900 dark:bg-emerald-900/20 rounded-[2rem] p-8 md:p-12 text-white space-y-6">
          <h2 className="text-2xl font-bold">Governing Law</h2>
          <p className="text-slate-300 leading-relaxed">
            These terms and conditions are governed by and construed in accordance with the laws of the jurisdiction in which ZFile operates and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
          </p>
          <div className="pt-6 border-t border-white/10">
            <p className="text-sm text-slate-400">
              If you have any questions about these Terms, please contact us at <a href="mailto:legal@zfile.com" className="text-emerald-400 hover:underline font-bold">legal@zfile.com</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
