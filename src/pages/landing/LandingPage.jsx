import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap, ChevronRight, Award, TrendingUp,
  MapPin, Phone, Mail, Star, Building, Globe, Cpu,
  Microscope, BarChart2, Calendar, ArrowRight, Play, CheckCircle
} from 'lucide-react';
import usePageTitle from '../../hooks/usePageTitle';

/* ─── Data ─────────────────────────────────────────── */
const ANNOUNCEMENTS = [
  { tag: 'Admissions', title: 'UG & PG Admissions 2024–25 Now Open', date: 'Jun 1, 2024', urgent: true },
  { tag: 'Exam',       title: 'End Semester Examinations – July 2024 Schedule Released', date: 'May 28, 2024', urgent: false },
  { tag: 'Placement',  title: 'Campus Drive: TCS, Infosys & Wipro — Register Before June 10', date: 'May 25, 2024', urgent: true },
  { tag: 'Event',      title: 'Annual Tech Fest "IGNITE 2024" — July 15–17', date: 'May 20, 2024', urgent: false },
  { tag: 'Holiday',    title: 'Summer Vacation: June 20 – July 5, 2024', date: 'May 18, 2024', urgent: false },
];

const EVENTS = [
  { icon: Cpu,        title: 'IGNITE Tech Fest',      date: 'Jul 15–17', desc: 'National level hackathon, paper presentation & robotics challenge.',  color: 'from-blue-600 to-blue-800' },
  { icon: Microscope, title: 'Science Symposium',     date: 'Aug 5',     desc: 'Annual research symposium with industry experts and PhD scholars.',    color: 'from-purple-600 to-purple-800' },
  { icon: Award,      title: 'Convocation 2024',      date: 'Sep 20',    desc: 'Annual graduation ceremony for the batch of 2024.',                   color: 'from-gold-700 to-gold-600' },
  { icon: Globe,      title: 'International Seminar', date: 'Oct 10',    desc: 'Global perspectives on AI, sustainability and future technologies.',   color: 'from-green-600 to-green-800' },
];

const PLACEMENTS = [
  { value: '98%',   label: 'Placement Rate',      icon: TrendingUp,   color: 'text-gold-400' },
  { value: '₹18L',  label: 'Highest Package',     icon: Award,        color: 'text-green-400' },
  { value: '₹7.2L', label: 'Average Package',     icon: BarChart2,    color: 'text-blue-400' },
  { value: '250+',  label: 'Recruiting Companies', icon: Building,     color: 'text-purple-400' },
];

const TOP_RECRUITERS = ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'IBM', 'Oracle', 'Deloitte', 'KPMG'];

const STATS = [
  { value: '25+',   label: 'Years of Excellence' },
  { value: '15,000+', label: 'Alumni Network' },
  { value: '50+',   label: 'Courses Offered' },
  { value: '200+',  label: 'Faculty Members' },
];

const PROGRAMS = [
  { dept: 'Computer Science',  seats: 120, icon: Cpu },
  { dept: 'Electronics & CE',  seats: 90,  icon: Globe },
  { dept: 'Mechanical Engg.',  seats: 60,  icon: Building },
  { dept: 'Data Science',      seats: 60,  icon: BarChart2 },
  { dept: 'Biotechnology',     seats: 45,  icon: Microscope },
  { dept: 'MBA',               seats: 60,  icon: TrendingUp },
];

/* ─── Announcement Ticker ─────────────────────────── */
function AnnouncementTicker() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % ANNOUNCEMENTS.length), 3500);
    return () => clearInterval(t);
  }, []);
  const a = ANNOUNCEMENTS[idx];
  return (
    <div className="bg-gold-600 text-navy-900 py-2 px-4 flex items-center gap-3 text-sm font-semibold overflow-hidden">
      <span className="bg-navy-900 text-gold-400 px-3 py-0.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0">LATEST</span>
      <div className="flex-1 overflow-hidden">
        <p className="truncate animate-fade-in" key={idx}>
          {a.urgent && <span className="inline-block w-2 h-2 bg-red-600 rounded-full mr-2 animate-pulse" />}
          {a.title} — <span className="font-normal opacity-80">{a.date}</span>
        </p>
      </div>
      <Link to="/login" className="shrink-0 flex items-center gap-1 hover:underline text-xs">
        View All <ChevronRight size={12} />
      </Link>
    </div>
  );
}

/* ─── Navbar ──────────────────────────────────────── */
function Navbar({ scrolled }) {
  return (
    <nav className={`fixed top-8 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-navy-900/95 backdrop-blur-xl shadow-navy' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold" style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
            <GraduationCap size={22} className="text-navy-900" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-lg leading-none">Global Pathway University</p>
            <p className="text-gold-400 text-xs font-medium">University</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/70">
          {['About', 'Programs', 'Placements', 'Research', 'Events'].map(n => (
            <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-gold-400 transition-colors duration-200">{n}</a>
          ))}
        </div>
        <Link to="/login"
          className="btn-gold text-sm px-5 py-2"
          style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
          Student Portal
        </Link>
      </div>
    </nav>
  );
}

/* ─── Hero ────────────────────────────────────────── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center bg-campus" style={{
      backgroundImage: "url('https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=80')",
      backgroundSize: 'cover', backgroundPosition: 'center',
    }}>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(4,7,31,0.94) 45%, rgba(4,7,31,0.55) 100%)' }} />
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 w-full">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 glass-gold px-4 py-2 mb-6 animate-fade-up">
            <Star size={14} className="text-gold-400" />
            <span className="text-gold-300 text-xs font-semibold tracking-wider uppercase">Ranked #1 in State — 2024</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 animate-fade-up delay-100">
            Shape Your <br />
            <span className="text-gradient-gold">Future Here</span>
          </h1>
          <p className="text-white/70 text-lg leading-relaxed mb-8 animate-fade-up delay-200">
            A world-class institution committed to academic excellence, cutting-edge research,
            and holistic development. Join 15,000+ alumni who lead the world.
          </p>
          <div className="flex flex-wrap gap-4 animate-fade-up delay-300">
            <Link to="/login"
              className="btn-gold flex items-center gap-2 text-sm"
              style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)' }}>
              Access Portal <ArrowRight size={16} />
            </Link>
            <a href="#programs" className="btn-ghost flex items-center gap-2 text-sm">
              <Play size={14} /> Explore Programs
            </a>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-4 gap-4 mt-12 animate-fade-up delay-400">
            {STATS.map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl font-bold text-gradient-gold">{s.value}</p>
                <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-float">
        <div className="w-px h-8 bg-gradient-to-b from-transparent to-gold-400" />
        <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
      </div>
    </section>
  );
}

/* ─── Announcements Section ───────────────────────── */
function AnnouncementsSection() {
  const [active, setActive] = useState(0);
  const tagColors = { Admissions:'badge-gold', Exam:'badge-blue', Placement:'badge-green', Event:'badge-blue', Holiday:'badge-yellow' };

  return (
    <section id="about" className="py-20 bg-navy-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="section-subtitle mb-2">Stay Updated</p>
          <h2 className="section-title">Announcements & <span className="text-gradient-gold">Notices</span></h2>
          <div className="gold-line w-24 mx-auto mt-4" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Big featured */}
          <div className="lg:col-span-2 card cursor-pointer" onClick={() => setActive((active+1)%ANNOUNCEMENTS.length)}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background:'linear-gradient(135deg,rgba(201,162,39,0.2),rgba(255,202,40,0.1))', border:'1px solid rgba(201,162,39,0.3)' }}>
                <Star size={20} className="text-gold-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className={tagColors[ANNOUNCEMENTS[active].tag] || 'badge-blue'}>{ANNOUNCEMENTS[active].tag}</span>
                  {ANNOUNCEMENTS[active].urgent && <span className="badge-red">Urgent</span>}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{ANNOUNCEMENTS[active].title}</h3>
                <p className="text-white/40 text-sm">{ANNOUNCEMENTS[active].date}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              {ANNOUNCEMENTS.map((_,i)=>(
                <button key={i} onClick={e=>{e.stopPropagation();setActive(i);}}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i===active ? 'w-8 bg-gold-400' : 'w-4 bg-white/20'}`} />
              ))}
            </div>
          </div>
          {/* List */}
          <div className="space-y-3">
            {ANNOUNCEMENTS.map((a, i) => (
              <div key={i} onClick={() => setActive(i)}
                className={`card p-4 cursor-pointer transition-all duration-200 ${i===active?'border-gold-500/50':''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`${tagColors[a.tag]||'badge-blue'} text-xs`}>{a.tag}</span>
                </div>
                <p className="text-sm text-white/80 font-medium line-clamp-2">{a.title}</p>
                <p className="text-xs text-white/40 mt-1">{a.date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Programs Section ────────────────────────────── */
function ProgramsSection() {
  return (
    <section id="programs" className="py-20" style={{ background:'linear-gradient(180deg,#04071f 0%,#080e3b 100%)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="section-subtitle mb-2">Academic Excellence</p>
          <h2 className="section-title">Our <span className="text-gradient-gold">Programs</span></h2>
          <div className="gold-line w-24 mx-auto mt-4" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROGRAMS.map((p, i) => (
            <div key={i} className="card group hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:shadow-gold"
                  style={{ background:'linear-gradient(135deg,rgba(201,162,39,0.15),rgba(255,202,40,0.05))', border:'1px solid rgba(201,162,39,0.25)' }}>
                  <p.icon size={22} className="text-gold-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{p.dept}</h3>
                  <p className="text-white/40 text-xs">{p.seats} seats available</p>
                </div>
              </div>
              <div className="gold-line" />
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  {['B.Tech','M.Tech','Ph.D'].slice(0, p.dept==='MBA'?1:3).map(d=>(
                    <span key={d} className="text-xs bg-white/5 border border-white/10 text-white/60 px-2 py-0.5 rounded-full">{d==='MBA'?'MBA':d}</span>
                  ))}
                </div>
                <Link to="/login" className="text-gold-400 hover:text-gold-300 transition-colors">
                  <ChevronRight size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Placement Section ───────────────────────────── */
function PlacementSection() {
  return (
    <section id="placements" className="py-20 relative overflow-hidden" style={{
      backgroundImage:"url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80')",
      backgroundSize:'cover', backgroundPosition:'center',
    }}>
      <div className="absolute inset-0" style={{ background:'rgba(4,7,31,0.88)' }} />
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="section-subtitle mb-2">Career Success</p>
          <h2 className="section-title">Placement <span className="text-gradient-gold">Statistics</span></h2>
          <div className="gold-line w-24 mx-auto mt-4" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {PLACEMENTS.map((p, i) => (
            <div key={i} className="card text-center group hover:scale-105 transition-all duration-300">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background:'rgba(255,255,255,0.07)' }}>
                  <p.icon size={22} className={p.color} />
                </div>
              </div>
              <p className={`text-3xl font-bold mb-1 ${p.color}`}>{p.value}</p>
              <p className="text-white/50 text-sm">{p.label}</p>
            </div>
          ))}
        </div>

        {/* Recruiters */}
        <div className="card">
          <p className="text-center text-sm font-semibold text-gold-400 uppercase tracking-wider mb-6">Top Recruiters</p>
          <div className="flex flex-wrap justify-center gap-3">
            {TOP_RECRUITERS.map((r, i) => (
              <div key={i} className="px-5 py-2 rounded-xl text-sm font-semibold text-white/70 hover:text-white hover:border-gold-500/50 transition-all duration-200"
                style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.10)' }}>
                {r}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Events Section ──────────────────────────────── */
function EventsSection() {
  return (
    <section id="events" className="py-20 bg-navy-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="section-subtitle mb-2">Campus Life</p>
          <h2 className="section-title">Upcoming <span className="text-gradient-gold">Events</span></h2>
          <div className="gold-line w-24 mx-auto mt-4" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EVENTS.map((e, i) => (
            <div key={i} className="card group hover:scale-[1.03] transition-all duration-300 overflow-hidden relative">
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${e.color}`} />
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${e.color}`}>
                <e.icon size={22} className="text-white" />
              </div>
              <div className="inline-flex items-center gap-1.5 mb-3 text-xs font-semibold text-gold-400">
                <Calendar size={12} /> {e.date}
              </div>
              <h3 className="font-semibold text-white mb-2">{e.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{e.desc}</p>
              <button className="mt-4 text-gold-400 hover:text-gold-300 text-xs font-semibold flex items-center gap-1 transition-colors">
                Learn More <ChevronRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Why Choose Us ───────────────────────────────── */
function WhyUs() {
  const points = [
    'NAAC A++ Accredited Institution',
    'NBA Accredited Engineering Programs',
    '25+ Years of Academic Excellence',
    'State-of-the-art Research Labs',
    'Industry-connected Curriculum',
    '100% Wi-Fi Campus',
    'International Student Exchange Program',
    'Industry Mentorship from Day 1',
  ];
  return (
    <section className="py-20" style={{ background:'linear-gradient(180deg,#04071f 0%,#080e3b 100%)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="section-subtitle mb-3">Why Choose Us</p>
            <h2 className="section-title mb-4">Excellence in Every <span className="text-gradient-gold">Dimension</span></h2>
            <p className="text-white/60 leading-relaxed mb-8">
              We don't just offer education — we craft futures. Our programs are designed in
              collaboration with industry leaders to ensure you graduate job-ready, research-ready,
              and life-ready.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {points.map((p, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-gold-400 mt-0.5 shrink-0" />
                  <span className="text-white/75 text-sm">{p}</span>
                </div>
              ))}
            </div>
            <Link to="/login"
              className="btn-gold inline-flex items-center gap-2 mt-8 text-sm"
              style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)' }}>
              Apply Now <ArrowRight size={16} />
            </Link>
          </div>
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-glass aspect-video">
              <img src="https://images.unsplash.com/photo-1562774053-701939374585" alt="campus" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-navy-900/30" />
            </div>
            <div className="absolute -bottom-4 -left-4 card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)' }}>
                <Award size={18} className="text-navy-900" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">NAAC A++</p>
                <p className="text-white/50 text-xs">Accredited</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ──────────────────────────────────────── */
function Footer() {
  return (
    <footer className="bg-navy-900 border-t border-white/10 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:'linear-gradient(135deg,#c9a227,#ffca28)' }}>
                <GraduationCap size={18} className="text-navy-900" />
              </div>
              <div>
                <p className="font-display font-bold text-white">Global Pathway University</p>
                <p className="text-gold-400 text-xs">University</p>
              </div>
            </div>
            <p className="text-white/50 text-sm leading-relaxed">
              Shaping future leaders through innovation, research and excellence since 1999.
            </p>
          </div>
          {[
            { title:'Quick Links', links:['About Us','Admissions','Programs','Research','Alumni'] },
            { title:'Resources',   links:['Student Portal','Library','E-Learning','Timetable','Results'] },
            { title:'Contact',     links:['Main Campus, Tech City','admissions@GlobalPathwayUniversity.edu','+91 98765 43210','Mon–Sat: 9AM–5PM'] },
          ].map((col, i) => (
            <div key={i}>
              <h4 className="text-gold-400 font-semibold text-sm mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l, j) => (
                  <li key={j} className="text-white/50 text-sm hover:text-white/80 cursor-pointer transition-colors flex items-center gap-1.5">
                    {col.title==='Contact' && j===0 && <MapPin size={12} className="text-gold-500 shrink-0" />}
                    {col.title==='Contact' && j===1 && <Mail size={12} className="text-gold-500 shrink-0" />}
                    {col.title==='Contact' && j===2 && <Phone size={12} className="text-gold-500 shrink-0" />}
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="gold-line mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/40 text-xs">© 2024 Global Pathway University. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-white/40">
            <span className="hover:text-white/70 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Terms of Use</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── Main Landing Page ───────────────────────────── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  usePageTitle(null);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <div className="min-h-screen">
      <AnnouncementTicker />
      <Navbar scrolled={scrolled} />
      <Hero />
      <AnnouncementsSection />
      <ProgramsSection />
      <PlacementSection />
      <EventsSection />
      <WhyUs />
      <Footer />
    </div>
  );
}
