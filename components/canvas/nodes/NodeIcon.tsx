'use client';

import React from 'react';
import {
  HardDrives,
  Desktop,
  DeviceMobile,
  Browser,
  Database,
  PlugsConnected,
  ArrowsSplit,
  Queue,
  Cloud,
  Lightning,
  ShieldCheck,
  Globe,
  Folder,
  WebhooksLogo,
  Gauge,
} from '@phosphor-icons/react';
import type { NodeIconId } from '@/types/graph';

interface NodeIconProps {
  icon: NodeIconId;
  size?: number;
  className?: string;
}

export function NodeIcon({ icon, size = 16, className = '' }: NodeIconProps) {
  switch (icon) {
    case 'kafka':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="8" cy="12" r="2.75" />
          <circle cx="16.5" cy="5.5" r="2.25" />
          <circle cx="16.5" cy="18.5" r="2.25" />
          <circle cx="18.5" cy="12" r="2" />
          <line x1="10.2" y1="10.3" x2="14.7" y2="6.9" />
          <line x1="10.2" y1="13.7" x2="14.7" y2="17.1" />
          <line x1="10.75" y1="12" x2="16.5" y2="12" />
          <line x1="8" y1="3.5" x2="8" y2="9.25" />
          <line x1="8" y1="14.75" x2="8" y2="20.5" />
        </svg>
      );
    case 'redis':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 3.5 20 7.5 12 11.5 4 7.5Z" />
          <path d="M4 12 12 16 20 12" />
          <path d="M4 16.5 12 20.5 20 16.5" />
        </svg>
      );
    case 'server':
      return <HardDrives size={size} className={className} />;
    case 'client':
      return <Desktop size={size} className={className} />;
    case 'mobile':
      return <DeviceMobile size={size} className={className} />;
    case 'browser':
      return <Browser size={size} className={className} />;
    case 'database':
      return <Database size={size} className={className} />;
    case 'gateway':
      return <PlugsConnected size={size} className={className} />;
    case 'loadbalancer':
      return <ArrowsSplit size={size} className={className} />;
    case 'queue':
      return <Queue size={size} className={className} />;
    case 'cloud':
      return <Cloud size={size} className={className} />;
    case 'worker':
      return <Lightning size={size} className={className} />;
    case 'auth':
      return <ShieldCheck size={size} className={className} />;
    case 'container':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <line x1="7.5" y1="9.25" x2="7.5" y2="14.75" />
          <line x1="12" y1="9.25" x2="12" y2="14.75" />
          <line x1="16.5" y1="9.25" x2="16.5" y2="14.75" />
        </svg>
      );
    case 'cdn':
      return <Globe size={size} className={className} />;
    case 'storage':
      return <Folder size={size} className={className} />;
    case 'webhook':
      return <WebhooksLogo size={size} className={className} />;
    case 'monitor':
      return <Gauge size={size} className={className} />;
  }
}
