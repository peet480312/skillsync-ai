import Navbar from "@/components/skillsync/Navbar";
import HeroSection from "@/components/skillsync/HeroSection";
import SkillInputSection from "@/components/skillsync/SkillInputSection";
import FeatureSection from "@/components/skillsync/FeatureSection";
import HowItWorksSection from "@/components/skillsync/HowItWorksSection";
import JobMatchPreview from "@/components/skillsync/JobMatchPreview";
import CTASection from "@/components/skillsync/CTASection";
import Footer from "@/components/skillsync/Footer";

export default function SkillSyncPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-950">
      <Navbar />

      <HeroSection />

      <SkillInputSection />

      <FeatureSection />

      <HowItWorksSection />

      <JobMatchPreview />

      <CTASection />

      <Footer />
    </main>
  );
}