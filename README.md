# True Star BD - Enterprise Digital Marketplace

Welcome to the **True Star BD** repository! This is a world-class, premium enterprise digital marketplace designed for selling AI tools, Subscriptions, Software Licenses, Game Accounts, and Premium Digital Assets.

## 🚀 Live Services (Local Development)

The platform is fully scaffolded and operational in your local environment.

### Frontend (Next.js - Port 3001)
- **Landing Page**: [http://localhost:3001/](http://localhost:3001/)
- **Product Catalog (Digital Assets)**: [http://localhost:3001/products](http://localhost:3001/products)
- **Secure Checkout**: [http://localhost:3001/checkout](http://localhost:3001/checkout)
- **Authentication**: [http://localhost:3001/auth](http://localhost:3001/auth)
- **Seller Dashboard**: [http://localhost:3001/dashboard](http://localhost:3001/dashboard)
- **Super Admin Panel**: [http://localhost:3001/admin](http://localhost:3001/admin)
- **Live Support System**: [http://localhost:3001/support](http://localhost:3001/support)

### Backend (Express API & Prisma - Port 5002)
- **API Health Check**: [http://localhost:5002/api/health](http://localhost:5002/api/health)
- **Database**: SQLite (dev.db) via Prisma ORM

## 🏗️ Architecture Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS, Framer Motion, Glassmorphism UI
- **Backend**: Node.js, Express.js, Prisma ORM, Socket.io (WebSockets)
- **Architecture Pattern**: Clean Architecture (Domain-Driven Design)
- **Modules Built**: Products, Offers, Orders, Inventory, Validation, Checkout, Chat Support.

## 💻 How to Run

If the servers stop, you can restart them using the following commands:

**1. Start Backend:**
\`\`\`bash
cd backend
npm run dev
\`\`\`

**2. Start Frontend:**
\`\`\`bash
cd frontend
npm run dev
\`\`\`

## 🔒 Security & Compliance
This platform was built adhering to enterprise security policies, including:
- 256-bit SSL Encryption standards
- JWT based Authentication
- Role-Based Access Control (RBAC: Admin, Vendor, Customer)
- Fraud Detection APIs (scaffolded)

---
*Built autonomously by Google Antigravity Advanced Agentic AI for True Star BD.*
