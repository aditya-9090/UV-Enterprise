import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function PageHero({ badge = "", title = "", description = "" }) {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 pt-20 pb-16 text-center relative z-10">
      {badge && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="hero-badge mb-8 inline-flex"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </motion.div>
      )}
      
      <motion.h1 
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
        className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight"
      >
        {title}
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
        className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
      >
        {description}
      </motion.p>
    </section>
  );
}
