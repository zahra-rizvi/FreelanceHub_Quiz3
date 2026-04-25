# FreelanceHub — Full-Stack Web Application

A full-stack freelance services marketplace inspired by platforms like Fiverr and Upwork. Built with **HTML/CSS/JavaScript** on the frontend and **Node.js + Express.js** on the backend.

---

## 🚀 Features

### Frontend
- **Home Page** with hero, featured services, and drag-and-drop zones
- **Services Listing** page with full grid of all services
- **User Dashboard** showing saved & hired services with spending summary
- **Add Service** form (bonus endpoint integration)
- 🔍 **Search** services by title, category, and tags
- 🏷️ **Filter** by category pills and price range
- 📊 **Sort** by price (asc/desc), rating, or review count
- 🖱️ **Drag & Drop** cards into Save or Hire drop zones
- 💬 **Modal system** — detail view modal + hire confirmation modal
- 🔔 **Toast notifications** for all API actions
- 📱 **Responsive** design (mobile-first, CSS Grid + Flexbox)

### Backend (Express.js)
- RESTful API with full CRUD for services
- Request validation and proper HTTP status codes (200, 201, 400, 404, 409, 500)
- Error handling middleware
- CORS enabled for frontend integration
- JSON file-based data persistence

---

## 📡 API Endpoints

| Method | Endpoint           | Description                  |
|--------|--------------------|------------------------------|
| GET    | `/api/services`    | Get all services             |
| GET    | `/api/services/:id`| Get single service by ID     |
| POST   | `/api/services`    | Add new service *(Bonus)*    |
| POST   | `/api/save`        | Save a service               |
| POST   | `/api/hire`        | Hire a service               |
| GET    | `/api/saved`       | Get all saved services       |
| GET    | `/api/hired`       | Get all hired services       |
| GET    | `/api/health`      | API health check             |

---

## 🗂️ Project Structure

```
FreelanceHub/
├── client/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── server/
│   ├── server.js
│   ├── routes/
│   │   └── services.js
│   ├── controllers/
│   │   └── servicesController.js
│   └── data/
│       └── services.json
├── package.json
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18 or higher
- npm

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/FreelanceHub-FullStack.git
cd FreelanceHub-FullStack

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

Open your browser at: **http://localhost:3000**

For development with auto-reload:
```bash
npm run dev
```

---

## 🧪 Testing the API

```bash
# Get all services
curl http://localhost:3000/api/services

# Get single service
curl http://localhost:3000/api/services/1

# Save a service
curl -X POST http://localhost:3000/api/save \
  -H "Content-Type: application/json" \
  -d '{"serviceId": 1}'

# Hire a service
curl -X POST http://localhost:3000/api/hire \
  -H "Content-Type: application/json" \
  -d '{"serviceId": 2}'

# Add new service (Bonus)
curl -X POST http://localhost:3000/api/services \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","category":"Design","description":"Test desc","price":99,"deliveryDays":3,"seller":"TestUser"}'
```

---

## 🎨 Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript   |
| Backend  | Node.js, Express.js               |
| Data     | JSON file + in-memory arrays      |
| Fonts    | Google Fonts (Syne + DM Sans)     |

---

## 📋 Evaluation Criteria Addressed

| Criteria              | Implementation                                     |
|-----------------------|----------------------------------------------------|
| Backend (Express APIs)| Full REST API, 7 endpoints, validation, error middleware |
| Frontend Functionality| Search, filter, sort, drag-drop, modals, dashboard |
| API Integration       | fetch() throughout, all UI state driven by API     |
| UI/UX & Responsiveness| Mobile-first CSS Grid/Flexbox, animations, toasts  |
| Code Structure        | MVC pattern: routes → controllers → data           |
| GitHub Usage          | Regular commits following feature milestones       |

---

*Developed as Quiz 3 / Lab 10 submission.*
