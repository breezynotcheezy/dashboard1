# QHaven Backend API

A comprehensive backend API for the QHaven Post-Quantum Cryptography Dashboard, providing crypto discovery, PQC readiness assessment, compliance reporting, and automated remediation capabilities.

## 🚀 Features

- **Crypto Discovery**: Automated scanning of TLS endpoints, code repositories, keystores, and CI/CD pipelines
- **PQC Assessment**: Post-quantum cryptography readiness scoring and risk assessment
- **Compliance Reporting**: Generate OMB M-23-02, CISA-ACDI, Crypto-SBOM+, and NSA CNSA 2.0 reports
- **Automation**: Automated remediation with PR generation, ticket creation, and configuration deployment
- **Monitoring**: Continuous delta scanning with coverage SLOs and alerting
- **Security**: JWT authentication, rate limiting, and comprehensive audit logging

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Express.js with middleware for security and validation
- **Database**: PostgreSQL for primary data storage
- **Cache**: Redis for session management and caching
- **Documentation**: Swagger/OpenAPI 3.0
- **Containerization**: Docker with multi-stage builds
- **Monitoring**: Prometheus + Grafana (optional)

## 📋 Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL 15+ (if running locally)
- Redis 7+ (if running locally)

## 🏗️ Installation

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start the services**
   ```bash
   # Start all services
   docker-compose up -d
   
   # Start with monitoring
   docker-compose --profile monitoring up -d
   
   # Start production setup
   docker-compose --profile production up -d
   ```

4. **Run database migrations**
   ```bash
   docker-compose exec backend npm run migrate
   ```

### Option 2: Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your local database configuration
   ```

3. **Start PostgreSQL and Redis**
   ```bash
   # Using Docker for databases
   docker-compose up postgres redis -d
   
   # Or install locally
   # PostgreSQL: https://www.postgresql.org/download/
   # Redis: https://redis.io/download
   ```

4. **Run database migrations**
   ```bash
   npm run migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Database Configuration
DATABASE_URL=postgresql://qhaven_user:qhaven_password@localhost:5432/qhaven

# Redis Configuration
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# API Configuration
API_RATE_LIMIT_WINDOW_MS=900000
API_RATE_LIMIT_MAX_REQUESTS=100

# External Services
GITHUB_TOKEN=your-github-token
GITLAB_TOKEN=your-gitlab-token
JIRA_URL=your-jira-url
JIRA_USERNAME=your-jira-username
JIRA_API_TOKEN=your-jira-api-token

# Monitoring
PROMETHEUS_ENABLED=true
GRAFANA_ENABLED=true
```

## 📚 API Documentation

Once the server is running, you can access the API documentation at:

- **Swagger UI**: http://localhost:3001/api-docs
- **Health Check**: http://localhost:3001/health

### Key Endpoints

#### Authentication
```
POST /api/auth/login          # User login
POST /api/auth/logout         # User logout
POST /api/auth/refresh        # Refresh JWT token
GET  /api/auth/profile        # Get user profile
```

#### Discovery
```
POST   /api/discovery/scan    # Start crypto discovery scan
GET    /api/discovery/assets  # Get discovered crypto assets
GET    /api/discovery/assets/:id  # Get specific asset details
POST   /api/discovery/sbom    # Generate Crypto-SBOM
GET    /api/discovery/coverage    # Get coverage metrics
```

#### PQC Assessment
```
GET    /api/pqc/readiness     # Get PQC readiness score
GET    /api/pqc/risk-assessment   # Get risk assessment
POST   /api/pqc/migration-plan    # Generate migration plan
GET    /api/pqc/compliance    # Get compliance status
```

#### Compliance
```
POST   /api/compliance/reports/omb     # Generate OMB report
POST   /api/compliance/reports/cisa    # Generate CISA inventory
POST   /api/compliance/reports/sbom    # Generate Crypto-SBOM+
POST   /api/compliance/reports/nsa     # Generate NSA timeline
GET    /api/compliance/reports/:id     # Download report
```

#### Automation
```
POST   /api/automation/pr     # Create pull request
POST   /api/automation/ticket # Create ticket
POST   /api/automation/deploy # Deploy configuration
POST   /api/automation/remediate   # Run remediation
GET    /api/automation/actions # Get automation actions
```

#### Monitoring
```
GET    /api/monitoring/coverage    # Get coverage metrics
GET    /api/monitoring/slos        # Get SLO status
POST   /api/monitoring/delta-scan  # Start delta scan
GET    /api/monitoring/alerts      # Get alerts
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### API Testing
```bash
# Test API endpoints
npm run test:api

# Load testing
npm run test:load
```

## 📊 Monitoring

### Prometheus Metrics

The API exposes Prometheus metrics at `/metrics`:

- HTTP request duration
- Request count by endpoint
- Error rates
- Database connection pool status
- Redis connection status

### Grafana Dashboards

Pre-configured dashboards are available for:

- API performance metrics
- Database performance
- Error rates and alerts
- Business metrics (scans, reports, etc.)

### Logging

Structured logging with Winston:

```bash
# View logs
docker-compose logs -f backend

# Log levels: error, warn, info, debug
```

## 🔒 Security

### Authentication & Authorization

- JWT-based authentication
- Role-based access control (RBAC)
- Multi-factor authentication support
- Session management with Redis

### API Security

- Rate limiting
- CORS configuration
- Helmet.js security headers
- Input validation and sanitization
- SQL injection prevention

### Data Protection

- Encrypted data at rest
- TLS for data in transit
- Secure key management
- Audit logging for all actions

## 🚀 Deployment

### Production Deployment

1. **Build the production image**
   ```bash
   docker build -t qhaven-backend:latest .
   ```

2. **Deploy with Docker Compose**
   ```bash
   docker-compose --profile production up -d
   ```

3. **Or deploy to Kubernetes**
   ```bash
   kubectl apply -f k8s/
   ```

### Environment-Specific Configurations

- **Development**: `docker-compose.yml`
- **Staging**: `docker-compose.staging.yml`
- **Production**: `docker-compose.prod.yml`

## 🔧 Development

### Project Structure

```
src/
├── config/          # Configuration files
├── middleware/      # Express middleware
├── routes/          # API route handlers
├── services/        # Business logic services
├── models/          # Data models
├── utils/           # Utility functions
└── types/           # TypeScript type definitions
```

### Adding New Features

1. **Create service class** in `src/services/`
2. **Add route handlers** in `src/routes/`
3. **Update database schema** if needed
4. **Add tests** in `__tests__/`
5. **Update API documentation** with Swagger comments

### Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type checking
npm run type-check
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Update documentation
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [API Docs](http://localhost:3001/api-docs)
- **Issues**: [GitHub Issues](https://github.com/qhaven/backend/issues)
- **Discussions**: [GitHub Discussions](https://github.com/qhaven/backend/discussions)

## 🔗 Related Projects

- [QHaven Frontend](https://github.com/qhaven/frontend) - React dashboard
- [QHaven CLI](https://github.com/qhaven/cli) - Command-line interface
- [QHaven SDK](https://github.com/qhaven/sdk) - JavaScript/TypeScript SDK

