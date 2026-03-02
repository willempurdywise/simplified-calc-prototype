"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ReasonMainView } from "./ReasonMainView";
import { navigationService } from "../../utils/navigationService";

export default function ReasonPrototype() {
  const router = useRouter();

  useEffect(() => {
    navigationService.pushRoute('/prototypes/reason');
  }, []);

  const handleBack = () => {
    navigationService.navigateBack(router, '/prototypes/calculator');
  };

  const handleContinue = () => {
    navigationService.navigate(router, '/prototypes/checklist');
  };

  const handleSkip = () => {
    navigationService.navigate(router, '/prototypes/checklist');
  };

  return (
    <div className="h-full relative overflow-hidden">
      <ReasonMainView 
        onBack={handleBack}
        onContinue={handleContinue}
        onSkip={handleSkip}
      />
    </div>
  );
}