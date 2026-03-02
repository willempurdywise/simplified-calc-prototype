"use client";

import { ReactNode, Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import MobileFrame from '../components/MobileFrame';
import BackButton from '../components/BackButton';
import PinProtection from '../components/PinProtection';
import ProtoPrompt from '../components/ProtoPrompt';
import { navigationService } from '../utils/navigationService';
import { metaResearchService } from '../utils/metaResearchService';

interface PrototypesLayoutProps {
  children: ReactNode;
}

export default function PrototypesLayout({ children }: PrototypesLayoutProps) {
  const pathname = usePathname();
  
  // Reset research configuration when arriving from /prototypes to avoid conflicts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const referrer = document.referrer;
      const currentOrigin = window.location.origin;
      
      // Check if user came from /prototypes page (not from research or other flows)
      if (referrer.includes(`${currentOrigin}/prototypes`) && !referrer.includes('/research')) {
        metaResearchService.reset();
      }
      
      // Also reset if user navigated directly to a prototype page (no referrer or external referrer)
      if (!referrer || !referrer.startsWith(currentOrigin)) {
        metaResearchService.reset();
      }
    }
  }, []);
  
  // Determine if we're on a prototype page that needs the frame
  const isPrototypePage = pathname.startsWith('/prototypes/') &&
    pathname !== '/prototypes';

  // Bypass PIN protection for send-flow, simplified-flow, and sccy-fees
  const isSendFlow = pathname.startsWith('/prototypes/send-flow') || pathname.startsWith('/prototypes/simplified-flow') || pathname.startsWith('/prototypes/sccy-fees');

  const promptConfig = metaResearchService.getPromptConfiguration(pathname);
  const backRoute = pathname === '/prototypes/home'
    ? '/prototypes'
    : navigationService.getBackRoute('/prototypes/home');

  // Remove padding for verification and checklist prototypes
  const shouldRemovePadding = pathname === '/prototypes/verification' || pathname === '/prototypes/checklist';

  if (!isPrototypePage || isSendFlow) {
    return <>{children}</>;
  }

  return (
    <div className="h-screen bg-wise-background-screen overflow-hidden">
      <BackButton href={backRoute} />
      
      <MobileFrame noPadding={shouldRemovePadding}>
          <Suspense fallback={
            <div className="h-full flex items-center justify-center">
              <div className="text-wise-content-secondary">Loading...</div>
            </div>
          }>
            <div className="h-full relative">
              <motion.div
                key={pathname}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.2,
                  ease: "easeInOut"
                }}
                className="h-full absolute inset-0"
              >
                {children}
              </motion.div>
            </div>
          </Suspense>
      </MobileFrame>

      <ProtoPrompt prompts={promptConfig.content} title={promptConfig.title} />
    </div>
  );
}