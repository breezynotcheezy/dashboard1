# QHaven Dashboard Backend Architecture

## Overview
The QHaven dashboard requires a comprehensive backend to support crypto discovery, PQC readiness assessment, compliance reporting, and automated remediation. This document outlines the complete backend architecture.

## Technology Stack

### Core Backend
- **Framework**: Node.js with Express.js or Fastify
- **Language**: TypeScript
- **Database**: PostgreSQL (primary) + Redis (caching/sessions)
- **Authentication**: JWT + OAuth2 for enterprise SSO
- **API**: RESTful + GraphQL (for complex queries)

### Infrastructure
- **Containerization**: Docker + Kubernetes
- **Cloud**: AWS/Azure/GCP with multi-region deployment
- **CI/CD**: GitHub Actions or GitLab CI
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## Core Services Architecture

### 1. Authentication & Authorization Service
```typescript
// auth-service.ts
interface AuthService {
  authenticate(credentials: LoginCredentials): Promise<AuthToken>
  validateToken(token: string): Promise<UserContext>
  refreshToken(refreshToken: string): Promise<AuthToken>
  revokeToken(token: string): Promise<void>
}
```

### 2. Crypto Discovery Service
```typescript
// discovery-service.ts
interface DiscoveryService {
  scanEndpoints(targets: ScanTarget[]): Promise<CryptoAsset[]>
  scanCertificates(domains: string[]): Promise<CertificateInfo[]>
  scanCodeRepositories(repos: Repository[]): Promise<CodeCryptoAsset[]>
  scanKeystores(keystorePaths: string[]): Promise<KeystoreInfo[]>
  generateSBOM(assets: CryptoAsset[]): Promise<SBOMDocument>
}
```

### 3. PQC Assessment Service
```typescript
// pqc-service.ts
interface PQCService {
  assessReadiness(assets: CryptoAsset[]): Promise<PQCReadinessScore>
  calculateRiskScore(assets: CryptoAsset[]): Promise<RiskAssessment>
  generateMigrationPlan(assets: CryptoAsset[]): Promise<MigrationPlan>
  validateCompliance(assets: CryptoAsset[]): Promise<ComplianceReport>
}
```

### 4. Compliance Reporting Service
```typescript
// compliance-service.ts
interface ComplianceService {
  generateOMBReport(data: ComplianceData): Promise<PDFDocument>
  generateCISAInventory(data: ComplianceData): Promise<CSVDocument>
  generateCryptoSBOM(data: ComplianceData): Promise<JSONDocument>
  generateNSATimeline(data: ComplianceData): Promise<PDFDocument>
  timestampDocument(document: Document): Promise<TimestampedDocument>
}
```

### 5. Automation Service
```typescript
// automation-service.ts
interface AutomationService {
  createPullRequest(changes: CodeChanges): Promise<PullRequest>
  createTicket(issue: Issue): Promise<Ticket>
  deployConfiguration(config: ConfigUpdate): Promise<DeploymentResult>
  runRemediation(asset: CryptoAsset): Promise<RemediationResult>
}
```

### 6. Monitoring Service
```typescript
// monitoring-service.ts
interface MonitoringService {
  startDeltaScan(): Promise<ScanJob>
  getCoverageMetrics(): Promise<CoverageMetrics>
  trackSLOs(): Promise<SLOStatus>
  alertOnAnomalies(thresholds: AlertThresholds): Promise<Alert[]>
}
```

## Database Schema

### Core Tables
```sql
-- Users and Organizations
CREATE TABLE organizations (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255),
  settings JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50),
  permissions JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Crypto Assets
CREATE TABLE crypto_assets (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  type VARCHAR(100) NOT NULL,
  endpoint VARCHAR(500),
  algorithm VARCHAR(100),
  key_size INTEGER,
  pqc_ready VARCHAR(50),
  criticality VARCHAR(50),
  expires_at TIMESTAMP,
  location VARCHAR(255),
  discovery_method VARCHAR(100),
  hybrid_enabled BOOLEAN DEFAULT FALSE,
  nsa_compliant BOOLEAN DEFAULT FALSE,
  sbom_generated BOOLEAN DEFAULT FALSE,
  last_scan_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Scans and Discovery
CREATE TABLE scan_jobs (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  progress INTEGER DEFAULT 0,
  results JSONB,
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Compliance Reports
CREATE TABLE compliance_reports (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  type VARCHAR(50) NOT NULL,
  format VARCHAR(20) NOT NULL,
  content BYTEA,
  metadata JSONB,
  timestamped BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Automation Actions
CREATE TABLE automation_actions (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  type VARCHAR(50) NOT NULL,
  target_id UUID,
  status VARCHAR(50) NOT NULL,
  result JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints

### Authentication
```
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh
GET  /api/auth/profile
```

### Discovery
```
POST   /api/discovery/scan
GET    /api/discovery/assets
GET    /api/discovery/assets/:id
POST   /api/discovery/sbom
GET    /api/discovery/coverage
```

### PQC Assessment
```
GET    /api/pqc/readiness
GET    /api/pqc/risk-assessment
POST   /api/pqc/migration-plan
GET    /api/pqc/compliance
```

### Compliance
```
POST   /api/compliance/reports/omb
POST   /api/compliance/reports/cisa
POST   /api/compliance/reports/sbom
POST   /api/compliance/reports/nsa
GET    /api/compliance/reports/:id
```

### Automation
```
POST   /api/automation/pr
POST   /api/automation/ticket
POST   /api/automation/deploy
POST   /api/automation/remediate
GET    /api/automation/actions
```

### Monitoring
```
GET    /api/monitoring/coverage
GET    /api/monitoring/slos
POST   /api/monitoring/delta-scan
GET    /api/monitoring/alerts
```

## Implementation Steps

### Phase 1: Core Infrastructure
1. Set up Node.js/TypeScript project structure
2. Configure PostgreSQL and Redis
3. Implement authentication service
4. Create basic CRUD operations for crypto assets
5. Set up Docker containerization

### Phase 2: Discovery Engine
1. Implement TLS certificate scanning
2. Add code repository analysis
3. Create keystore scanning capabilities
4. Build SBOM generation
5. Add coverage tracking

### Phase 3: PQC Assessment
1. Implement PQC readiness scoring
2. Add risk assessment algorithms
3. Create migration planning logic
4. Build compliance validation

### Phase 4: Compliance & Reporting
1. Implement OMB M-23-02 report generation
2. Add CISA-ACDI inventory export
3. Create Crypto-SBOM+ format
4. Build NSA CNSA 2.0 timeline tracking
5. Add RFC 3161 timestamping

### Phase 5: Automation
1. Implement GitHub/GitLab integration
2. Add ticket creation (Jira, ServiceNow)
3. Build configuration deployment
4. Create automated remediation workflows

### Phase 6: Monitoring & SLOs
1. Implement continuous delta scanning
2. Add coverage SLO tracking
3. Create alerting system
4. Build performance monitoring

## Security Considerations

### Data Protection
- Encrypt sensitive data at rest and in transit
- Implement proper key management
- Use secure communication protocols
- Regular security audits and penetration testing

### Access Control
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- API rate limiting
- Audit logging for all actions

### Compliance
- SOC 2 Type II compliance
- GDPR compliance for EU data
- FedRAMP for government customers
- Regular compliance audits

## Deployment Architecture

### Production Environment
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   API Gateway   │    │   CDN/Edge      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Kubernetes    │
                    │   Cluster       │
                    └─────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Auth Service  │    │ Discovery Svc   │    │  PQC Service    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   Database      │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │     Redis       │
                    │   Cache/Queue   │
                    └─────────────────┘
```

### Development Environment
- Local development with Docker Compose
- Automated testing with Jest and Supertest
- Code quality with ESLint and Prettier
- API documentation with Swagger/OpenAPI

## Integration Points

### External Services
- **Cloud Providers**: AWS, Azure, GCP APIs
- **Code Repositories**: GitHub, GitLab, Bitbucket APIs
- **CI/CD**: Jenkins, GitHub Actions, GitLab CI
- **Ticketing**: Jira, ServiceNow, Zendesk
- **Monitoring**: Prometheus, Grafana, DataDog

### Enterprise Integrations
- **SSO**: SAML, OAuth2, LDAP
- **SIEM**: Splunk, QRadar, ELK Stack
- **CMDB**: ServiceNow, BMC Remedy
- **Vulnerability Scanners**: Qualys, Rapid7, Tenable

## Performance Optimization

### Caching Strategy
- Redis for session storage and API responses
- CDN for static assets and reports
- Database query optimization with proper indexing
- Connection pooling for database connections

### Scalability
- Horizontal scaling with Kubernetes
- Auto-scaling based on CPU/memory usage
- Database read replicas for read-heavy operations
- Microservices architecture for independent scaling

## Monitoring & Observability

### Metrics
- API response times and error rates
- Database query performance
- Resource utilization (CPU, memory, disk)
- Business metrics (scans completed, reports generated)

### Logging
- Structured logging with correlation IDs
- Centralized log aggregation
- Log retention policies
- Security event logging

### Alerting
- Critical error alerts
- Performance degradation alerts
- Security incident alerts
- Business metric alerts

## Cost Optimization

### Infrastructure
- Use spot instances for non-critical workloads
- Implement auto-scaling to match demand
- Use reserved instances for predictable workloads
- Monitor and optimize resource usage

### Development
- Automated testing to reduce manual QA costs
- CI/CD to reduce deployment time and errors
- Code quality tools to reduce technical debt
- Documentation to reduce onboarding costs

## Next Steps

1. **Start with Phase 1**: Set up the basic infrastructure and authentication
2. **Build MVP**: Focus on core discovery and basic reporting
3. **Iterate**: Add features based on user feedback
4. **Scale**: Optimize performance and add enterprise features
5. **Compliance**: Achieve necessary certifications and compliance standards

This architecture provides a solid foundation for building a production-ready backend that supports all the features shown in your dashboard frontend.

