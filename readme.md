# 🛠️ Service Provider Platform (MERN Stack)

A full-stack commercial web application that connects **customers** with **service providers** such as electricians, plumbers, tutors, and cleaners. Built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**.

---

## 📌 Features

### 👤 Customer
- Browse and search services
- Filter services by category
- View service details
- Book services
- Track booking status

### 🧑‍🔧 Service Provider
- Register and manage profile
- Add and manage services
- Accept/reject service requests
- View earnings and bookings

### 🛡️ Admin
- Manage users (customers & providers)
- Approve/reject service listings
- Monitor platform activity
- Handle reports and issues

---

## 🏗️ Tech Stack

**Frontend:**
- React.js
- React-Router-DOM
- CSS 

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB (Mongoose)

**Authentication:**
- JWT (JSON Web Token)
- Role-based access control

---


---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/service-platform.git
cd service-platform

2️⃣ Setup Backend
cd backend
npm install

Create .env file:

PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret_key

Run backend:

npm run dev

3️⃣ Setup Frontend
cd fronted
npm install
npm start


🚀 Future Enhancements
Payment integration (Stripe/Razorpay)
Real-time chat system
Ratings & reviews
Mobile app version


