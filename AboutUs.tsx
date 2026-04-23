import { Shield, Target, Users, Award, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function AboutUs() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: publicStats } = trpc.dashboard.publicStats.useQuery();

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[rgba(11,31,58,0.85)] backdrop-blur-[20px] border-b border-[rgba(0,245,255,0.1)]">
        <div className="container flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[linear-gradient(135deg,#00F5FF,#6B1FB5)] shadow-[0_0_15px_rgba(0,245,255,0.4)]">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white font-['Orbitron',sans-serif]">
                Adaptive Cyber Lab
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/">
              <span className="text-sm text-gray-300 hover:text-[#00F5FF] transition-colors cursor-pointer">
                Home
              </span>
            </Link>
            <Link href="/categories">
              <span className="text-sm text-gray-300 hover:text-[#00F5FF] transition-colors cursor-pointer">
                Challenges
              </span>
            </Link>
            <Link href="/about">
              <span className="text-sm text-[#00F5FF] cursor-pointer">
                About Us
              </span>
            </Link>
            <Link href="/contact">
              <span className="text-sm text-gray-300 hover:text-[#00F5FF] transition-colors cursor-pointer">
                Contact
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  className="text-gray-300 hover:text-[#00F5FF]"
                  onClick={() => navigate("/dashboard")}
                >
                  Dashboard
                </Button>
                <Button
                  className="cyber-btn text-sm"
                  onClick={() => navigate("/categories")}
                >
                  Start Training
                </Button>
              </>
            ) : (
              <Link href="/register">
                <Button className="cyber-btn text-sm">Get Started</Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 relative">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-clip-text text-transparent bg-[linear-gradient(135deg,#00F5FF,#00C4CC,#6B1FB5)]">
                About Adaptive Cyber Lab
              </span>
            </h1>
            <p className="text-xl text-[#C9D4E2]">
              Empowering the next generation of cybersecurity professionals
              through adaptive, hands-on learning
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
              {[
                { label: "Questions", value: publicStats?.totalQuestions ?? 0 },
                {
                  label: "Categories",
                  value: publicStats?.totalCategories ?? 0,
                },
                { label: "Learners", value: publicStats?.totalUsers ?? 0 },
                { label: "Attempts", value: publicStats?.totalAttempts ?? 0 },
              ].map(stat => (
                <div
                  key={stat.label}
                  className="cyber-card p-4 text-center bg-[rgba(0,245,255,0.04)] border border-[rgba(0,245,255,0.14)]"
                >
                  <div className="text-2xl font-bold text-white font-['Orbitron']">
                    {Number(stat.value).toLocaleString()}
                  </div>
                  <div className="text-xs text-[#C9D4E2]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-6">
                Our Mission
              </h2>
              <p className="mb-4 text-[#C9D4E2]">
                Adaptive Cyber Lab is a cutting-edge cybersecurity training
                platform designed to provide personalized, adaptive learning
                experiences for students and professionals. Our mission is to
                bridge the gap between theoretical knowledge and practical
                skills in cybersecurity.
              </p>
              <p className="mb-4 text-[#C9D4E2]">
                We believe that everyone learns differently, which is why our
                platform uses machine learning algorithms to adapt to each
                student's skill level, learning pace, and preferences. This
                ensures that every learner gets the most effective and efficient
                training possible.
              </p>
              <p className="text-[#C9D4E2]">
                Whether you're a beginner taking your first steps in
                cybersecurity or an experienced professional looking to sharpen
                your skills, Adaptive Cyber Lab provides the tools, challenges,
                and guidance you need to succeed.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[
                {
                  icon: <Target className="h-10 w-10" />,
                  title: "Adaptive Learning",
                  desc: "Personalized challenges that adapt to your skill level",
                },
                {
                  icon: <Shield className="h-10 w-10" />,
                  title: "Hands-On Practice",
                  desc: "Real-world scenarios and practical challenges",
                },
                {
                  icon: <Users className="h-10 w-10" />,
                  title: "Expert Guidance",
                  desc: "AI-powered mentor to guide your learning journey",
                },
                {
                  icon: <Award className="h-10 w-10" />,
                  title: "Gamification",
                  desc: "Earn badges and compete on leaderboards",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="cyber-card p-6 group hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="text-[#00F5FF] mb-4 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#C9D4E2]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="py-16 bg-[rgba(11,31,58,0.5)]">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              What Makes Us{" "}
              <span className="text-[#00F5FF] cyber-glow-text">Different</span>
            </h2>
            <p className="text-[#C9D4E2]">
              Our platform combines cutting-edge technology with proven
              educational methods
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Placement Test",
                desc: "Start with a quick assessment to determine your current skill level",
              },
              {
                step: "02",
                title: "Adaptive Challenges",
                desc: "Progress through challenges that adapt to your performance",
              },
              {
                step: "03",
                title: "Track Progress",
                desc: "Monitor your improvement with detailed analytics and insights",
              },
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold transition-all group-hover:scale-110 bg-[rgba(0,245,255,0.1)] border-2 border-[rgba(0,245,255,0.3)] text-[#00F5FF] font-['Orbitron'] shadow-[0_0_15px_rgba(0,245,255,0.2)]">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#C9D4E2]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Start Your{" "}
            <span className="text-[#00F5FF] cyber-glow-text">Journey</span>?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto text-[#C9D4E2]">
            Join thousands of students and professionals who are advancing their
            cybersecurity skills
          </p>
          <div className="flex gap-4 justify-center">
            {isAuthenticated ? (
              <button
                className="cyber-btn text-lg flex items-center gap-2"
                onClick={() => navigate("/categories")}
              >
                Start Training <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <Link href="/register">
                <button className="cyber-btn text-lg flex items-center gap-2">
                  Get Started <ChevronRight className="w-5 h-5" />
                </button>
              </Link>
            )}
            <Link href="/categories">
              <button className="px-8 py-3.5 rounded-full text-lg font-semibold text-[#00F5FF] transition-all hover:bg-[rgba(0,245,255,0.1)] border border-[rgba(0,245,255,0.3)]">
                View Challenges
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[rgba(7,20,38,0.95)] border-t border-[rgba(0,245,255,0.15)]">
        <div className="container py-8">
          <div className="text-center text-sm text-[#C9D4E2]">
            <p>
              &copy; 2025 Adaptive Cyber Lab. CSC495 Senior Computer Project.
              All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
