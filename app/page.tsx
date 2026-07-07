"use client";

import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/skillsync/Navbar";
import HeroSection from "@/components/skillsync/HeroSection";
import SkillInputSection from "@/components/skillsync/SkillInputSection";
import FeatureSection from "@/components/skillsync/FeatureSection";
import HowItWorksSection from "@/components/skillsync/HowItWorksSection";
import JobMatchPreview from "@/components/skillsync/JobMatchPreview";
import CTASection from "@/components/skillsync/CTASection";
import Footer from "@/components/skillsync/Footer";
import { loadSkillProfile } from "@/lib/skillProfileStorage";

type CompletedAnalysis = {
  selectedSkills: string[];
  targetRoleId: string;
};

export default function SkillSyncPage() {
  const [completedAnalysis, setCompletedAnalysis] =
    useState<CompletedAnalysis | null>(null);

  useEffect(() => {
    const savedProfile = loadSkillProfile();

    if (
      savedProfile?.hasAnalyzed &&
      savedProfile.selectedSkills.length > 0 &&
      savedProfile.selectedRoleId
    ) {
      setCompletedAnalysis({
        selectedSkills: savedProfile.selectedSkills,
        targetRoleId: savedProfile.selectedRoleId,
      });
    }
  }, []);

  const handleAnalysisComplete = useCallback(
    (selectedSkills: string[], targetRoleId: string) => {
      setCompletedAnalysis({
        selectedSkills,
        targetRoleId,
      });
    },
    [],
  );

  const handleAnalysisCleared = useCallback(() => {
    setCompletedAnalysis(null);
  }, []);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-950">
      <Navbar />

      <HeroSection analysis={completedAnalysis} />

      <SkillInputSection
        onAnalysisComplete={handleAnalysisComplete}
        onAnalysisCleared={handleAnalysisCleared}
      />

      <FeatureSection />

      <HowItWorksSection />

      <JobMatchPreview analysis={completedAnalysis} />

      <CTASection />

      <Footer />
    </main>
  );
}