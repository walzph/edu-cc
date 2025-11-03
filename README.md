# Open Educational Resource (OER) Platform

A comprehensive Open Educational Resource (OER) platform designed for teachers to share, discover, and remix educational materials. All published content is automatically licensed under Creative Commons CC BY-SA 4.0, complying with German OER metadata standards.

## Features

### Core Functionality

**User Authentication & Profiles**
- Teacher registration and login with JWT authentication
- Profile management (display name, school, bio)
- Track uploaded resources and collections

**Resource Publishing Workflow**
- **Step 1**: File upload (supports PDF, DOC, PPT, images, videos, etc.)
- **Step 2**: Add metadata (title, description, material type, subject, grade level, keywords)
- **Step 3**: **Confirmation screen** with explicit OER license agreement (CC BY-SA 4.0)
- Resources start as drafts and must be explicitly published
- Non-negotiable CC BY-SA 4.0 licensing for all published materials

**Search & Discovery**
- Homepage with featured/recent resources
- Advanced filtering by subject, grade level, and material type
- Full-text search across titles and descriptions
- Resource cards showing ratings, comments, and author info

**Community Features**
- **Comments**: Users can comment on published resources
- **Ratings**: 5-star rating system with average ratings displayed
- **Remix Function**: Create derivative works with automatic attribution
  - Copies metadata from original
  - Adds attribution in description
  - Starts as a draft for editing

**Collections**
- Create personal collections to organize resources
- Add/remove resources from collections
- Public/private collection visibility

## Technology Stack

**Frontend**
- Next.js 14+ with React and TypeScript
- Tailwind CSS for styling
- Axios for API communication

**Backend**
- Node.js with Express and TypeScript
- Prisma ORM with PostgreSQL database
- JWT authentication
- Multer for file uploads
- bcrypt for password hashing

**Database Models**
- User (teachers)
- Resource (educational materials)
- Collection (resource groupings)
- Comment (resource discussions)
- Rating (resource reviews)
- CollectionResource (many-to-many join table)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd edu-cc
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure the database**

   Create a PostgreSQL database:
   ```sql
   CREATE DATABASE oer_platform;
   ```

   Create a `.env` file in the backend directory:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/oer_platform?schema=public"
   JWT_SECRET="your_secure_secret_key_here"
   PORT=5000
   NODE_ENV=development
   UPLOAD_DIR=./uploads
   MAX_FILE_SIZE=10485760
   ```

4. **Run Prisma migrations**
   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate dev --name init
   ```

5. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

   Create a `.env.local` file (optional):
   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Backend runs on `http://localhost:5000`

2. **Start the frontend (in a new terminal)**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend runs on `http://localhost:3000`

3. **Access the application**

   Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new teacher
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Resources
- `GET /api/resources` - Get all published resources (with filters)
- `GET /api/resources/:id` - Get resource details
- `POST /api/resources` - Create draft resource (protected)
- `PUT /api/resources/:id` - Update resource (protected)
- `DELETE /api/resources/:id` - Delete resource (protected)
- `POST /api/resources/:id/publish` - Publish resource (protected)
- `GET /api/resources/my/resources` - Get user's resources (protected)
- `POST /api/resources/:id/remix` - Remix resource (protected)

### Comments
- `GET /api/comments/resource/:resourceId` - Get comments for resource
- `POST /api/comments/resource/:resourceId` - Add comment (protected)
- `PUT /api/comments/:id` - Update comment (protected)
- `DELETE /api/comments/:id` - Delete comment (protected)

### Ratings
- `GET /api/ratings/resource/:resourceId` - Get ratings for resource
- `POST /api/ratings/resource/:resourceId` - Rate resource (protected)
- `GET /api/ratings/resource/:resourceId/my-rating` - Get user's rating (protected)
- `DELETE /api/ratings/resource/:resourceId` - Delete rating (protected)

### Collections
- `GET /api/collections/my` - Get user's collections (protected)
- `GET /api/collections/:id` - Get collection details (protected)
- `POST /api/collections` - Create collection (protected)
- `PUT /api/collections/:id` - Update collection (protected)
- `DELETE /api/collections/:id` - Delete collection (protected)
- `POST /api/collections/:id/resources` - Add resource to collection (protected)
- `DELETE /api/collections/:id/resources/:resourceId` - Remove resource (protected)

### Upload
- `POST /api/upload` - Upload file (protected)
- `DELETE /api/upload/:filename` - Delete file (protected)

## Database Schema

The Prisma schema includes:

- **User**: Teacher accounts with email, password, displayName, school, bio
- **Resource**: Educational materials with metadata, licensing, and remix tracking
- **Collection**: User-created resource collections
- **Comment**: Discussion on resources
- **Rating**: 1-5 star ratings on resources
- **Enums**: MaterialType, Subject, GradeLevel

All resources include German OER metadata fields and automatic CC BY-SA 4.0 licensing.

## Key Design Principles

1. **OER First**: All published content automatically licensed under CC BY-SA 4.0
2. **Explicit Consent**: Multi-step publishing with clear license confirmation
3. **Attribution**: Automatic attribution for remixed content
4. **German Standards**: Subject and grade level enums aligned with German school system
5. **Community**: Comments and ratings foster discussion and quality improvement
6. **Accessibility**: Search and filter tools for easy resource discovery

## Development

### Backend Development
```bash
cd backend
npm run dev      # Start with auto-reload
npm run build    # Compile TypeScript
npm run migrate  # Run Prisma migrations
```

### Frontend Development
```bash
cd frontend
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
```

### Database Management
```bash
cd backend
npx prisma studio           # Open Prisma Studio (database GUI)
npx prisma migrate dev      # Create and apply new migration
npx prisma generate         # Regenerate Prisma Client
```

## Project Structure

```
edu-cc/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts        # Prisma client setup
│   │   ├── controllers/           # Request handlers
│   │   │   ├── authController.ts
│   │   │   ├── resourceController.ts
│   │   │   ├── commentController.ts
│   │   │   ├── ratingController.ts
│   │   │   ├── collectionController.ts
│   │   │   └── uploadController.ts
│   │   ├── routes/                # API routes
│   │   ├── middleware/
│   │   │   └── authMiddleware.ts  # JWT verification
│   │   ├── models/                # Type exports
│   │   └── server.ts              # Express app setup
│   ├── uploads/                   # Uploaded files (gitignored)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/                   # Next.js pages
│   │   │   ├── page.tsx           # Homepage with search
│   │   │   ├── profile/           # User profile
│   │   │   ├── resources/
│   │   │   │   ├── new/           # Upload workflow
│   │   │   │   └── [id]/          # Resource detail
│   │   │   └── layout.tsx
│   │   ├── components/            # Reusable components
│   │   ├── services/
│   │   │   └── api.ts             # API client
│   │   └── types/
│   │       └── index.ts           # TypeScript types
│   └── package.json
└── README.md
```

## Contributing

Contributions are welcome! Please ensure:
- Code follows TypeScript best practices
- API endpoints are properly authenticated
- OER licensing principles are maintained
- All published content remains CC BY-SA 4.0

## License

This platform code is licensed under the MIT License.

**Important**: All educational resources published through this platform are automatically licensed under **Creative Commons CC BY-SA 4.0**, which cannot be changed or revoked.