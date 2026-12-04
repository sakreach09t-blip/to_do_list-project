# 📝 To-Do List Application

A full-stack To-Do List application built with **Node.js, Express.js, MongoDB, HTML, CSS, and JavaScript**. This project allows users to create, view, update, delete, and manage their daily tasks.

The application demonstrates RESTful API development, database integration, frontend API communication, and cloud deployment using AWS.

## 🚀 Features

- **Create Tasks:** Add new tasks with a title and description.
- **View Tasks:** Display all tasks from MongoDB.
- **Update Tasks:** Edit existing task information.
- **Delete Tasks:** Remove tasks from the database.
- **Complete Tasks:** Mark tasks as completed or pending.
- **RESTful API:** Communicate between frontend and backend using HTTP requests.
- **Planned Cloud Deployment:** Deploy the frontend and backend on AWS.

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Fetch API

### Backend
- Node.js
- Express.js
- Mongoose
- REST API

### Database
- MongoDB Atlas

### Deployment
- AWS EC2 – Backend API
- AWS S3 – Frontend hosting
- AWS CloudFront – Content delivery

## 📁 Project Structure

```text
todo-list-app/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── assets/
│   │   └── images/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── tasks.js
│   │   └── main.js
│   ├── index.html
│   └── snowflake.js
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sakreach09t-blip/to_do_list-project.git
cd to_do_list-project
```

### 2. Navigate to the Backend

```bash
cd backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` inside the backend folder. PowerShell:

```powershell
Copy-Item .env.example .env
```

The example uses a local MongoDB server. Start MongoDB locally, or replace `MONGODB_URI` with your MongoDB Atlas connection string.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/todo_list
```

Do not commit `.env`; it contains environment-specific configuration.

### 5. Start the Backend Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The backend API should now run at:

```text
http://localhost:5000
```

The API health endpoint is `http://localhost:5000/`.

### 6. Run the Frontend

From the project root, serve the `frontend` folder using VS Code Live Server or another local static web server. For example, with Python installed:

```bash
python -m http.server 5500 --directory frontend
```

Then open `http://localhost:5500`.

The frontend defaults to the local backend URL:

```javascript
http://localhost:5000/api/tasks
```

To use another API host, set `window.TODO_API_URL` before loading `frontend/js/main.js`.

## 🔗 API Endpoints

The backend provides the following RESTful API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve all tasks |
| GET | `/api/tasks/:id` | Retrieve one task |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task's title, description, or completion state |
| DELETE | `/api/tasks/:id` | Delete a task |

## 🗄️ Task Data Structure

Example task document stored in MongoDB:

```json
{
  "_id": "task_id",
  "title": "Learn Node.js",
  "description": "Practice building REST APIs",
  "completed": false,
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

## ☁️ AWS Deployment

The application will be deployed using AWS services.

| Component | AWS Service |
|---|---|
| Backend API | Amazon EC2 |
| Frontend | Amazon S3 |
| Content Delivery | Amazon CloudFront |

MongoDB Atlas will be used as the cloud database.

### Deployment Links

- **Frontend:** To be added
- **Backend API:** To be added
- **GitHub Repository:** To be added

## 📊 Requirement Status

| Requirement | Status |
|---|---|
| Full-stack Node.js, Express, MongoDB, and JavaScript application | Implemented |
| Create, view, update, delete, and complete tasks | Implemented |
| Local development setup and environment example | Documented |
| AWS deployment with EC2, S3, and CloudFront | Pending; deployment configuration and live links are not available yet |
| Automated test suite | Not configured; manual API testing steps are listed below |

## 🧪 API Testing

The backend API can be tested using Postman.

Test the following operations:

- Create a task using POST.
- Retrieve tasks using GET.
- Update a task using PUT.
- Delete a task using DELETE.

## 🎯 Project Objectives

This project is developed for educational purposes to practice:

1. Building RESTful APIs using Node.js and Express.js.
2. Connecting a backend application to MongoDB.
3. Performing CRUD operations.
4. Integrating frontend and backend using JavaScript Fetch API.
5. Deploying full-stack applications using AWS.
6. Managing source code using Git and GitHub.

## 👨‍💻 Author

**Sakreach**

Full-Stack Development Student

---

⭐ If you find this project useful, feel free to star the repository!