import { ReactNode } from 'react';

interface SendFlowLayoutProps {
  children: ReactNode;
}

export default function SendFlowLayout({ children }: SendFlowLayoutProps) {
  // This layout bypasses the parent prototypes layout PIN protection
  return <>{children}</>;
}
