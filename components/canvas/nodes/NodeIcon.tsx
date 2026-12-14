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
  Brain,
  CirclesFour,
  TerminalWindow,
  Clock,
  GitMerge,
  MagnifyingGlass,
  ChartBar,
  BracketsCurly,
  Fire,
  Key,
  CreditCard,
  EnvelopeSimple,
  BellRinging,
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
          data-node-icon={icon}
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
          data-node-icon={icon}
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
    case 'container':
      return (
        <svg
          data-node-icon={icon}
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
    case 'kubernetes':
      return (
        <svg
          data-node-icon={icon}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="6.5" />
          <circle cx="12" cy="12" r="2" />
          <line x1="12" y1="3" x2="12" y2="10" />
          <line x1="19" y1="7" x2="13.7" y2="11" />
          <line x1="19" y1="17" x2="13.7" y2="13" />
          <line x1="12" y1="21" x2="12" y2="14" />
          <line x1="5" y1="17" x2="10.3" y2="13" />
          <line x1="5" y1="7" x2="10.3" y2="11" />
        </svg>
      );
    case 'server':
      return <HardDrives data-node-icon={icon} size={size} className={className} />;
    case 'client':
      return <Desktop data-node-icon={icon} size={size} className={className} />;
    case 'mobile':
      return <DeviceMobile data-node-icon={icon} size={size} className={className} />;
    case 'browser':
      return <Browser data-node-icon={icon} size={size} className={className} />;
    case 'database':
      return <Database data-node-icon={icon} size={size} className={className} />;
    case 'gateway':
      return <PlugsConnected data-node-icon={icon} size={size} className={className} />;
    case 'loadbalancer':
      return <ArrowsSplit data-node-icon={icon} size={size} className={className} />;
    case 'queue':
      return <Queue data-node-icon={icon} size={size} className={className} />;
    case 'cloud':
      return <Cloud data-node-icon={icon} size={size} className={className} />;
    case 'worker':
      return <Lightning data-node-icon={icon} size={size} className={className} />;
    case 'auth':
      return <ShieldCheck data-node-icon={icon} size={size} className={className} />;
    case 'cdn':
      return <Globe data-node-icon={icon} size={size} className={className} />;
    case 'storage':
      return <Folder data-node-icon={icon} size={size} className={className} />;
    case 'webhook':
      return <WebhooksLogo data-node-icon={icon} size={size} className={className} />;
    case 'monitor':
      return <Gauge data-node-icon={icon} size={size} className={className} />;
    case 'ai':
      return <Brain data-node-icon={icon} size={size} className={className} />;
    case 'microservice':
      return <CirclesFour data-node-icon={icon} size={size} className={className} />;
    case 'logs':
      return <TerminalWindow data-node-icon={icon} size={size} className={className} />;
    case 'scheduler':
      return <Clock data-node-icon={icon} size={size} className={className} />;
    case 'cicd':
      return <GitMerge data-node-icon={icon} size={size} className={className} />;
    case 'search':
      return <MagnifyingGlass data-node-icon={icon} size={size} className={className} />;
    case 'analytics':
      return <ChartBar data-node-icon={icon} size={size} className={className} />;
    case 'api':
      return <BracketsCurly data-node-icon={icon} size={size} className={className} />;
    case 'firewall':
      return <Fire data-node-icon={icon} size={size} className={className} />;
    case 'secrets':
      return <Key data-node-icon={icon} size={size} className={className} />;
    case 'payment':
      return <CreditCard data-node-icon={icon} size={size} className={className} />;
    case 'email':
      return <EnvelopeSimple data-node-icon={icon} size={size} className={className} />;
    case 'notification':
      return <BellRinging data-node-icon={icon} size={size} className={className} />;
  }
}
