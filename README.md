# Full Stack Blog Application

A full-stack blog application built using React, Node.js, Express.js, and PostgreSQL. Users can create accounts, authenticate, publish blog posts, manage their posts, and interact through comments.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Authorization for user-specific operations.

### Blog Posts
- Create, read, update, and delete posts.
- View individual posts.
- View your own posts.
- Search and filter posts.
- Pagination.

### Comments
- Add comments to blog posts.
- View comments.
- Delete your own comments.

### Frontend
- Responsive React interface.
- React Router for navigation.
- Authentication Context for managing login state.
- Loading, error, and empty states.

## Tech Stack

**Frontend**
- React
- React Router
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs

## Project Structure

```text
Blog-Project-Final/
├── blog-backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── schema.sql
│   └── server.js
│
├── blog-frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sobit02/full-stack-blog-app.git
cd full-stack-blog-app
```

### 2. Backend Setup

```bash
cd blog-backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure your PostgreSQL credentials and JWT secret in `.env`.

### 3. Database Setup

Create a PostgreSQL database.

Run the SQL commands from `schema.sql` against your newly created database to create the required tables.

### 4. Start the Backend

```bash
npm run dev
```

### 5. Frontend Setup

Open another terminal from the project root:

```bash
cd blog-frontend
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

The backend runs at:

```text
http://localhost:5000
```

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| NODE_ENV | Application environment |
| JWT_SECRET | Secret used for JWT signing |
| DB_HOST | PostgreSQL host |
| DB_PORT | PostgreSQL port |
| DB_NAME | Database name |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| CLIENT_ORIGIN | Frontend origin for CORS |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

**Important:** Never commit actual `.env` files or expose database credentials and JWT secrets.

## Future Improvements

- Deployment and production configuration.
- Automated testing.
- Rich-text editor.
- User profile management.

## Author

**Sobit Singh**

GitHub: [@sobit02](https://github.com/sobit02)
