import { Shield, Mail, MapPin, Phone, ChevronRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Contact() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => {
      toast.success("Message sent successfully. We'll get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    },
    onError: error => {
      toast.error(error.message || "Failed to send message. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact.mutate(formData);
  };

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
              <span className="text-sm text-gray-300 hover:text-[#00F5FF] transition-colors cursor-pointer">
                About Us
              </span>
            </Link>
            <Link href="/contact">
              <span className="text-sm text-[#00F5FF] cursor-pointer">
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
      <section className="pt-32 pb-16 relative">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-clip-text text-transparent bg-[linear-gradient(135deg,#00F5FF,#00C4CC,#6B1FB5)]">
                Get in Touch
              </span>
            </h1>
            <p className="text-xl text-[#C9D4E2]">
              Have questions? We'd love to hear from you. Send us a message and
              we'll respond as soon as possible.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="cyber-card p-8">
              <h2 className="text-xl font-bold text-white mb-2">
                Send us a Message
              </h2>
              <p className="text-sm mb-6 text-[#C9D4E2]">
                Fill out the form below and we'll get back to you shortly
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white">
                    Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={e =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    className="bg-[rgba(0,245,255,0.05)] border-[rgba(0,245,255,0.2)] text-white placeholder:text-gray-500 focus:border-[#00F5FF]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={e =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    className="bg-[rgba(0,245,255,0.05)] border-[rgba(0,245,255,0.2)] text-white placeholder:text-gray-500 focus:border-[#00F5FF]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-white">
                    Subject
                  </Label>
                  <Input
                    id="subject"
                    placeholder="What is this about?"
                    value={formData.subject}
                    onChange={e =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    required
                    className="bg-[rgba(0,245,255,0.05)] border-[rgba(0,245,255,0.2)] text-white placeholder:text-gray-500 focus:border-[#00F5FF]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-white">
                    Message
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Your message..."
                    rows={5}
                    value={formData.message}
                    onChange={e =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    required
                    className="bg-[rgba(0,245,255,0.05)] border-[rgba(0,245,255,0.2)] text-white placeholder:text-gray-500 focus:border-[#00F5FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitContact.isPending}
                  className="cyber-btn w-full text-center disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitContact.isPending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">
                  Contact Information
                </h2>
                <p className="mb-8 text-[#C9D4E2]">
                  Reach out to us through any of these channels. We're here to
                  help!
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-[rgba(0,245,255,0.1)] border border-[rgba(0,245,255,0.2)]">
                    <Mail className="h-6 w-6 text-[#00F5FF]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Email</h3>
                    <p className="text-sm text-[#C9D4E2]">
                      support@adaptivecyberlab.com
                    </p>
                    <p className="text-sm text-[#C9D4E2]">
                      info@adaptivecyberlab.com
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-[rgba(0,245,255,0.1)] border border-[rgba(0,245,255,0.2)]">
                    <Phone className="h-6 w-6 text-[#00F5FF]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Phone</h3>
                    <p className="text-sm text-[#C9D4E2]">+965 XX XXX XXXX</p>
                    <p className="text-sm text-[#C9D4E2]">
                      Available: Sun-Thu, 9AM-5PM
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-[rgba(0,245,255,0.1)] border border-[rgba(0,245,255,0.2)]">
                    <MapPin className="h-6 w-6 text-[#00F5FF]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Address</h3>
                    <p className="text-sm text-[#C9D4E2]">
                      AIU — American International University
                      <br />
                      Kuwait
                    </p>
                  </div>
                </div>
              </div>

              <div className="cyber-card p-6">
                <h3 className="font-semibold text-white mb-2">Need Help?</h3>
                <p className="text-sm mb-4 text-[#C9D4E2]">
                  Check out our platform for instant answers to common questions
                  about challenges and learning paths.
                </p>
                <Link href="/categories">
                  <button className="w-full px-6 py-3 rounded-full text-sm font-semibold text-[#00F5FF] transition-all hover:bg-[rgba(0,245,255,0.1)] border border-[rgba(0,245,255,0.3)]">
                    Explore Challenges
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[rgba(7,20,38,0.95)] border-t border-[rgba(0,245,255,0.15)]">
        <div className="container py-8">
          <div className="text-center text-sm text-[#C9D4E2]">
            <p>
              &copy; 2026 Adaptive Cyber Lab — AIU Senior Computer Project
              CSC496. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
