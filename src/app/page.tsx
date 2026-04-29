"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key, Shield, Zap, Globe, Lock, Eye, EyeOff,
  ArrowRight, Check, Sparkles, Fingerprint, Menu, X,
} from "lucide-react";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-pink-50" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-pink-200/20 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-32">
          {/* Nav */}
          <nav className="flex items-center justify-between mb-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
                <Key size={20} className="text-white" />
              </div>
              <span className="text-xl font-bold">Alopen</span>
            </div>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-slate-600 hover:text-purple-600 transition-colors">Features</a>
              <a href="#how" className="text-sm text-slate-600 hover:text-purple-600 transition-colors">How it Works</a>
              <a href="#pricing" className="text-sm text-slate-600 hover:text-purple-600 transition-colors">Pricing</a>
              <a href="/login" className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-200 rounded-xl hover:bg-purple-50 transition-colors">
                Log In
              </a>
              <a href="/signup" className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl hover:opacity-90 transition-opacity">
                Get Started Free
              </a>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </nav>

          {/* Mobile menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                className="md:hidden bg-white rounded-2xl p-6 mb-8 border border-slate-100 shadow-lg"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="flex flex-col gap-4">
                  <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-slate-600 font-medium">Features</a>
                  <a href="#how" onClick={() => setMobileMenuOpen(false)} className="text-slate-600 font-medium">How it Works</a>
                  <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-slate-600 font-medium">Pricing</a>
                  <hr className="border-slate-100" />
                  <a href="/login" className="text-purple-600 font-medium">Log In</a>
                  <a href="/signup" className="px-4 py-3 text-center font-medium text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl">
                    Get Started Free
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hero content */}
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-6">
                <Sparkles size={14} />
                One identity for every website
              </div>

              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                Never create
                <br />
                <span className="text-gradient">another account</span>
              </h1>

              <p className="text-xl text-slate-500 mb-8 leading-relaxed">
                Alopen automatically generates credentials, fills signup forms,
                and logs you in — to any website, instantly. One click. Zero friction.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="/signup"
                  className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl hover:opacity-90 transition-opacity shadow-lg shadow-purple-200"
                >
                  Start Free →
                </a>
                <a
                  href="#how"
                  className="px-8 py-4 text-lg font-semibold text-slate-700 glass rounded-2xl hover:bg-white transition-colors"
                >
                  See How
                </a>
              </div>

              <p className="text-sm text-slate-400 mt-4">
                Free for up to 50 sites · No credit card required
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl font-bold mb-4">
              Everything you need, <span className="text-gradient">nothing you don&apos;t</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Alopen handles your entire identity lifecycle — from creating accounts to logging in every day.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap size={24} />,
                title: "Instant Account Creation",
                desc: "Visit any signup page and Alopen generates a unique username, email alias, and strong password — then fills the form for you.",
              },
              {
                icon: <Fingerprint size={24} />,
                title: "One-Click Login",
                desc: "Detects login forms on any website and auto-fills your saved credentials. Optional auto-submit for power users.",
              },
              {
                icon: <Shield size={24} />,
                title: "AES-256 Encrypted Vault",
                desc: "All credentials are encrypted with AES-256-GCM before storage. Your master password never leaves your device.",
              },
              {
                icon: <Globe size={24} />,
                title: "Email Aliases",
                desc: "Generate unique email aliases for every site. Stop spam and track who leaked your email.",
              },
              {
                icon: <Lock size={24} />,
                title: "Breach Detection",
                desc: "Monitors your credentials against known data breaches and alerts you instantly if you need to change a password.",
              },
              {
                icon: <Key size={24} />,
                title: "Share Securely",
                desc: "Share credentials with team members or family via encrypted, time-limited links. No more sharing passwords in chat.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                className="bg-white rounded-2xl p-8 border border-slate-100 hover:border-purple-100 hover:shadow-lg transition-all group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-pink-50 flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it Works ─── */}
      <section id="how" className="py-24 px-6 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl font-bold mb-4">How it works</h2>
            <p className="text-slate-500 text-lg">Three steps. Zero friction.</p>
          </motion.div>

          <div className="space-y-12">
            {[
              {
                step: "01",
                title: "Install the extension",
                desc: "Add Alopen to Chrome or Firefox. Create your vault with a master password.",
                icon: "🧩",
              },
              {
                step: "02",
                title: "Visit any website",
                desc: "Alopen detects signup and login forms automatically. Click the purple key icon that appears.",
                icon: "🌐",
              },
              {
                step: "03",
                title: "Done. Seriously.",
                desc: "Credentials are generated, encrypted, and saved. You&apos;re logged in instantly. Next time? Auto-filled.",
                icon: "✨",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                className="flex items-start gap-6"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-2xl flex-shrink-0 shadow-lg shadow-purple-200">
                  {item.icon}
                </div>
                <div>
                  <span className="text-xs font-bold text-purple-600 tracking-widest uppercase">Step {item.step}</span>
                  <h3 className="text-xl font-bold text-slate-800 mt-1">{item.title}</h3>
                  <p className="text-slate-500 mt-1">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl font-bold mb-4">
              Simple, <span className="text-gradient">transparent</span> pricing
            </h2>
            <p className="text-slate-500 text-lg">Start free. Upgrade when you need more.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                features: ["Up to 50 sites", "AES-256 encryption", "Browser extension", "Password generator", "Health score"],
                cta: "Get Started",
                popular: false,
              },
              {
                name: "Pro",
                price: "$4",
                period: "/month",
                features: ["Unlimited sites", "Email aliases", "Breach detection", "Share credentials", "Priority support"],
                cta: "Start Pro Trial",
                popular: true,
              },
              {
                name: "Family",
                price: "$7",
                period: "/month",
                features: ["Up to 5 members", "Shared vaults", "Family dashboard", "Everything in Pro", "Admin controls"],
                cta: "Start Family Trial",
                popular: false,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                className={`rounded-2xl p-8 border-2 transition-all ${
                  plan.popular
                    ? "border-purple-400 bg-white shadow-xl shadow-purple-100 scale-105 relative"
                    : "border-slate-100 bg-white hover:border-purple-200"
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-purple-600 to-pink-500 text-white text-xs font-bold rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="text-lg font-bold text-slate-800">{plan.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <Check size={16} className="text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="/signup"
                  className={`block text-center py-3 rounded-xl font-semibold transition-all ${
                    plan.popular
                      ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white hover:opacity-90"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {plan.cta}
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl font-bold mb-4">
              Ready to never remember<br />a password again?
            </h2>
            <p className="text-slate-500 text-lg mb-8">
              Join thousands who trust Alopen with their digital identity.
            </p>
            <a
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl hover:opacity-90 transition-opacity shadow-lg shadow-purple-200"
            >
              Create Your Alopen <ArrowRight size={20} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="py-12 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <Key size={14} className="text-white" />
            </div>
            <span className="font-bold">Alopen</span>
          </div>
          <p className="text-sm text-slate-400">
            &copy; {new Date().getFullYear()} Alopen. One identity for every website.
          </p>
          <div className="flex gap-4">
            <a href="https://github.com/Mehulpython/alopen" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-purple-600 transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
