<a id="top"></a>

<div align="center">

# 🛍️ Bon Marché — PERN Commerce

### AI-powered e-commerce · Full-stack portfolio project

**PostgreSQL · Express.js · React · Node.js**

An evolving full-stack e-commerce application migrating the original **Bon Marché MERN** shop to **PostgreSQL and Sequelize**, with a React + TypeScript storefront and a planned AI shopping assistant.

[![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=0B1F2A)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Express](https://img.shields.io/badge/Express.js-5-222222?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

![Status](https://img.shields.io/badge/Status-In%20Development-F59E0B?style=flat-square)
![AI](https://img.shields.io/badge/AI%20Shopping%20Assistant-Planned-8B5CF6?style=flat-square)
![TanStack Query](https://img.shields.io/badge/TanStack%20Query-Planned-FF4154?style=flat-square)
![Sequelize](https://img.shields.io/badge/ORM-Sequelize%206-52B0E7?style=flat-square&logo=sequelize&logoColor=white)

**[Repository](https://github.com/Arnaudbrice/pern-training)** · **[Features](#-features)** · **[Architecture](#-architecture)** · **[Getting started](#-getting-started)** · **[Roadmap](#-roadmap)**

</div>

---

## 🌟 About the project

**Bon Marché PERN** is my primary full-stack portfolio project. It evolves the original MERN shop into a relational, tested PERN application, built around four technologies:

- **P**ostgreSQL — relational data storage and database-level integrity
- **E**xpress.js — REST API and server-side business logic
- **R**eact — interactive, responsive shopping experience
- **N**ode.js — JavaScript runtime for the backend

The goal is to deliver an end-to-end shopping experience: product discovery, accounts, favorites, carts, reviews, and a reliable order workflow — backed by a carefully designed relational database. Four engineering priorities guide the project: **modern architecture, security and privacy, cloud and DevOps, and AI integration**.

> [!IMPORTANT]
> **Development status:** This is a **full PERN-stack project**, not a backend-only product. The repository currently contains the **Node.js / Express / PostgreSQL foundation**. The **React frontend will be migrated to TypeScript and integrated into this same project**. The AI assistant, cloud deployment and architectural enhancements are roadmap items, not completed functionality. The original MERN shop remains a separate maintenance project.

## ✨ Features

<table>
<tr><th align="left">✅ Implemented in the repository</th><th align="left">🚧 In progress / planned</th></tr>
<tr><td valign="top">

- Product REST API (CRUD)
- User and category creation endpoints
- Sequelize models for users, products, categories, addresses, orders, order items, carts, cart items, reviews, and favorites
- One-to-one, one-to-many, and many-to-many associations
- Versioned PostgreSQL migrations
- Cart quantity, product price, stock, weight, and review-rating constraints
- Favorites with a composite primary key and cascade deletion
- Product rating aggregation with `LEFT JOIN`, including products without reviews
- Product model TypeScript migration and boundary-value validation tests
- Migration replay on an empty audit database (000, 004–022)
- Composite unique indexes to prevent duplicates
- Transaction-based database integration tests

</td><td valign="top">

- **React + TypeScript storefront inside this repository**
- Responsive product listings, detail pages, search, and filters
- Shopping cart and checkout UI
- Authentication and account experience
- Review and favorite API/UI integration; half-star rating display
- Order placement and history endpoints / UI
- Additional API and integration test coverage
- Automated schema audit (BE-016, in progress)
- Modular services, security hardening, caching and background jobs
- AI search, recommendations and shopping assistant
- Deployment and CI/CD setup

</td></tr>
</table>

### ⭐ Product ratings: a deliberate design decision

Customers can submit **whole-star reviews (1–5)**. The **average rating** is calculated from all reviews and can be rendered in React in **half-star increments** (for example, `4.33 → 4.5 ⭐` for display). The stored review values remain integers. The tested aggregate derives `averageRating` and `reviewCount` from review rows, rather than storing redundant averages in Products. Unrated products return `null` for the average and `0` reviews; the API should preserve that distinction.

## 🧱 Tech stack

| Layer                               | Technology                                                  | Role                                                                |
| :---------------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------ |
| Frontend **(planned integration)**  | **React, TypeScript, TanStack Query**                       | Component-based UI, shopping experience and server-state management |
| Backend **(implemented)**           | **Node.js, Express 5**                                      | REST endpoints, controllers, middleware                             |
| Database **(implemented)**          | **PostgreSQL**                                              | Relational data and constraints                                     |
| ORM **(implemented)**               | **Sequelize 6 / Sequelize CLI**                             | Models, associations, migrations                                    |
| Tooling                             | TypeScript, ESLint, npm                                     | Type checking and code quality                                      |
| Tests **(implemented)**             | Node.js `assert/strict`, PostgreSQL transactions            | Database integration, validation and constraint testing             |
| Testing **(planned)**               | Vitest, React Testing Library, MSW, Playwright              | Unit, component, API-mocking and end-to-end coverage                |
| Architecture **(planned)**          | Service layer, repositories, Redis, BullMQ, OpenAPI/Swagger | Modular services, caching, background jobs and API contracts        |
| Security **(planned enhancements)** | Zod, JWT/RBAC hardening, OAuth 2.0 / OpenID Connect         | Input validation, authentication and authorization                  |
| DevOps **(planned)**                | Docker Compose, GitHub Actions, AWS EC2/RDS/S3, Nginx       | Automated checks, repeatable environments and cloud deployment      |
| AI **(planned)**                    | PostgreSQL + pgvector, LLM API, RAG, SSE                    | Semantic search, grounded recommendations and streaming responses   |

## 🏗️ Architecture

```mermaid
flowchart TB
    U[Customer / Browser] --> R[React + TypeScript Storefront<br/>Planned / In Development]
    R -->|REST API / JSON| E[Node.js + Express API<br/>Implemented]
    E --> S[Sequelize ORM<br/>Models + Associations]
    S --> P[(PostgreSQL<br/>Tables + Constraints)]
    E --> T[Database Integration Tests]
    T --> P
```

### Main data relationships

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : owns
    CATEGORIES ||--o{ PRODUCTS : categorizes
    USERS ||--o{ ADDRESSES : has
    USERS ||--o| CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : referenced_by
    USERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
    USERS ||--o{ REVIEWS : writes
    PRODUCTS ||--o{ REVIEWS : receives
    USERS ||--o{ USER_FAVORITES : saves
    PRODUCTS ||--o{ USER_FAVORITES : is_saved
```

The user model also references an optional **default address**.

### 🔐 Database rules

| Business rule                                             | PostgreSQL enforcement                            |
| :-------------------------------------------------------- | :------------------------------------------------ |
| One cart per user                                         | `UNIQUE (userId)`                                 |
| One cart row per product                                  | `UNIQUE (cartId, productId)`                      |
| Quantity must be positive                                 | `CHECK (quantity >= 1)`                           |
| Price and stock cannot be negative                        | `CHECK (price >= 0)` and `CHECK (stock >= 0)`     |
| A favorite is unique per user and product                 | Composite `PRIMARY KEY (userId, productId)`       |
| Removing a user or product clears corresponding favorites | `ON DELETE CASCADE` on both favorite foreign keys |
| Product weight must be positive                           | `CHECK (weightGrams >= 1)`                        |
| Review rating must be 1–5                                 | `INTEGER` + `CHECK (rating BETWEEN 1 AND 5)`      |
| A user can review a product only once                     | `UNIQUE (productId, userId)`                      |
| Deleting a reviewer removes their reviews                 | `ON DELETE CASCADE`                               |
| A product with reviews cannot be deleted                  | `ON DELETE RESTRICT`                              |
| Removing a default address clears the reference           | `ON DELETE SET NULL`                              |

These constraints protect the data even when application-level validation is bypassed. Product deletion can still be blocked by other references (such as reviews, cart items or order items).

## 🔌 REST API

Existing REST API foundation (as documented in the project; routes are subject to the ongoing API audit):

|  Method  | Endpoint            | Description       |
| :------: | :------------------ | :---------------- |
|  `GET`   | `/api/products`     | Get products      |
|  `GET`   | `/api/products/:id` | Get one product   |
|  `POST`  | `/api/products`     | Create a product  |
|  `PUT`   | `/api/products/:id` | Update a product  |
| `DELETE` | `/api/products/:id` | Delete a product  |
|  `POST`  | `/api/users`        | Create a user     |
|  `POST`  | `/api/categories`   | Create a category |

> Cart, review, and order database models exist, but their complete public REST APIs and React screens are still being developed.

## 🚀 Getting started

### Requirements

- Node.js **24+** (used by this backend for native TypeScript model imports)
- PostgreSQL
- npm

### 1. Clone the repository

```bash
git clone https://github.com/Arnaudbrice/pern-training.git
cd pern-training
npm install
```

> **Current setup note:** The existing Sequelize CLI config calls `require("dotenv")`. If `dotenv` is not installed, add it with `npm install dotenv` before migrating.

### 2. Configure PostgreSQL

Create a local PostgreSQL database (for example, `pern_refresh`) and a `.env` file at the repository root:

```dotenv
PG_URI=postgres://postgres:YOUR_PASSWORD@localhost:5432/pern_refresh
PORT=3000
```

Replace the credentials and port with your own configuration. Never commit `.env` or real passwords.

### 3. Run migrations

```bash
npm run migrate
npm run migrate-status
```

### 4. Start the backend

```bash
npm run dev
```

Backend default: **http://localhost:3000**

**React frontend setup:** will be documented once the frontend is added to this repository. There is no frontend startup command to run yet.

## 🧪 Testing

This project tests actual PostgreSQL behavior, not only mocked results. Tests create records inside transactions and roll back to avoid leaving test data behind.

```bash
# Cart associations and constraints
node --env-file=.env src/scripts/cart-db-test.js
node --env-file=.env src/scripts/cart-item-db-test.js
node --env-file=.env src/scripts/cart-item-constraints-db-test.js

# Review associations
node --env-file=.env src/scripts/review-db-test.js

# Review constraints
node --env-file=.env src/scripts/review-constraints-db-test.js

# Favorites
node --env-file=.env src/scripts/user-favorites-db-test.js
node --env-file=.env src/scripts/user-favorites-constraints-db-test.js

# Products: associations, validation, constraints and aggregation
node --env-file=.env src/scripts/product-db-test.js
node --env-file=.env src/scripts/product-validation-test.js
node --env-file=.env src/scripts/product-constraints-db-test.js
node --env-file=.env src/scripts/product-rating-db-test.js

# Type check and lint
npx tsc --noEmit
npm run lint
```

The database test suites above have been reported passing during development. The integration-test approach checks **CHECK**, **UNIQUE**, **CASCADE**, and **RESTRICT** using real SQL errors and isolated transactions. The product model validation suite verifies invalid values and boundary values before writes. An empty audit database has successfully replayed migrations 000 and 004–022. **BE-016** will automate the comparison of ORM metadata with the actual database schema and complete regression verification. Run these commands against a dedicated development or test database, never production.

## 📂 Project structure

```text
pern-training/
├── src/                      # Backend (currently implemented)
│   ├── controllers/          # Express controller functions
│   ├── routers/              # API route definitions
│   ├── middleware/           # Error handling
│   ├── models/               # Sequelize JS/TS models and associations
│   ├── db/                   # Connection, CLI configuration, migrations
│   ├── scripts/              # PostgreSQL integration tests
│   └── index.js              # Express app entry point
├── client/                   # React + TypeScript frontend (planned)
├── package.json
└── tsconfig.json
```

_`client/` illustrates the planned full-stack layout; it is not yet present in the repository._

## 🗺️ Roadmap

The 16-week roadmap is a flexible engineering plan, not a delivery guarantee. Existing functionality is retained while each enhancement is introduced, tested and documented incrementally.

| Phase       | Focus                                          | Status      |
| :---------- | :--------------------------------------------- | :---------- |
| Weeks 1–4   | Full-stack foundation and modular architecture | In progress |
| Weeks 5–7   | Security and privacy                           | Planned     |
| Weeks 8–10  | Cloud and DevOps                               | Planned     |
| Weeks 11–14 | AI integration                                 | Planned     |
| Weeks 15–16 | Testing, demo and portfolio                    | Planned     |

### Phase 1 — Full-stack foundation and modern architecture

- [x] PostgreSQL schema, migrations and Sequelize associations
- [x] Product CRUD foundation and basic user/category routes
- [x] Cart / CartItem constraints and integration tests
- [x] Review models, rating rules and association / constraint tests
- [x] Favorites model, composite primary key and cascade tests
- [x] Typed Product model, model validation and DB constraint tests
- [x] Product rating aggregation and regression tests
- [x] Replay migrations on a fresh PostgreSQL database
- [ ] **BE-016: automated model/schema audit** — compare table and column metadata, nullability, types, defaults, constraints, foreign keys and indexes
- [ ] Verify remaining API routes and complete authentication, cart, order, review and favorite workflows
- [ ] Migrate and integrate the React + TypeScript storefront; use TanStack Query for server state
- [ ] Organize backend business logic into a modular monolith with service and repository layers
- [ ] Standardize error handling, transaction boundaries and index strategy
- [ ] Add OpenAPI/Swagger documentation, Redis caching and BullMQ background jobs where justified

Proposed backend structure (target layout, not the current repository structure):

```text
src/
├── modules/
│   ├── auth/
│   ├── products/
│   ├── categories/
│   ├── carts/
│   ├── orders/
│   ├── users/
│   ├── reviews/
│   ├── favorites/
│   └── ai/
├── middleware/
├── config/
├── shared/
├── db/
└── tests/
```

The target is a **modular monolith**, not a microservices migration. Docker Compose is the starting point; Kubernetes is not required for this project.

### Phase 2 — Security and privacy

- [ ] Harden JWT authentication, HttpOnly cookie handling and role-based access control (RBAC)
- [ ] Introduce Zod runtime validation and explicit request/response DTOs
- [ ] Evaluate and integrate OAuth 2.0 / OpenID Connect using a trusted identity provider
- [ ] Add rate limiting and protect against CSRF, XSS, SQL injection and broken object-level authorization
- [ ] Manage secrets and environment variables securely; review logging for sensitive data
- [ ] Define personal-data retention and deletion workflows
- [ ] Use OWASP ASVS as a security verification checklist and document results
- [ ] Extend the threat model to AI and prompt injection

References: [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) · [OWASP GenAI Security Project](https://genai.owasp.org/)

### Phase 3 — Cloud and DevOps

- [ ] Create Dockerfiles for backend and frontend and a Docker Compose local environment
- [ ] Automate linting, type checking, migrations and test suites in GitHub Actions
- [ ] Prepare an AWS deployment using EC2, RDS and S3, with cost-aware sizing
- [ ] Configure Nginx, HTTPS, health checks and centralized application logging
- [ ] Add database backup/restore procedures, monitoring and automatic deployments
- [ ] Document configuration, release and rollback procedures

### Phase 4 — AI-powered shopping

- [ ] Natural-language product search with validated filters
- [ ] AI shopping assistant with a conversational product recommendation UI
- [ ] Generate draft product descriptions for authorized users to review
- [ ] Create product embeddings and evaluate semantic search with pgvector
- [ ] Implement RAG (retrieval-augmented generation) using existing product data
- [ ] Stream assistant responses with server-sent events (SSE)
- [ ] Add AI-specific tests, prompt injection defenses, output validation and usage limits

Example: a shopper asks _"I'm looking for a gift under €50."_ The API validates the budget, retrieves matching products from PostgreSQL, and asks the LLM to recommend only relevant results. Current price, availability and checkout decisions remain controlled by the application, not the model.

Target architecture (planned):

```mermaid
flowchart TB
    C[Customer] --> F[React + TypeScript and TanStack Query]
    F -->|REST request| A[Express AI Service]
    A --> V[Zod validation and authorization]
    V --> R[Product retrieval and structured filters]
    R --> P[(PostgreSQL + pgvector)]
    P --> R
    R --> L[LLM API with product context]
    L -->|Validated response stream| A
    A -->|SSE| F
```

Prototype locally with test data before enabling paid APIs or cloud services. Product retrieval and structured filters are the source of truth; untrusted product text and customer prompts must not override application rules. See [pgvector](https://github.com/pgvector/pgvector).

### Phase 5 — Quality, demo and portfolio

- [ ] Expand backend service and API test coverage
- [ ] Add Vitest, React Testing Library and MSW tests for frontend workflows
- [ ] Verify key shopping and authentication flows with Playwright end-to-end tests
- [ ] Run security, accessibility, performance and database regression checks
- [ ] Prepare demo data, a public-facing demo where feasible and architecture documentation
- [ ] Document key engineering decisions and lessons learned for the portfolio

## 💡 Project goals

Bon Marché is a practical demonstration of full-stack engineering skills, built as an incremental migration rather than a rewrite:

- Design maintainable REST APIs and a relational data model with PostgreSQL.
- Apply TypeScript and runtime validation at application boundaries.
- Deliver a responsive, accessible user experience with reliable server-state management.
- Verify business rules with model validation, database constraints, transactions and automated tests.
- Integrate AI with grounded product retrieval, explicit security controls and observable behavior.
- Build repeatable development and deployment workflows with Docker and CI/CD.

The original MERN application remains available for maintenance and security refactoring; new shop features are developed in the PERN project. This README distinguishes verified development milestones from planned work and will be updated as features are actually implemented.

---

<div align="center">

### Built with React ⚛️ · Node.js 🟢 · Express ⚡ · PostgreSQL 🐘

**Modern full-stack commerce — relational by design, tested incrementally, AI-ready by roadmap.**

[⬆ Back to top](#top)

</div>
