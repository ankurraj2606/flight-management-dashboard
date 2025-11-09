# Flight Management Dashboard

A modern, real-time flight management system built with Next.js 15, MongoDB, Redis, and TypeScript. Features authentication, flight tracking, and a responsive dashboard interface.

## 🚀 Features

- **Real-time Flight Tracking**: Monitor flight statuses, schedules, and updates
- **User Authentication**: Secure login system with role-based access (Admin/Operator)
- **Flight Management**: Create, update, and track flight information
- **Responsive Design**: Modern UI built with Tailwind CSS and shadcn/ui
- **Database Integration**: MongoDB with Mongoose ODM
- **Caching**: Redis for performance optimization
- **Docker Support**: Complete containerized deployment

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Cache**: Redis
- **Authentication**: NextAuth.js
- **Deployment**: Docker & Docker Compose

## 📋 Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerized deployment)
- MongoDB (local installation or Docker)

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd flight-management-dashboard
   ```

2. **Start all services**

   ```bash
   docker-compose up -d
   ```

3. **Access the application**

   - Dashboard: http://localhost:3000
   - MongoDB Admin: http://localhost:8081 (admin/pass123)

4. **Default login credentials**
   - Email: `admin@example.com`
   - Password: `password123`

### Option 2: Local Development

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up MongoDB**

   - Install MongoDB locally or use Docker:

   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   ```

3. **Configure environment**

   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your MongoDB URI
   ```

4. **Seed the database**

   ```bash
   npx tsx src/scripts/seed.ts
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## 🐳 Docker Services

The `docker-compose.yml` includes:

- **mongodb**: MongoDB 7.0 database with authentication
- **redis**: Redis cache with password protection
- **app**: Next.js application in development mode
- **mongo-express**: Web-based MongoDB admin interface (optional)

### Useful Docker Commands

```bash
# Start all services
docker-compose up -d

# Start with MongoDB admin interface
docker-compose --profile tools up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

## 📁 Project Structure

```
flight-management-dashboard/
├── src/
│   ├── app/                 # Next.js app directory
│   │   ├── api/            # API routes
│   │   ├── auth/           # Authentication pages
│   │   └── layout.tsx      # Root layout
│   ├── components/         # React components
│   ├── lib/               # Utility libraries
│   └── models/            # Mongoose models
├── init-mongo/            # Database initialization scripts
├── public/                # Static assets
├── docker-compose.yml     # Docker services configuration
├── Dockerfile            # Container build configuration
└── package.json          # Dependencies and scripts
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/flight-dashboard

# Authentication
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# Redis (optional)
REDIS_URL=redis://localhost:6379
```

### Database Models

- **User**: Authentication and role management
- **Flight**: Flight information and status tracking

## 🎯 API Endpoints

- `GET /api/flights` - List flights with filtering and pagination
- `POST /api/flights` - Create new flight (admin only)
- `PUT /api/flights/[id]` - Update flight status
- `DELETE /api/flights/[id]` - Delete flight (admin only)
- `GET /api/health` - Health check endpoint

## 🔐 Authentication

The application uses NextAuth.js with credentials provider:

- **Admin**: Full access to all features
- **Operator**: Read-only access to flight data

Default credentials:

- Email: `admin@example.com` / Password: `password123`
- Email: `operator@example.com` / Password: `password123`

## 🧪 Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## 📊 Database Seeding

To populate the database with sample data:

```bash
npx tsx src/scripts/seed.ts
```

This creates:

- 2 user accounts (admin and operator)
- 200 sample flights with various statuses

## 🚀 Deployment

### Production Docker Build

```bash
# Build for production
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Environment Configuration

For production deployment, update the environment variables in `docker-compose.yml`:

```yaml
environment:
  NODE_ENV: production
  MONGODB_URI: mongodb://username:password@host:port/database
  NEXTAUTH_SECRET: your-production-secret
  NEXTAUTH_URL: https://yourdomain.com
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000, 27017, 6379, 8081 are available
2. **MongoDB connection**: Check MongoDB is running and credentials are correct
3. **Build failures**: Clear Docker cache with `docker system prune`

### Health Checks

- Application: http://localhost:3000/api/health
- MongoDB: Check container logs with `docker-compose logs mongodb`
- Redis: Check container logs with `docker-compose logs redis`

For more help, check the Docker Compose logs or create an issue in the repository.
