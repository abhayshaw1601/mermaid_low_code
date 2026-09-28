import type { CustomNode, CustomEdge, DiagramType } from '@/types/graph';

export interface DiagramTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  diagramType: DiagramType;
  nodes: CustomNode[];
  edges: CustomEdge[];
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  {
    id: 'cicd-pipeline',
    title: 'CI/CD Deployment Pipeline',
    category: 'DevOps & Cloud',
    description: 'Complete automated build, containerization, test, and Kubernetes deploy workflow.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'git_push', type: 'stadium', position: { x: 260, y: 40 }, data: { label: 'Git Commit & Push', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'webhook', type: 'rect', position: { x: 260, y: 140 }, data: { label: 'Trigger GitHub Actions Webhook', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'build_test', type: 'diamond', position: { x: 248, y: 240 }, data: { label: 'Unit & Lint Tests Pass?', shape: 'diamond', diagramType: 'flowchart' } },
      { id: 'docker_build', type: 'rect', position: { x: 260, y: 380 }, data: { label: 'Build Docker Image & Push to ECR', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'notify_fail', type: 'round', position: { x: 500, y: 240 }, data: { label: 'Slack Alert: Build Failed', shape: 'round', diagramType: 'flowchart' } },
      { id: 'k8s_deploy', type: 'round', position: { x: 260, y: 490 }, data: { label: 'Rolling Deploy to Kubernetes', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'git_push', target: 'webhook', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e2', source: 'webhook', target: 'build_test', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e3', source: 'build_test', target: 'docker_build', type: 'custom', label: 'pass', data: { style: 'solid', arrowType: 'arrow', label: 'pass' } },
      { id: 'e4', source: 'build_test', target: 'notify_fail', type: 'custom', label: 'failed', data: { style: 'dashed', arrowType: 'arrow', label: 'failed' } },
      { id: 'e5', source: 'docker_build', target: 'k8s_deploy', type: 'custom', label: 'tagged v1.2', data: { style: 'solid', arrowType: 'arrow', label: 'tagged v1.2' } },
    ],
  },
  {
    id: 'auth-jwt-flow',
    title: 'User Authentication & JWT Flow',
    category: 'Security & Auth',
    description: 'Client credential validation, token minting, and protected route access.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'user_login', type: 'stadium', position: { x: 260, y: 40 }, data: { label: 'Client Enters Credentials', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'api_gw', type: 'rect', position: { x: 260, y: 140 }, data: { label: 'API Gateway / Rate Limiter', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'auth_svc', type: 'diamond', position: { x: 248, y: 250 }, data: { label: 'Bcrypt Hash Valid?', shape: 'diamond', diagramType: 'flowchart' } },
      { id: 'issue_jwt', type: 'rect', position: { x: 260, y: 390 }, data: { label: 'Issue Signed JWT (Access & Refresh)', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'auth_err', type: 'round', position: { x: 500, y: 250 }, data: { label: 'HTTP 401 Unauthorized', shape: 'round', diagramType: 'flowchart' } },
      { id: 'dashboard', type: 'round', position: { x: 260, y: 500 }, data: { label: 'Grant Access to Dashboard', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'user_login', target: 'api_gw', type: 'custom', label: 'POST /auth/login', data: { style: 'solid', arrowType: 'arrow', label: 'POST /auth/login' } },
      { id: 'e2', source: 'api_gw', target: 'auth_svc', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e3', source: 'auth_svc', target: 'issue_jwt', type: 'custom', label: 'valid', data: { style: 'solid', arrowType: 'arrow', label: 'valid' } },
      { id: 'e4', source: 'auth_svc', target: 'auth_err', type: 'custom', label: 'invalid', data: { style: 'dashed', arrowType: 'arrow', label: 'invalid' } },
      { id: 'e5', source: 'issue_jwt', target: 'dashboard', type: 'custom', label: 'Bearer Token', data: { style: 'solid', arrowType: 'arrow', label: 'Bearer Token' } },
    ],
  },
  {
    id: 'microservices-mesh',
    title: 'Microservices Architecture',
    category: 'Architecture',
    description: 'Cloud native API gateway routing requests to isolated backend domain services.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'web_client', type: 'stadium', position: { x: 300, y: 30 }, data: { label: 'Next.js Web Client', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'api_gateway', type: 'rect', position: { x: 300, y: 130 }, data: { label: 'Traefik API Gateway', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'svc_users', type: 'rect', position: { x: 100, y: 240 }, data: { label: 'User & Account Service', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'svc_orders', type: 'rect', position: { x: 300, y: 240 }, data: { label: 'Order Processing Service', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'svc_inventory', type: 'rect', position: { x: 500, y: 240 }, data: { label: 'Inventory Service', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'kafka_bus', type: 'round', position: { x: 300, y: 360 }, data: { label: 'Apache Kafka Event Bus', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'web_client', target: 'api_gateway', type: 'custom', label: 'HTTPS Request', data: { style: 'solid', arrowType: 'arrow', label: 'HTTPS Request' } },
      { id: 'e2', source: 'api_gateway', target: 'svc_users', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e3', source: 'api_gateway', target: 'svc_orders', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e4', source: 'api_gateway', target: 'svc_inventory', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e5', source: 'svc_orders', target: 'kafka_bus', type: 'custom', label: 'order.placed', data: { style: 'dashed', arrowType: 'arrow', label: 'order.placed' } },
      { id: 'e6', source: 'kafka_bus', target: 'svc_inventory', type: 'custom', label: 'reserve stock', data: { style: 'dashed', arrowType: 'arrow', label: 'reserve stock' } },
    ],
  },
  {
    id: 'order-state-machine',
    title: 'E-Commerce Order State Machine',
    category: 'State Machine',
    description: 'Lifecycle stages of customer checkout from cart creation to final fulfillment.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'cart', type: 'stadium', position: { x: 260, y: 40 }, data: { label: 'Cart Created', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'checkout', type: 'rect', position: { x: 260, y: 140 }, data: { label: 'Checkout Initiated', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'pay_check', type: 'diamond', position: { x: 248, y: 240 }, data: { label: 'Payment Success?', shape: 'diamond', diagramType: 'flowchart' } },
      { id: 'processing', type: 'rect', position: { x: 260, y: 380 }, data: { label: 'Warehouse Fulfilling Order', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'cancelled', type: 'round', position: { x: 490, y: 240 }, data: { label: 'Order Cancelled', shape: 'round', diagramType: 'flowchart' } },
      { id: 'delivered', type: 'stadium', position: { x: 260, y: 490 }, data: { label: 'Delivered to Customer', shape: 'stadium', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'cart', target: 'checkout', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e2', source: 'checkout', target: 'pay_check', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e3', source: 'pay_check', target: 'processing', type: 'custom', label: 'Yes: Charged', data: { style: 'solid', arrowType: 'arrow', label: 'Yes: Charged' } },
      { id: 'e4', source: 'pay_check', target: 'cancelled', type: 'custom', label: 'No: Declined', data: { style: 'dashed', arrowType: 'arrow', label: 'No: Declined' } },
      { id: 'e5', source: 'processing', target: 'delivered', type: 'custom', label: 'Courier Shipped', data: { style: 'solid', arrowType: 'arrow', label: 'Courier Shipped' } },
    ],
  },
  {
    id: 'git-branching',
    title: 'Gitflow Release Strategy',
    category: 'Engineering Workflow',
    description: 'Feature branching, Pull Request reviews, develop staging, and main production tags.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'feat_branch', type: 'stadium', position: { x: 120, y: 60 }, data: { label: 'feature/add-auth', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'pr_review', type: 'rect', position: { x: 120, y: 160 }, data: { label: 'Peer Review & CI Check', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'dev_branch', type: 'rect', position: { x: 120, y: 270 }, data: { label: 'Merged into develop branch', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'staging_test', type: 'diamond', position: { x: 108, y: 380 }, data: { label: 'QA Approved on Staging?', shape: 'diamond', diagramType: 'flowchart' } },
      { id: 'main_release', type: 'stadium', position: { x: 120, y: 510 }, data: { label: 'main branch (v1.0.0 Tag)', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'hotfix', type: 'round', position: { x: 380, y: 270 }, data: { label: 'hotfix/patch-v1.0.1', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'feat_branch', target: 'pr_review', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e2', source: 'pr_review', target: 'dev_branch', type: 'custom', label: '2 Approvals', data: { style: 'solid', arrowType: 'arrow', label: '2 Approvals' } },
      { id: 'e3', source: 'dev_branch', target: 'staging_test', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e4', source: 'staging_test', target: 'main_release', type: 'custom', label: 'Sign-off', data: { style: 'solid', arrowType: 'arrow', label: 'Sign-off' } },
      { id: 'e5', source: 'hotfix', target: 'main_release', type: 'custom', label: 'Direct Patch', data: { style: 'dashed', arrowType: 'arrow', label: 'Direct Patch' } },
    ],
  },
  {
    id: 'database-er',
    title: 'Relational Database Schema (ER)',
    category: 'Database & Data',
    description: 'Entities, primary keys, and relational cardinality for e-commerce storage.',
    diagramType: 'er',
    nodes: [
      { id: 'CUSTOMER', type: 'entity', position: { x: 140, y: 80 }, data: { label: 'Customer', shape: 'entity', diagramType: 'er' } },
      { id: 'ORDER', type: 'entity', position: { x: 380, y: 80 }, data: { label: 'PurchaseOrder', shape: 'entity', diagramType: 'er' } },
      { id: 'LINE_ITEM', type: 'entity', position: { x: 380, y: 260 }, data: { label: 'LineItem', shape: 'entity', diagramType: 'er' } },
      { id: 'PRODUCT', type: 'entity', position: { x: 140, y: 260 }, data: { label: 'ProductCatalog', shape: 'entity', diagramType: 'er' } },
    ],
    edges: [
      { id: 'e1', source: 'CUSTOMER', target: 'ORDER', type: 'custom', label: 'places', data: { style: 'solid', arrowType: 'arrow', label: 'places' } },
      { id: 'e2', source: 'ORDER', target: 'LINE_ITEM', type: 'custom', label: 'contains', data: { style: 'solid', arrowType: 'arrow', label: 'contains' } },
      { id: 'e3', source: 'PRODUCT', target: 'LINE_ITEM', type: 'custom', label: 'referenced by', data: { style: 'solid', arrowType: 'arrow', label: 'referenced by' } },
    ],
  },
  {
    id: 'oauth2-sequence',
    title: 'OAuth 2.0 Auth Code Sequence',
    category: 'Security & Auth',
    description: 'Step-by-step handshake between Resource Owner, Client App, and Auth Server.',
    diagramType: 'sequence',
    nodes: [
      { id: 'user', type: 'actor', position: { x: 100, y: 60 }, data: { label: 'End User', shape: 'actor', diagramType: 'sequence' } },
      { id: 'client', type: 'rect', position: { x: 260, y: 60 }, data: { label: 'Single Page App', shape: 'rect', diagramType: 'sequence' } },
      { id: 'auth_server', type: 'rect', position: { x: 440, y: 60 }, data: { label: 'Identity Provider', shape: 'rect', diagramType: 'sequence' } },
    ],
    edges: [
      { id: 'e1', source: 'user', target: 'client', type: 'custom', label: 'Click Login with Google', data: { style: 'solid', arrowType: 'arrow', label: 'Click Login with Google' } },
      { id: 'e2', source: 'client', target: 'auth_server', type: 'custom', label: 'Redirect to /authorize', data: { style: 'solid', arrowType: 'arrow', label: 'Redirect to /authorize' } },
      { id: 'e3', source: 'auth_server', target: 'client', type: 'custom', label: 'Auth Code in Callback URL', data: { style: 'dashed', arrowType: 'arrow', label: 'Auth Code in Callback URL' } },
      { id: 'e4', source: 'client', target: 'auth_server', type: 'custom', label: 'Exchange Code for Tokens', data: { style: 'solid', arrowType: 'arrow', label: 'Exchange Code for Tokens' } },
    ],
  },
  {
    id: 'clean-architecture',
    title: 'Clean Architecture Layers',
    category: 'Architecture',
    description: 'Dependency rule and domain separation from UI to persistent database models.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'layer_entities', type: 'round', position: { x: 240, y: 40 }, data: { label: 'Domain Entities & Business Rules', shape: 'round', diagramType: 'flowchart' } },
      { id: 'layer_usecases', type: 'rect', position: { x: 240, y: 150 }, data: { label: 'Application Use Cases (Services)', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'layer_adapters', type: 'rect', position: { x: 240, y: 260 }, data: { label: 'Interface Adapters (Controllers, Repos)', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'layer_infra', type: 'stadium', position: { x: 240, y: 370 }, data: { label: 'Frameworks, Web UI, SQL Database', shape: 'stadium', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'layer_infra', target: 'layer_adapters', type: 'custom', label: 'depends on', data: { style: 'solid', arrowType: 'arrow', label: 'depends on' } },
      { id: 'e2', source: 'layer_adapters', target: 'layer_usecases', type: 'custom', label: 'implements', data: { style: 'solid', arrowType: 'arrow', label: 'implements' } },
      { id: 'e3', source: 'layer_usecases', target: 'layer_entities', type: 'custom', label: 'manipulates', data: { style: 'solid', arrowType: 'arrow', label: 'manipulates' } },
    ],
  },
  {
    id: 'event-driven-pipeline',
    title: 'Real-Time Event Processing',
    category: 'Data & Analytics',
    description: 'Streaming telemetry ingestion, real-time aggregation, and cold storage sink.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'iot_devices', type: 'stadium', position: { x: 260, y: 30 }, data: { label: 'IoT Sensors & Edge Clients', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'ingest_kinesis', type: 'rect', position: { x: 260, y: 130 }, data: { label: 'AWS Kinesis Data Stream', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'stream_worker', type: 'diamond', position: { x: 248, y: 230 }, data: { label: 'Threshold Anomaly Detected?', shape: 'diamond', diagramType: 'flowchart' } },
      { id: 'alert_sns', type: 'round', position: { x: 500, y: 230 }, data: { label: 'Immediate PagerDuty Incident', shape: 'round', diagramType: 'flowchart' } },
      { id: 's3_lake', type: 'rect', position: { x: 260, y: 370 }, data: { label: 'Parquet Lakehouse (Amazon S3)', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'bi_dashboard', type: 'round', position: { x: 260, y: 480 }, data: { label: 'Live Executive Metrics Dashboard', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'iot_devices', target: 'ingest_kinesis', type: 'custom', label: 'MQTT Telemetry', data: { style: 'solid', arrowType: 'arrow', label: 'MQTT Telemetry' } },
      { id: 'e2', source: 'ingest_kinesis', target: 'stream_worker', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e3', source: 'stream_worker', target: 'alert_sns', type: 'custom', label: 'Critical Alert', data: { style: 'dashed', arrowType: 'arrow', label: 'Critical Alert' } },
      { id: 'e4', source: 'stream_worker', target: 's3_lake', type: 'custom', label: 'Batch Write', data: { style: 'solid', arrowType: 'arrow', label: 'Batch Write' } },
      { id: 'e5', source: 's3_lake', target: 'bi_dashboard', type: 'custom', label: 'Fast Query', data: { style: 'solid', arrowType: 'arrow', label: 'Fast Query' } },
    ],
  },
  {
    id: 'serverless-stack',
    title: 'Cloud Serverless Backend',
    category: 'DevOps & Cloud',
    description: 'Scalable serverless API with CloudFront CDN, Lambda functions, and DynamoDB.',
    diagramType: 'flowchart',
    nodes: [
      { id: 'dns_route53', type: 'stadium', position: { x: 260, y: 40 }, data: { label: 'Route 53 Global DNS', shape: 'stadium', diagramType: 'flowchart' } },
      { id: 'cdn_cloudfront', type: 'rect', position: { x: 260, y: 140 }, data: { label: 'CloudFront Edge CDN', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'http_api_gw', type: 'rect', position: { x: 260, y: 240 }, data: { label: 'API Gateway HTTP Endpoint', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'lambda_node', type: 'rect', position: { x: 260, y: 340 }, data: { label: 'Node.js Lambda Function', shape: 'rect', diagramType: 'flowchart' } },
      { id: 'dynamo_db', type: 'round', position: { x: 260, y: 450 }, data: { label: 'DynamoDB Single Table', shape: 'round', diagramType: 'flowchart' } },
    ],
    edges: [
      { id: 'e1', source: 'dns_route53', target: 'cdn_cloudfront', type: 'custom', data: { style: 'solid', arrowType: 'arrow' } },
      { id: 'e2', source: 'cdn_cloudfront', target: 'http_api_gw', type: 'custom', label: 'Dynamic Request', data: { style: 'solid', arrowType: 'arrow', label: 'Dynamic Request' } },
      { id: 'e3', source: 'http_api_gw', target: 'lambda_node', type: 'custom', label: 'Event Trigger', data: { style: 'solid', arrowType: 'arrow', label: 'Event Trigger' } },
      { id: 'e4', source: 'lambda_node', target: 'dynamo_db', type: 'custom', label: 'GetItem / PutItem', data: { style: 'solid', arrowType: 'arrow', label: 'GetItem / PutItem' } },
    ],
  },
];
