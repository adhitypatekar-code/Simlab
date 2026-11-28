import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Layers,
  Code2,
  Cpu,
  Box,
  Network,
  ArrowRight,
  PlayCircle,
  Sparkles,
  Zap,
  Eye,
  Sliders,
  CheckCircle2,
  GraduationCap,
  BarChart2,
  Terminal,
} from 'lucide-react';
import { SUBJECTS } from '@/data/subjects';
import { SIMULATIONS } from '@/data/simulations';
import { Button, Card, Badge } from '@/components/ui';
import { API_DOCS_URL } from '@/services/api';

export const HomePage: React.FC = () => {
  const featuredSimulations = SIMULATIONS.filter((s) => s.status === 'available').slice(0, 4);

  return (
    <div className="min-h-screen bg-bg-secondary font-sans text-text-primary antialiased selection:bg-highlight selection:text-brand-primary">
      {/* Landing Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-sm shadow-brand-primary/20 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-xl text-text-primary tracking-tight">SimuLab</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-highlight text-brand-primary">
                Visual CS Platform
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
            <a href="#subjects" className="hover:text-text-primary transition-colors">
              Subjects
            </a>
            <a href="#how-it-works" className="hover:text-text-primary transition-colors">
              How It Works
            </a>
            <a href="#simulations" className="hover:text-text-primary transition-colors">
              Simulations
            </a>
            <a href="#benefits" className="hover:text-text-primary transition-colors">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden sm:block"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/register" className="hidden sm:block"><Button variant="secondary" size="sm">Create account</Button></Link>
            <Link to="/dashboard">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Launch Platform
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 overflow-hidden bg-white border-b border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-highlight text-brand-primary text-xs font-semibold mb-6 border border-brand-primary/10">
                <Sparkles className="w-3.5 h-3.5" />
                Next-Generation Interactive CS Learning
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-text-primary tracking-tight leading-[1.12] mb-6">
                Understand Computer Science.{' '}
                <span className="text-brand-primary block sm:inline">Don’t Just Memorize It.</span>
              </h1>

              <p className="text-base sm:text-xl text-text-secondary font-normal leading-relaxed mb-8 max-w-2xl">
                Explore interactive visual simulations that transform abstract computer science concepts into experiences you can understand, experiment with and remember.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link to="/simulations">
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<PlayCircle className="w-5 h-5 fill-current" />}
                    className="w-full sm:w-auto"
                  >
                    Explore Simulations
                  </Button>
                </Link>
                <Link to="/subjects">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Explore Subjects
                  </Button>
                </Link>
              </div>

              {/* Feature Highlights Pills */}
              <div className="mt-10 pt-8 border-t border-border-default grid grid-cols-3 gap-4 text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                  <span>Interactive Stepping</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                  <span>Zero Setup Required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                  <span>Curriculum Aligned</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Right Column: Lightweight Animated Architectural Simulation Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="bg-bg-secondary rounded-2xl border border-border-default p-5 shadow-lg relative">
                {/* Visual Window Header */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-border-default text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="font-mono text-text-secondary ml-2 font-medium">simulab_kernel_v1</span>
                  </div>
                  <Badge variant="brand" size="sm">Live Trace</Badge>
                </div>

                {/* Simulated Visual Sorting / Partitioning State */}
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-text-secondary flex justify-between">
                    <span>Active Algorithm: Bubble Sort Pass 3</span>
                    <span className="text-brand-primary font-mono">i=2, j=3</span>
                  </div>

                  {/* Array Bars Visualization */}
                  <div className="h-36 bg-white rounded-xl border border-border-default p-4 flex items-end justify-between gap-2 shadow-xs">
                    {[
                      { val: 12, h: '30%', state: 'sorted' },
                      { val: 25, h: '45%', state: 'sorted' },
                      { val: 68, h: '85%', state: 'active' },
                      { val: 42, h: '60%', state: 'comparing' },
                      { val: 79, h: '95%', state: 'idle' },
                      { val: 91, h: '100%', state: 'sorted-fixed' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] font-mono text-text-secondary">{item.val}</span>
                        <div
                          style={{ height: item.h }}
                          className={`w-full rounded-t-md transition-all duration-300 ${
                            item.state === 'active'
                              ? 'bg-brand-primary shadow-sm shadow-brand-primary/40'
                              : item.state === 'comparing'
                              ? 'bg-accent'
                              : item.state === 'sorted-fixed'
                              ? 'bg-status-success'
                              : 'bg-slate-200'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Micro Stepping Control Bar Preview */}
                  <div className="p-3 bg-white rounded-xl border border-border-default flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-status-success font-bold">COMPARE</span>
                      <span className="text-text-secondary">A[2]=68 &gt; A[3]=42 &rarr; SWAP</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-bg-secondary text-brand-primary font-semibold text-[11px]">
                      Step 14/32
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT EXPLANATION SECTION */}
      <section className="py-16 sm:py-24 bg-bg-secondary border-b border-border-default">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center">
          <span className="text-xs font-bold tracking-widest text-brand-primary uppercase mb-2 block">
            The SimuLab Philosophy
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-6">
            From Passive Reading to Active Mental Models
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-3xl mx-auto mb-12">
            Most students struggle with computer science not because the mathematics are impenetrable, but because internal system operations—stack frames, process context switches, pointer manipulations, and network packets—are completely invisible in static code and textbooks. SimuLab makes every invisible transition observable.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <Card className="bg-white">
              <div className="w-10 h-10 rounded-xl bg-highlight text-brand-primary flex items-center justify-center mb-4">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Visual State Inspection</h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Observe variables, registers, pointers, and heap allocations evolve frame by frame at your own learning speed.
              </p>
            </Card>

            <Card className="bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center mb-4">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Interactive Experimentation</h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Provide custom inputs, randomize edge cases, test adversarial inputs, and observe where naive assumptions break down.
              </p>
            </Card>

            <Card className="bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mb-4">
                <BarChart2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Complexity & Performance</h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Connect algorithmic steps directly with Big-O time and space curves, verifying empirical runtimes against theoretical bounds.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COMPUTER SCIENCE SUBJECTS */}
      <section id="subjects" className="py-16 sm:py-24 bg-white border-b border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold tracking-widest text-brand-primary uppercase mb-2 block">
                Foundational Curriculum
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                Four Pillars of Computer Science
              </h2>
              <p className="text-sm text-text-secondary mt-2 max-w-xl">
                Structured domain tracks built specifically for undergraduate curriculum and technical interview preparation.
              </p>
            </div>
            <Link to="/subjects">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Browse All Topics
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SUBJECTS.map((subject) => {
              const icons = {
                dsa: Code2,
                os: Cpu,
                oop: Box,
                cn: Network,
              };
              const Icon = icons[subject.id];

              return (
                <Card
                  key={subject.id}
                  hoverEffect
                  className="flex flex-col justify-between p-6 border-t-4"
                  style={{ borderTopColor: subject.accentColor }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: subject.badgeBg, color: subject.accentColor }}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <Badge variant={subject.id}>{subject.shortName}</Badge>
                    </div>

                    <h3 className="text-lg font-bold text-text-primary mb-2">{subject.name}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed mb-6">
                      {subject.description}
                    </p>
                  </div>

                  <Link to={`/subjects/${subject.id}`}>
                    <Button variant="secondary" size="sm" fullWidth rightIcon={<ArrowRight className="w-3 h-3" />}>
                      Explore {subject.shortName}
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW INTERACTIVE SIMULATIONS WORK */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-bg-secondary border-b border-border-default">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold tracking-widest text-brand-primary uppercase mb-2 block">
              Architectural Workflow
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-4">
              How SimuLab Simulations Operate
            </h2>
            <p className="text-sm text-text-secondary">
              A structured four-phase pedagogical loop designed to cement permanent conceptual intuition.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Configure Input',
                desc: 'Input custom arrays, processes, graphs or packet payloads to see how specific edge cases behave.',
                icon: Sliders,
              },
              {
                step: '02',
                title: 'Step & Trace',
                desc: 'Control execution pointer forward and backward while synchronized pseudocode highlights line-by-line.',
                icon: PlayCircle,
              },
              {
                step: '03',
                title: 'Inspect Memory',
                desc: 'View heap allocations, call stacks, CPU registers and socket buffers update in real-time.',
                icon: Eye,
              },
              {
                step: '04',
                title: 'Verify Complexity',
                desc: 'Measure exact operation counts, swap frequencies and empirical benchmarks against theoretical Big-O.',
                icon: BarChart2,
              },
            ].map((st, i) => {
              const Icon = st.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-2xl border border-border-default relative">
                  <div className="text-xs font-black text-brand-primary/40 tracking-wider mb-2">
                    PHASE {st.step}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-highlight text-brand-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-text-primary mb-2">{st.title}</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FEATURED SIMULATIONS */}
      <section id="simulations" className="py-16 sm:py-24 bg-white border-b border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold tracking-widest text-brand-primary uppercase mb-2 block">
                Simulation Workspace
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                Featured Interactive Modules
              </h2>
              <p className="text-sm text-text-secondary mt-2 max-w-xl">
                Ready-to-run modules configured with step-through playback and synchronized pseudocode.
              </p>
            </div>
            <Link to="/simulations">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View Full Catalogue ({SIMULATIONS.length})
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredSimulations.map((sim) => (
              <Card key={sim.id} hoverEffect className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant={sim.subjectId}>{sim.subjectName}</Badge>
                    <Badge variant="success" size="sm">{sim.difficulty}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-text-primary mb-1.5">{sim.title}</h3>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-2 mb-4">
                    {sim.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-border-default">
                  <Link to={`/simulations/${sim.slug}`} className="block">
                    <Button variant="primary" size="sm" fullWidth leftIcon={<PlayCircle className="w-3.5 h-3.5 fill-current" />}>
                      Launch Simulation
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PLATFORM BENEFITS */}
      <section id="benefits" className="py-16 sm:py-24 bg-bg-secondary border-b border-border-default">
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest text-brand-primary uppercase mb-2 block">
              Proven Pedagogical Value
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-3">
              Why Students Excel with SimuLab
            </h2>
            <p className="text-sm text-text-secondary max-w-xl mx-auto">
              Engineered to transform high exam anxiety into confident technical fluency.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-border-default flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-highlight text-brand-primary flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1">Acing University Examinations</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Understand tracing questions, pointer arithmetic, and scheduling gantt charts with zero guesswork.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-default flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-status-success flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1">Technical Interview Fluency</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Confidently explain edge cases, trade-offs, and worst-case bounds on dynamic whiteboard challenges.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-default flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1">Deep Systems Mental Models</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Connect code written in high-level languages with the kernel realities of paging, caching, and context switches.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-default flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1">Engaging, Self-Paced Mastery</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Scrub forward and backward at your own pace without feeling rushed through lecture slides.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION SECTION */}
      <section className="py-20 sm:py-28 bg-white border-b border-border-default text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="w-14 h-14 rounded-2xl bg-highlight text-brand-primary flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Layers className="w-7 h-7" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-text-primary tracking-tight mb-6">
            Ready to experience Computer Science in action?
          </h2>
          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto mb-8">
            Start experimenting immediately with our modular catalog of interactive simulations across DSA, OS, OOP, and Networks.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/dashboard">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Launch Student Dashboard
              </Button>
            </Link>
            <Link to="/simulations">
              <Button variant="secondary" size="lg">
                Explore All Simulations
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="py-12 bg-bg-secondary text-xs text-text-secondary border-t border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-brand-primary flex items-center justify-center text-white">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-base text-text-primary">SimuLab</span>
              </div>
              <p className="text-text-secondary leading-relaxed mb-4">
                Interactive Computer Science Simulation and Learning Platform.
              </p>
              <span className="text-[11px] font-semibold text-brand-primary">
                Clean • Premium • Modern • Interactive
              </span>
            </div>

            <div>
              <h4 className="font-bold text-text-primary mb-3">Core Subjects</h4>
              <ul className="space-y-2">
                <li><Link to="/subjects/dsa" className="hover:text-brand-primary">Data Structures &amp; Algorithms</Link></li>
                <li><Link to="/subjects/os" className="hover:text-brand-primary">Operating Systems</Link></li>
                <li><Link to="/subjects/oop" className="hover:text-brand-primary">Object-Oriented Programming</Link></li>
                <li><Link to="/subjects/cn" className="hover:text-brand-primary">Computer Networks</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-text-primary mb-3">Navigation</h4>
              <ul className="space-y-2">
                <li><Link to="/dashboard" className="hover:text-brand-primary">Student Dashboard</Link></li>
                <li><Link to="/simulations" className="hover:text-brand-primary">Simulation Catalogue</Link></li>
                <li><Link to="/subjects" className="hover:text-brand-primary">Subject Explorer</Link></li>
                <li><a href={API_DOCS_URL} target="_blank" rel="noreferrer" className="hover:text-brand-primary">API Documentation</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-text-primary mb-3">Architecture &amp; Foundation</h4>
              <ul className="space-y-2">
                <li><span>React 18 + TypeScript</span></li>
                <li><span>Vite + Tailwind CSS</span></li>
                <li><span>FastAPI Backend Service</span></li>
                <li><span>SQLAlchemy 2.0 ORM</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border-default flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>&copy; 2026 SimuLab. All rights reserved. Milestone 2 Foundation.</div>
            <div className="flex items-center gap-4">
              <span>White-First Design</span>
              <span>&bull;</span>
              <span>WCAG AA Contrast</span>
              <span>&bull;</span>
              <span>Strict Mode TypeScript</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
