import type { NodeIconId, NodeShape } from '@/types/graph';

export interface NodeIconDef {
  id: NodeIconId;
  label: string;
  defaultShape: NodeShape;
  category: 'compute' | 'data' | 'network' | 'messaging';
  description: string;
}

export const NODE_ICONS: NodeIconDef[] = [
  {
    id: 'client',
    label: 'Client',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Desktop or end-user client application',
  },
  {
    id: 'browser',
    label: 'Web App',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Browser frontend or single-page app',
  },
  {
    id: 'mobile',
    label: 'Mobile App',
    defaultShape: 'rect',
    category: 'compute',
    description: 'iOS or Android mobile client',
  },
  {
    id: 'server',
    label: 'Server',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Backend application server or host',
  },
  {
    id: 'worker',
    label: 'Worker',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Background worker or serverless function',
  },
  {
    id: 'container',
    label: 'Container',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Docker container or Kubernetes pod',
  },
  {
    id: 'kafka',
    label: 'Kafka',
    defaultShape: 'rect',
    category: 'messaging',
    description: 'Distributed event streaming broker',
  },
  {
    id: 'queue',
    label: 'Queue',
    defaultShape: 'rect',
    category: 'messaging',
    description: 'Asynchronous message or job queue',
  },
  {
    id: 'webhook',
    label: 'Webhook',
    defaultShape: 'rect',
    category: 'messaging',
    description: 'HTTP callback or event webhook',
  },
  {
    id: 'redis',
    label: 'Redis',
    defaultShape: 'rect',
    category: 'data',
    description: 'In-memory cache and key-value store',
  },
  {
    id: 'database',
    label: 'Database',
    defaultShape: 'rect',
    category: 'data',
    description: 'Primary SQL or NoSQL database',
  },
  {
    id: 'storage',
    label: 'Storage',
    defaultShape: 'rect',
    category: 'data',
    description: 'Object or blob storage bucket (S3/GCS)',
  },
  {
    id: 'gateway',
    label: 'API Gateway',
    defaultShape: 'rect',
    category: 'network',
    description: 'Edge API gateway and request router',
  },
  {
    id: 'loadbalancer',
    label: 'Load Balancer',
    defaultShape: 'rect',
    category: 'network',
    description: 'L4/L7 traffic load balancer',
  },
  {
    id: 'cdn',
    label: 'CDN / Edge',
    defaultShape: 'rect',
    category: 'network',
    description: 'Global content delivery network',
  },
  {
    id: 'cloud',
    label: 'Cloud',
    defaultShape: 'rect',
    category: 'network',
    description: 'Cloud VPC or external service provider',
  },
  {
    id: 'auth',
    label: 'Auth / IAM',
    defaultShape: 'rect',
    category: 'network',
    description: 'Authentication, SSO, or identity guard',
  },
  {
    id: 'monitor',
    label: 'Monitoring',
    defaultShape: 'rect',
    category: 'compute',
    description: 'Metrics, logs, and observability',
  },
];
