import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Award, CheckCircle, Sparkles, Zap, Shield, Heart, Focus, Sun, Star } from 'lucide-react';
import PublicNavbar from '@/components/layout/PublicNavbar';
import PublicFooter from '@/components/layout/PublicFooter';

const FEATURED_COURSES = [
  {
    id: '1',
    title: 'Yoga & Meditation',
    description: 'Daily guided yoga sessions helping students improve flexibility, routine, focus, sleep quality, and peace of mind.',
    thumbnail: 'yoga and meditation.png?w=400&h=225&fit=crop',
    color: 'from-amber-500 to-orange-600',
    icon: Sun,
  },
  {
    id: '2',
    title: 'Ramayan Course',
    description: 'High-quality animated storytelling designed to teach values, courage, relationships, and character building.',
    thumbnail: 'Ramayan.png?w=400&h=225&fit=crop',
    color: 'from-red-500 to-rose-600',
    icon: Heart,
  },
  {
    id: '3',
    title: 'Mahabharat Course',
    description: 'Helping students understand leadership, discipline, strategy, teamwork, and life lessons through engaging storytelling.',
    thumbnail: 'Mahabharat.png?w=400&h=225&fit=crop',
    color: 'from-orange-500 to-amber-600',
    icon: Shield,
  },
  {
    id: '4',
    title: 'Shrimad Bhagavad Gita',
    description: 'Teaching emotional strength, clarity, focus, self-control, and decision-making through practical Gita wisdom.',
    thumbnail: 'shrimad bhagavad gita.png?w=400&h=225&fit=crop',
    color: 'from-yellow-500 to-orange-500',
    icon: Star,
  },
  {
    id: '5',
    title: 'Vedic Mathematics',
    description: 'Making mathematics faster, easier, and more enjoyable while improving logic, confidence, and mental calculation skills.',
    thumbnail: 'Vedic mathematics.png?w=400&h=225&fit=crop',
    color: 'from-green-500 to-emerald-600',
    icon: Focus,
  },
];

const STATS = [
  { icon: BookOpen, label: 'Classes', value: '3 to 12', color: 'text-amber-600', bg: 'bg-amber-500/10' },
  { icon: Award, label: 'Integrated Courses', value: '5', color: 'text-orange-600', bg: 'bg-orange-500/10' },
  { icon: CheckCircle, label: 'Program Duration', value: '120 Days', color: 'text-rose-600', bg: 'bg-rose-500/10' },
  { icon: Sparkles, label: 'Access', value: 'Recorded', color: 'text-yellow-600', bg: 'bg-yellow-500/10' },
];

const FEATURES = [
  { icon: BookOpen, title: 'Recorded Learning Access', desc: 'Students can learn anytime through structured recorded sessions available inside the Shashtra app.', color: 'bg-amber-500/10 text-amber-600' },
  { icon: CheckCircle, title: 'Quiz-Based Progress', desc: 'Students unlock the next course after successfully completing quizzes and assessments.', color: 'bg-orange-500/10 text-orange-600' },
  { icon: Award, title: 'Structured Learning Path', desc: 'Step-by-step curriculum guiding students through progressive modules and interactive lessons.', color: 'bg-rose-500/10 text-rose-600' },
  { icon: Star, title: 'Holistic Growth', desc: 'Combining values, yoga, discipline, emotional strength, and academics in one structured system.', color: 'bg-yellow-500/10 text-yellow-600' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F8F1E7]">
      <PublicNavbar />

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden pt-24 pb-36">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #F8F1E7 0%, #FFF8F0 40%, #E6D5C3 100%)' }} />

        {/* Warm light blobs */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full opacity-40 blur-3xl" style={{ background: 'radial-gradient(circle, #D2B48C, transparent)' }} />
        <div className="absolute bottom-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full opacity-30 blur-3xl" style={{ background: 'radial-gradient(circle, #B08968, transparent)' }} />

        <div className="relative container mx-auto px-4 text-center text-[#5C4033]">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-[#B08968]/30 bg-[#B08968]/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-8">
            <Sparkles className="w-3.5 h-3.5 text-[#B08968]" />
            <span className="text-[#B08968] font-semibold tracking-wide">India's Premier Value-Based Learning Platform</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight text-[#5C4033]">
            Building Students <br />
            <span className="relative inline-block mt-2">
              <span className="text-[#B08968]">
                Beyond Marks
              </span>
            </span>
          </h1>
          <p className="text-lg md:text-xl text-[#5C4033]/80 mb-10 max-w-3xl mx-auto leading-relaxed font-medium">
            Shashtra combines Yoga, Ramayan, Mahabharat, Bhagavad Gita, and Vedic Mathematics to build disciplined, emotionally strong, focused, and value-driven students.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="mailto:shashtraeducation@gmail.com"
              className="inline-flex justify-center items-center gap-2 font-semibold px-8 py-4 rounded-2xl text-white bg-[#B08968] transition-all duration-200 hover:bg-[#8B5A2B] shadow-lg shadow-[#B08968]/20"
            >
              Partner With Us
            </Link>
            <Link
              href="#courses"
              className="inline-flex justify-center items-center gap-2 bg-[#FFF8F0] hover:bg-[#F8F1E7] border border-[#E6D5C3] text-[#5C4033] font-semibold px-8 py-4 rounded-2xl transition-all duration-200 backdrop-blur-sm shadow-sm"
            >
              Explore Programs
            </Link>
          </div>

          {/* Stats strip */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {STATS.map(({ icon: Icon, label, value, color, bg }) => (
              <div key={label} className="rounded-2xl border border-[#E6D5C3] bg-[#FFF8F0]/80 backdrop-blur-sm p-6 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div className="text-2xl font-bold text-[#5C4033] mb-1">{value}</div>
                <div className="text-sm font-medium text-[#5C4033]/70">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Courses ── */}
      <section id="courses" className="py-24 bg-[#FFF8F0]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-sm font-bold tracking-wider uppercase text-[#B08968] mb-3 inline-block">Holistic Curriculum</span>
            <h2 className="font-display text-4xl font-bold mb-4 text-[#5C4033]">
              5 Powerful Courses — One Holistic Transformation
            </h2>
            <p className="text-[#5C4033]/70 text-lg max-w-2xl mx-auto font-medium">
              Designed to improve discipline, focus, emotional strength, physical wellness, values, and academic confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10 max-w-6xl mx-auto">
            {FEATURED_COURSES.map((course, idx) => {
              const Icon = course.icon;
              return (
                <div key={course.id} className={`bg-white border border-[#E6D5C3] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 group ${idx >= 3 ? 'lg:col-span-1.5' : ''}`}>
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={course.thumbnail}
                      alt={course.title}
                      fill className="object-cover group-hover:scale-110 transition-transform duration-700"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br ${course.color} shadow-lg`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-bold text-xl text-white tracking-wide">{course.title}</h3>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-[#5C4033]/80 leading-relaxed font-medium text-sm">
                      {course.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 relative overflow-hidden bg-[#F8F1E7]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full opacity-20 blur-[100px] pointer-events-none" style={{ background: 'radial-gradient(circle, #D2B48C, transparent)' }} />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <span className="text-sm font-bold tracking-wider uppercase text-[#B08968] mb-3 inline-block">Platform Ecosystem</span>
            <h2 className="font-display text-4xl font-bold mb-4 text-[#5C4033]">
              Why Schools Choose Shashtra
            </h2>
            <p className="text-[#5C4033]/70 text-lg max-w-2xl mx-auto font-medium">
              A complete value-based learning ecosystem built to support students mentally, physically, emotionally, and academically.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white border border-[#E6D5C3] rounded-3xl p-8 hover:-translate-y-2 transition-transform duration-300 shadow-sm hover:shadow-lg">
                <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-6`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-[#5C4033] text-lg mb-3">{title}</h3>
                <p className="text-[#5C4033]/70 text-sm leading-relaxed font-medium">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24 bg-[#FFF8F0]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="relative overflow-hidden rounded-[2.5rem] p-12 md:p-16 text-center border border-[#E6D5C3] shadow-xl" style={{ background: 'linear-gradient(135deg, #FFF8F0 0%, #F8F1E7 100%)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-40" style={{ background: 'radial-gradient(circle, #B08968, transparent)' }} />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-3xl opacity-30" style={{ background: 'radial-gradient(circle, #D2B48C, transparent)' }} />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 border border-[#B08968]/30 bg-[#B08968]/10 rounded-full px-4 py-1.5 text-sm mb-6">
                <Shield className="w-4 h-4 text-[#B08968]" />
                <span className="text-[#B08968] font-bold tracking-wide">Secure Access</span>
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-[#5C4033]">Begin The Transformation</h2>
              <p className="text-[#5C4033]/80 text-lg mb-10 max-w-xl mx-auto font-medium">
                Your account is provisioned by your school. Login to access the complete value-based learning ecosystem.
              </p>
              <Link
                href="/auth/student-login"
                className="inline-flex justify-center items-center gap-2 bg-[#B08968] text-white font-bold px-10 py-4 rounded-2xl transition-all duration-200 hover:bg-[#8B5A2B] shadow-lg shadow-[#B08968]/30"
              >
                Login to Student Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
