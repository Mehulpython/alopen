"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key, Shield, Zap, Globe, Lock, Eye, EyeOff,
  ArrowRight, Check, Sparkles, Fingerprint,
} from "lucide-react";

export default function Home() {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <main className="min-h-screen">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden">
        {/* Gradient background */}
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
            <div className="flex items-center gap-6">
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
          </nav>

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

              <div className="flex items-center justify-center gap-4">
                <a
                  href="/signup"
                  className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl hover:opacity-90 transition-opacity shadow-lg shadow-purple-200"
                >
                  Start Free →
                </a>
                <button
                  onClick={() => setShowDemo(!showDemo)}
                  className="px-8 py-4 text-lg font-semibold text-slate-700 glass rounded-2xl hover:bg-white transition-colors cursor-pointer"
                >
                  See How
                </button>
              </div>

              <p className="text-sm text-slate-400 mt-4">
                Free for up to 50 sites · No credit card required
              </p>
            </motion.div>
          </div>

          {/* Demo preview */}
          <AnimatePresence>
            {showDemo && (
              <motion.div
                className="mt-16 max-w-2xl mx-auto"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="bg-white rounded-3xl shadow-xl border border-purple-100 p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Globe size={20} className="text-purple-500" />
                    <span className="text-sm text-slate-400">newsite.com/signup</span>
                    <span className="ml-auto text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                      Alopen detected signup form
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                      <label className="text-sm text-slate-500 w-20">Email</label>
                      <div className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-purple-200 text-purple-700">
                        mehul.newsite@alopen.io ✨ auto-generated
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                      <label className="text-sm text-slate-500 w-20">Username</label>
                      <div className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-purple-200 text-purple-700">
                        swift_falcon42 ✨ auto-generated
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                      <label className="text-sm text-slate-500 w-20">Password</label>
                      <div className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-purple-200 text-purple-700">
                        Kx$9mP#vL2nR!wF4qZ ✨ 20 chars, strength: 100
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <button className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl">
                      Create Account
                    </button>
                    <span className="text-xs text-slate-400">or review & edit first</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Your identity, <span className="text-gradient">automated</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Alopen handles the entire lifecycle — from discovering a new site to instant login.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap size={24} />,
                title: "One-Click Signup",
                desc: "Detect signup forms, generate credentials, fill forms — all automatically. You just click Submit.",
                color: "from-purple-500 to-purple-600",
              },
              {
                icon: <Shield size={24} />,
                title: "Unique Identity Per Site",
                desc: "Every website gets a unique email alias, username, and strong password. Zero reuse, zero risk.",
                color: "from-pink-500 to-pink-600",
              },
              {
                icon: <Fingerprint size={24} />,
                title: "Instant Auto-Login",
                desc: "Return to any saved site and you're logged in automatically. No typing, no remembering.",
                color: "from-violet-500 to-violet-600",
              },
              {
                icon: <Lock size={24} />,
                title: "AES-256 Encrypted",
                desc: "Military-grade encryption. Your vault is zero-knowledge — even we can't read your passwords.",
                color: "from-indigo-500 to-indigo-600",
              },
              {
                icon: <Globe size={24} />,
                title: "Works Everywhere",
                desc: "Browser extension for Chrome, Firefox, Edge, Safari. Mobile apps for iOS and Android.",
                color: "from-blue-500 to-blue-600",
              },
              {
                icon: <Key size={24} />,
                title: "Browser Extension",
                desc: "Detects signup forms in real-time, generates identities, auto-fills with one click.",
                color: "from-teal-500 to-teal-600",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                className="group p-6 bg-white rounded-2xl border border-slate-100 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-50 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how" className="py-24 px-6 bg-gradient-to-b from-white to-purple-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How it works</h2>
            <p className="text-slate-500 text-lg">Three steps. Zero friction.</p>
          </div>

          <div className="space-y-12">
            {[
              {
                step: "1",
                title: "You discover a new website",
                desc: "Visit any website's signup page. Alopen's browser extension instantly detects the registration form.",
                visual: "🔍",
              },
              {
                step: "2",
                title: "Click — credentials generated",
                desc: "One click generates a unique email alias, username, and strong password. Everything is filled in automatically.",
                visual: "⚡",
              },
              {
                step: "3",
                title: "Submit — done forever",
                desc: "Click Submit. Alopen saves the credentials and auto-reads the verification email. Next time you visit? Instant login.",
                visual: "✅",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-6"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{item.title}</h3>
                  <p className="text-slate-500">{item.desc}</p>
                </div>
                <div className="ml-auto text-4xl">{item.visual}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Simple <span className="text-gradient">pricing</span>
            </h2>
            <p className="text-slate-500 text-lg">Start free. Upgrade when you need more.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                features: ["50 credentials", "1 device", "Basic autofill", "Password generator", "Chrome extension"],
                cta: "Get Started",
                highlight: false,
              },
              {
                name: "Pro",
                price: "$3",
                period: "/month",
                features: ["Unlimited credentials", "All devices", "Email aliases", "Auto-verification", "All browser extensions", "Mobile apps", "Priority support"],
                cta: "Start Free Trial",
                highlight: true,
              },
              {
                name: "Family",
                price: "$5",
                period: "/month",
                features: ["Everything in Pro", "Up to 6 users", "Shared vaults", "Family management", "Emergency access"],
                cta: "Start Free Trial",
                highlight: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={i}
                className={`rounded-2xl p-6 border ${
                  plan.highlight
                    ? 'bg-gradient-to-b from-purple-50 to-white border-purple-200 shadow-lg shadow-purple-100'
                    : 'bg-white border-slate-100'
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                {plan.highlight && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-600 text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-bold text-slate-800 mt-3">{plan.name}</h3>
                <div className="mt-2 mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-slate-600">
                      <Check size={14} className="text-purple-500" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="/signup"
                  className={`block text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlight
                      ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {plan.cta}
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="py-12 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <Key size={14} className="text-white" />
            </div>
            <span className="font-bold">Alopen</span>
            <span className="text-sm text-slate-400 ml-2">© {new Date().getFullYear()}</span>
          </div>
          <p className="text-sm text-slate-400">
            One identity. Every website. Zero friction.
          </p>
        </div>
      </footer>
    </main>
  );
}
