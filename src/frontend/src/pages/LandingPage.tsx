import { Button } from "@/components/ui/button";
import { Camera, Globe, Heart, MessageCircle, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../hooks/useAuth";

const features = [
  {
    icon: Camera,
    title: "Share Your World",
    desc: "Upload photos and videos that tell your story. Full-res, no compression.",
  },
  {
    icon: Heart,
    title: "Connect & Like",
    desc: "Double-tap to like, follow creators you love, and build your community.",
  },
  {
    icon: MessageCircle,
    title: "Direct Messages",
    desc: "Private conversations with friends and the creators you admire.",
  },
  {
    icon: Users,
    title: "Follow Anyone",
    desc: "Discover and follow inspiring people. Your feed, your curation.",
  },
  {
    icon: Zap,
    title: "Real-time Feed",
    desc: "Fresh content from the people you follow, always on top.",
  },
  {
    icon: Globe,
    title: "On-Chain Storage",
    desc: "Your media is stored on-chain — decentralized, permanent, and yours.",
  },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center justify-center bg-background px-4 py-20">
        {/* Gradient blobs */}
        <div
          aria-hidden
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: "oklch(0.52 0.21 342)" }}
        />
        <div
          aria-hidden
          className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-8 blur-3xl pointer-events-none"
          style={{ background: "oklch(0.6 0.18 280)" }}
        />

        <div className="relative z-10 max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Decentralized social media
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-6xl leading-[1.1] tracking-tight text-foreground">
              Share moments.
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.52 0.21 342), oklch(0.6 0.22 300))",
                }}
              >
                Own your story.
              </span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
              Pixora is a photo and video sharing platform built on the Internet
              Computer. No algorithms. No data harvesting. Just you and your
              community.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                data-ocid="landing.login_button"
                size="lg"
                onClick={login}
                disabled={isLoggingIn}
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 h-12 font-semibold transition-smooth"
              >
                {isLoggingIn ? "Connecting…" : "Get started free"}
              </Button>
              <Button
                data-ocid="landing.learn_more_button"
                variant="outline"
                size="lg"
                className="text-base px-8 h-12 border-border hover:bg-muted/50 transition-smooth"
                onClick={() =>
                  document
                    .getElementById("features")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Learn more
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Sign in with Internet Identity — no password needed.
            </p>
          </motion.div>

          {/* Right: hero image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="hidden lg:flex items-center justify-center"
          >
            <div className="relative">
              <div
                className="absolute inset-0 rounded-3xl blur-2xl opacity-25"
                style={{ background: "oklch(0.52 0.21 342)" }}
              />
              <img
                src="/assets/generated/landing-hero.dim_800x600.png"
                alt="Pixora social platform preview"
                className="relative z-10 w-full max-w-md rounded-3xl shadow-2xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-muted/40 border-y border-border py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
          {[
            { value: "100%", label: "On-chain storage" },
            { value: "0", label: "Tracking cookies" },
            { value: "∞", label: "Media retention" },
          ].map(({ value, label }) => (
            <div key={label} className="flex flex-col gap-1">
              <span className="font-display font-bold text-3xl text-primary">
                {value}
              </span>
              <span className="text-sm text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-background py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-4">
              Everything Instagram has,{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.52 0.21 342), oklch(0.6 0.22 300))",
                }}
              >
                without the downsides
              </span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              All the social features you love, built on decentralized
              infrastructure.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }, index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-smooth"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-smooth">
                  <Icon size={22} className="text-primary" />
                </div>
                <h3 className="font-display font-semibold text-base text-foreground mb-2">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-muted/40 border-t border-border py-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto text-center flex flex-col gap-6 items-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Camera size={28} className="text-primary-foreground" />
          </div>
          <h2 className="font-display font-bold text-3xl text-foreground">
            Ready to start sharing?
          </h2>
          <p className="text-muted-foreground">
            Join Pixora today. No email required — just your Internet Identity.
          </p>
          <Button
            data-ocid="landing.cta_button"
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 h-12 text-base font-semibold transition-smooth"
          >
            {isLoggingIn ? "Connecting…" : "Sign in with Internet Identity"}
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-6 px-4">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Pixora. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.hostname : "",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
