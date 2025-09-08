# School Management App

A web application to manage school data with **CRUD functionality**, **AI-powered auto-generated descriptions**, and **image uploads using Cloudinary**. Built using **Next.js**, **MySQL**, and **Groq API**.

---

## Features

- **CRUD Workflow**:
  - Add, edit, view, and delete schools.
- **AI-Powered Feature**:
  - Auto-generate school descriptions using **Groq API**.
- **Image Uploads**:
  - Store school images using **Cloudinary**.
- Simple and interactive web interface with **Next.js**.

---

## Tech Stack

- **Frontend & Backend:** Next.js (React + Node.js)  
- **Database:** MySQL  
- **AI Integration:** Groq API  
- **Image Storage:** Cloudinary  

---

## Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/School-Management-App.git
cd School-Management-App
```

## Install dependencies
```
npm install

```
## Setup environment variables
```
Copy .env.example to .env:

copy .env.example .env   # Windows
cp .env.example .env     # Linux / Mac
```

Open .env and configure your credentials:
```
# Database Configuration
DB_HOST=your_db_host
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_PORT=your_db_port

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Groq API Key

GROQ_API_KEY=your_groq_api_key_here
```

Important: Do not commit your .env file to GitHub. Keep .env.example for reference.

## Run the development server
```
npm run dev

```

## Open in browser

Go to http://localhost:3000
 to use the School Management App.

## Usage

Add School: Fill the form, upload an image, and optionally auto-generate the description.

Edit School: Update school information or replace the image.

Delete School: Remove schools easily.

View Schools: Browse all schools with images and details.
