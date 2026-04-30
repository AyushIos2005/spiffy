# 🎵 SpiffyVGI – Cloud Music Playlist App

SpiffyVGI is a modern cloud-based music playlist application that allows users to upload, manage, and stream music from anywhere. Built with a scalable architecture, it enables seamless access across multiple devices.

---

## 🚀 Features

* 🔐 User Authentication (Signup/Login)
* 🎶 Upload and manage songs
* 📂 Create and manage playlists
* ☁️ Cloud-based storage (no local dependency)
* 🎧 Music streaming support
* 📱 Responsive modern UI
* ⚡ Fast performance with optimized data fetching

---

## 🏗️ Tech Stack

### Frontend

* React (Vite)
* TypeScript
* Tailwind CSS
* Radix UI Components

### Backend / Services

* Supabase (Authentication + Database + Storage)

### State Management & Validation

* TanStack React Query
* React Hook Form
* Zod

---

## 📂 Project Structure

```
SpiffyVGI/
│── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── lib/
│   └── styles/
│
│── public/
│── package.json
│── vite.config.ts
│── tsconfig.json
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/AyushIos2005/SpiffyVGI.git
cd SpiffyVGI
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Setup Environment Variables

Create a `.env` file in root:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
```

---

### 4️⃣ Run Development Server

```bash
npm run dev
```

---

### 5️⃣ Build for Production

```bash
npm run build
```

---

## 🔄 Application Flow

1. User signs up / logs in
2. Uploads music to cloud storage
3. Songs are stored with metadata in database
4. User creates playlists
5. Music is streamed directly from cloud

---

## 🔐 Security Notes

* Environment variables are not exposed
* Authentication handled via Supabase
* Secure file upload recommended (validation required)

---

## 🌍 Future Improvements

* 🔍 Search & filter songs
* ❤️ Like / favorite system
* 📥 Offline mode (PWA)
* 🤖 AI-based recommendations
* 🔗 Shareable playlists

---

## 🤝 Contributing

Contributions are welcome!
Feel free to fork the repo and submit a pull request.

---

## 📜 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Ayush Verma**

* GitHub: https://github.com/AyushIos2005

---

## ⭐ Support

If you like this project, give it a star ⭐ on GitHub!
