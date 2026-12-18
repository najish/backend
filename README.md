 
# 🛒 E-Commerce Backend API

A scalable and modular RESTful API built with **Node.js, Express.js, MySQL, and Sequelize ORM** to power a modern e-commerce application.

This backend provides the foundation for managing customers, authentication, products, categories, shopping carts, orders, and other essential e-commerce operations.

---

## 🚀 Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MySQL 8.4 | Relational database |
| Sequelize ORM | Database modeling and queries |
| JWT | Authentication |
| bcrypt | Password hashing |
| dotenv | Environment configuration |
| Docker | Containerization |
| Nodemon | Development server |

---

## ✨ Features

- RESTful API architecture.
- Modular MVC-based project structure.
- MySQL database integration.
- Sequelize models and migrations.
- Database connection management.
- Customer management.
- Authentication and authorization foundation.
- Password hashing and secure credential management.
- Centralized error handling.
- Environment-based configuration.
- Dockerized backend environment.

---

## 📁 Project Structure

```text
backend/
│
├── config/
│   ├── config.cjs
│   └── connectDB.js
│
├── controllers/
│   ├── customerController.js
│   ├── productController.js
│   └── categoryController.js
│
├── middleware/
│   └── errorMiddleware.js
│
├── migrations/
│
├── models/
│   ├── Customer.js
│   ├── Product.js
│   └── Category.js
│
├── routes/
│   ├── customerRoutes.js
│   ├── productRoutes.js
│   └── categoryRoutes.js
│
├── seeders/
│
├── config/
│
├── .env
├── .env.example
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── server.js
```

---

## ⚙️ Getting Started

### 1. Prerequisites

Make sure you have installed:

- Node.js 22+
- npm
- MySQL 8.4+
- Git
- Docker (optional)

### 2. Clone the Repository

```bash
git clone https://github.com/najish/backend.git

cd backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5001

DB_HOST=localhost
DB_PORT=3306
DB_NAME=ecommerce_db
DB_USER=ecommerce_user
DB_PASSWORD=your_password
DB_DIALECT=mysql

JWT_SECRET=your_secure_jwt_secret
```

Update the environment variables according to your local database configuration.

### 5. Run Database Migrations

```bash
npx sequelize-cli db:migrate
```

To seed sample data:

```bash
npx sequelize-cli db:seed:all
```

### 6. Start the Development Server

```bash
npm run dev
```

Or start the production server:

```bash
npm start
```

The API will be available at:

```text
http://localhost:5001
```

---

## 🐳 Docker Setup

The backend supports Docker-based development and deployment.

Build the Docker image:

```bash
docker build -t ecommerce-backend .
```

Start the application using Docker Compose:

```bash
docker compose up -d --build
```

View running containers:

```bash
docker ps
```

View application logs:

```bash
docker logs -f express_container
```

Stop containers:

```bash
docker compose down
```

**Note:** When connecting to MySQL from another container on the same Docker network, use the MySQL container's internal port `3306`, not the host-mapped port `3307`.

---

## 🔗 API Endpoints

Base URL:

```text
http://localhost:5001/api
```

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Customers | GET | `/customers` | Get all customers |
| Customers | GET | `/customers/:id` | Get customer by ID |
| Customers | POST | `/customers` | Create customer |
| Products | GET | `/products` | Get all products |
| Products | GET | `/products/:id` | Get product by ID |
| Categories | GET | `/categories` | Get all categories |

*Endpoints are subject to implementation in the application.*

---

## 🔐 Security

Security considerations include:

- Password hashing using bcrypt.
- JWT-based authentication.
- Environment variables for sensitive configuration.
- Input validation and sanitization.
- Centralized error handling.
- Avoiding exposure of database credentials.
- Restricting access to protected API routes.

---

## 🗄️ Database

The application uses MySQL with Sequelize ORM.

Core database entities include:

- Customers
- Customer Credentials
- Customer Addresses
- Categories
- Products
- Carts
- Cart Items
- Orders
- Order Items

Database schema changes are managed through Sequelize migrations.

---

## 🧑‍💻 Development Workflow

```bash
# Check repository status
git status

# Stage changes
git add .

# Commit changes
git commit -m "Describe your changes"

# Push to GitHub
git push
```

---

## 🛣️ Roadmap

- [x] Express server setup
- [x] MySQL database integration
- [x] Sequelize ORM configuration
- [x] Database migrations and seeders
- [x] Docker development environment
- [ ] Customer registration and login
- [ ] JWT authentication and authorization
- [ ] Product management APIs
- [ ] Shopping cart APIs
- [ ] Order management APIs
- [ ] Request validation
- [ ] Unit and integration testing
- [ ] API documentation with Swagger
- [ ] Production deployment

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

## 📄 License

This project is intended for learning and development purposes. Add an appropriate open-source license before distributing it publicly.

---

**Built with ❤️ using Node.js, Express.js, and MySQL.**