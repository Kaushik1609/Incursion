import React from 'react';
import { AlertOctagon } from 'lucide-react';
import { useRealityGlitch } from '../context/RealityGlitchContext';

export default function GlitchWarningBanner() {
  const { glitchWarning } = useRealityGlitch();
  if (!glitchWarning) return null;

  return (
    <div className="glitch-warning-banner" role="alert" aria-live="assertive">
      <AlertOctagon size={16} />
      <span>{glitchWarning.text}</span>
    </div>
  );
}
