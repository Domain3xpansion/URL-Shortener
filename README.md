# URL Shortener

A RESTful URL Shortener built with **Node.js, Express.js, and PostgreSQL**. The application allows registered users to generate short, shareable URLs, manage their shortened links, and redirect visitors to their original destinations.

## Features

- **User Registration:** Register users with first name, optional last name, email, and password.
- **User Authentication:** Authenticate users using JWT-based authentication.
- **Password Hashing:** Store passwords using salted HMAC-SHA256 hashing.
- **URL Shortening:** Generate unique 7-character short codes using Nanoid.
- **Custom Short Codes:** Allow users to provide their own short codes.
- **URL Redirection:** Redirect visitors to the original URL using the generated short code.
- **URL Management:** Retrieve shortened URLs belonging to the authenticated user.
- **Request Validation:** Validate request bodies using Zod.
- **Database Persistence:** Store user information and URL mappings in PostgreSQL.
- **Docker Support:** Run PostgreSQL locally using Docker Compose.

## Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript (ES Modules) | Application language |
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| PostgreSQL 16 | Relational database |
| Drizzle ORM | Database queries and schema management |
| JSON Web Token (JWT) | Authentication |
| Nanoid | Short-code generation |
| Zod | Request validation |
| Docker Compose | Local database environment |
| pnpm | Package management |

## Project Structure

```text
URL-Shortener/
│
├── db/
│   └── index.js
│
├── middlewares/
│   └── auth.middleware.js
│
├── models/
│   ├── index.js
│   ├── user.model.js
│   └── url.model.js
│
├── routes/
│   ├── user.routes.js
│   └── url.routes.js
│
├── services/
│   └── user.services.js
│
├── validation/
│   └── request.validation.js
│
├── .gitignore
├── docker-compose.yml
├── drizzle.config.js
├── index.js
├── package.json
├── pnpm-lock.yaml
└── README.md
```

## API Documentation

All API endpoints accept JSON request bodies where applicable.

### 1. User Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/user/signup` | Register a new user |
| POST | `/user/login` | Authenticate a user and receive a JWT |

#### Register a new user

**Endpoint:** `POST /user/signup`

Request body:

```json
{
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

`lastname` is optional.

Successful response (HTTP 201):

```json
{
  "data": {
    "userId": "generated-uuid"
  }
}
```

#### Login

**Endpoint:** `POST /user/login`

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Successful response:

```json
{
  "token": "your-jwt-token"
}
```

Use this token to access protected endpoints.

### 2. URL Management

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/short` | Required | Create a shortened URL |
| GET | `/codes` | Required | Retrieve the user's shortened URLs |
| GET | `/:shortCode` | Not required | Redirect to the original URL |

#### Create a shortened URL

**Endpoint:** `POST /short`

Request headers:

```text
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

Request body:

```json
{
  "url": "https://www.example.com"
}
```

Successful response (HTTP 201):

```json
{
  "id": "generated-uuid",
  "shortCode": "Ab3xYz9",
  "targetURL": "https://www.example.com"
}
```

#### Create a URL with a custom short code

Request body:

```json
{
  "url": "https://www.example.com",
  "code": "my-link"
}
```

The application uses the provided code instead of generating a Nanoid code.

Short codes must be unique because the database enforces a unique constraint on the code column.

#### Retrieve shortened URLs

**Endpoint:** `GET /codes`

Request header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Returns the shortened URL records associated with the authenticated user.

#### Redirect to the original URL

**Endpoint:** `GET /:shortCode`

Example:

```text
GET /Ab3xYz9
```

The application looks up the short code in PostgreSQL and redirects the visitor to the corresponding original URL.

If the short code does not exist, the API returns HTTP 404.

### Authentication

Protected endpoints use JWT authentication through Express middleware.

The client must provide the token in the following format:

```text
Authorization: Bearer <JWT_TOKEN>
```

The authentication middleware verifies the token and attaches the decoded user information to the request object.

## Database Schema

The application uses PostgreSQL with Drizzle ORM.

### Users Table

| Column | Description |
|---|---|
| id | UUID primary key, generated automatically |
| first_name | User's first name |
| last_name | User's last name (nullable) |
| email | Unique email address |
| password | Hashed password |
| salt | Salt used for password hashing |
| created_at | Account creation timestamp |
| updated_at | Last update timestamp (nullable) |

### URLs Table

| Column | Description |
|---|---|
| id | UUID primary key, generated automatically |
| code | Unique short code |
| target_url | Original destination URL |
| user_id | Foreign key referencing the user |
| created_at | URL creation timestamp |
| updated_at | Last update timestamp (nullable) |

Each shortened URL belongs to a registered user through the `user_id` foreign key.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js
- pnpm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd URL-Shortener
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL=postgresql://postgres:<POSTGRES_PASSWORD>@localhost:5432/postgres
JWT_SECRET=<YOUR_RANDOM_JWT_SECRET>
PORT=8000
POSTGRES_PASSWORD=<YOUR_POSTGRES_PASSWORD>
```

Replace the placeholders with your own credentials.

Make sure `.env` is excluded from Git and never commit secrets to the repository.

**Docker configuration note:** Update the `POSTGRES_PASSWORD` setting in `docker-compose.yml` to use `${POSTGRES_PASSWORD}` rather than a hardcoded password. This allows Docker Compose to read the password from the root `.env` file.

### 4. Start PostgreSQL

Run:

```bash
docker compose up -d
```

Verify that the database container is running:

```bash
docker compose ps
```

### 5. Synchronize the database schema

Run:

```bash
pnpm db:push
```

This uses Drizzle Kit to synchronize the database schema defined in the project with PostgreSQL.

### 6. Start the application

```bash
pnpm dev
```

The server runs on port `8000` by default. You can override this using the `PORT` environment variable.

### 7. Verify the application

Open:

```text
http://localhost:8000/
```

Expected response:

```json
{
  "status": "Server is up and running"
}
```

Your URL Shortener backend is now running locally.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start the development server with Node.js watch mode |
| `pnpm db:push` | Synchronize database schema using Drizzle Kit |
| `pnpm db:studio` | Launch Drizzle Studio |

## Future Enhancements

Potential improvements for future versions:

- Use Argon2id or bcrypt for password hashing.
- Configure JWT expiration and refresh-token handling.
- Implement API rate limiting.
- Add improved error handling and duplicate short-code handling.
- Introduce URL expiration functionality.
- Implement click tracking and analytics.
- Build a frontend dashboard for managing shortened URLs.
- Add automated API testing.
- Deploy the application to a cloud hosting platform.

## License

This project is licensed under the ISC License.