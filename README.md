# RBAC - Role-Based Access Control Application

A modern, full-featured User & Role Management application built with Next.js, React, Tailwind CSS, and MongoDB.

## Features

- 🔐 NextAuth authentication
- 👥 User management (Create, Edit, Enable/Disable)
- 🎭 Role & Permission management
- 🛡️ Granular permission control for routes/pages
- 📊 Role-specific dashboards
- 🎨 Modern gradient design with dark mode
- 🗄️ MongoDB database

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory:
```
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key_here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Super Admin

On first run, a super admin user will be created automatically:
- Email: admin@example.com
- Password: admin123

**Please change this password after first login!**
