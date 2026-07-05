import { Link } from "react-router-dom";

const FEATURES = [
  {
    title: "AI Thumbnail Generation",
    desc: "Powered by Google Gemini — describe your video, pick a style, get a click-worthy thumbnail in seconds.",
    icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
  },
  {
    title: "Voice Assistant",
    desc: "Say 'Hey ThumbAI' to control the entire app hands-free — built from scratch on the Web Speech API.",
    icon: "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
  },
  {
    title: "Voice Biometric Lock",
    desc: "A custom MFCC + cosine-similarity engine, written in Python from first principles, makes sure only your voice can give commands.",
    icon: "M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3"
  },
  {
    title: "Secure Payments",
    desc: "Razorpay integration with real signature verification on every transaction — no shortcuts, no fake unlocks.",
    icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
  },
  {
    title: "Redis Caching",
    desc: "Upstash Redis sits in front of MongoDB so repeat requests return in milliseconds instead of hundreds.",
    icon: "M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2"
  },
  {
    title: "Passwordless Login",
    desc: "Email OTP sign-in for anyone who'd rather skip remembering a password, alongside classic credentials.",
    icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
  },
];

const STACK = [
  { group: "Frontend", items: ["React", "Vite", "Tailwind CSS v4", "React Router"] },
  { group: "Backend",  items: ["Node.js", "Express", "MongoDB", "Mongoose"] },
  { group: "AI / ML",  items: ["Google Gemini", "Custom MFCC pipeline", "NumPy", "SciPy"] },
  { group: "Infra",    items: ["Razorpay", "Upstash Redis", "Nodemailer", "JWT + bcrypt"] },
];

export default function About() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-500/10 dark:bg-violet-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-3xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Built by one developer, end to end
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
            A thumbnail generator that turned into a full product.
          </h1>

          <p className="text-zinc-500 dark:text-zinc-400 text-lg mt-6 leading-relaxed max-w-xl mx-auto">
            ThumbAI started as a simple question — could I wrap an AI image model in something people would actually want to use? It became a real SaaS app with its own auth system, payments, caching layer, and a voice assistant that only listens to one person.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="px-4 pb-20">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-10">

            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-600 mt-1.5" />
              <div className="w-px flex-1 bg-zinc-200 dark:bg-zinc-800 mt-2" />
            </div>
            <div>
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-1">The idea</p>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                Anyone can call the Gemini API directly. The interesting part wasn't the AI call — it was everything around it: accounts, credits, a reason to come back, a reason to pay.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-600 mt-1.5" />
              <div className="w-px flex-1 bg-zinc-200 dark:bg-zinc-800 mt-2" />
            </div>
            <div>
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-1">The product</p>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                Auth, credits, and real payments came first. Then performance — Redis caching so the dashboard never waits on MongoDB for data it already has.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-600 mt-1.5" />
              <div className="w-px flex-1 bg-zinc-200 dark:bg-zinc-800 mt-2" />
            </div>
            <div>
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-1">The experiment</p>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                A wake-word voice assistant felt like the obvious next step. Then came the harder question — what stops anyone nearby from using it? That's what led to building a voice biometric system from raw audio math, not a library.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-600 mt-1.5" />
            </div>
            <div>
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-1">Today</p>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                ThumbAI is a working product — generate, pay, and talk to it, and only your voice gets a response.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">What's actually inside</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2 text-sm">Every feature here does something, none of it is decoration.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-violet-300 dark:hover:border-violet-700 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mb-4">
                  <svg className="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={f.icon} />
                  </svg>
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-white text-sm mb-1.5">{f.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="px-4 pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">Built with</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STACK.map((group, i) => (
                <div key={i}>
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-3">{group.group}</p>
                  <ul className="space-y-1.5">
                    {group.items.map((item, j) => (
                      <li key={j} className="text-sm text-zinc-600 dark:text-zinc-400">{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-24">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">Try it yourself</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8">Generate a thumbnail, or just say hello to the voice assistant.</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-colors"
          >
            Go to Dashboard
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}