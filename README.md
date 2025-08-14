# MediCluster AI 🏥✨

MediCluster AI is an intelligent, secure, and modern web platform for managing and clustering medical documents. Built with the latest Angular framework and powered by Firebase, it provides a robust role-based workflow for patients, staff, doctors, and administrators to handle sensitive medical records with efficiency and security.

The core mission of the platform is to leverage AI to automatically analyze, cluster, and summarize uploaded medical documents, transforming disorganized records into structured, actionable insights.

_(**Note:** Please replace the image URL above with a screenshot of your running application!)_

---

## 🚀 Key Features

- **Role-Based Access Control (RBAC):** Separate, tailored dashboards and permissions for four distinct user roles:
  - **👤 Patient:** Can upload their own medical documents and track their status.
  - **📄 Staff:** Can verify incoming documents from patients, ensuring quality and correctness before they are sent to a doctor.
  - **🩺 Doctor:** Can review verified documents, provide a final digital signature to validate them, and view patient cases.
  - **🛠️ Admin:** Has full oversight to manage all users, assign roles, and verify accounts.
- **Secure Document Workflow:** A multi-step verification and signing process ensures document integrity.
  - `Pending Verification` ➡️ `Pending Signature` ➡️ `Valid` / `Invalid`
- **Secure File Uploads:** Supports PDF, PNG, and JPG uploads, securely stored in Firebase Storage.
- **AI-Powered Document Intelligence (Core Goal):** The architecture is built to support:
  - **OCR (Optical Character Recognition):** To extract text from scanned documents and images.
  - **Smart Clustering:** To automatically group related documents (e.g., all radiology reports for a specific case).
  - **AI Summarization:** To generate concise summaries of complex medical reports.
- **Modern, Responsive UI:**
  - Built with **Tailwind CSS** for a utility-first, clean design.
  - **Angular Material** components for complex UI elements like side navigation.
  - **Dark & Light Mode** support, with user preferences saved to their profile.
- **Firebase Integration:**
  - **Firebase Authentication:** Secure email/password and Google social sign-in.
  - **Firestore Database:** A scalable NoSQL database for all application data.
  - **Firebase Storage:** For robust and secure file storage.

---

## 🛠️ Technology Stack

- **Frontend:** [Angular](https://angular.io/) v17+ (Standalone Components, Signals)
- **Backend & Services:** [Firebase](https://firebase.google.com/) (Authentication, Firestore, Storage)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) & [Angular Material](https://material.angular.io/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Asynchronous Handling:** [RxJS](https://rxjs.dev/)

---

## ⚙️ Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later is recommended)
- [Angular CLI](https://angular.io/cli) installed globally (`npm install -g @angular/cli`)
- A Google account to create a [Firebase](https://firebase.google.com/) project.

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/your-username/medicluster-ai.git
    cd medicluster-ai
    ```

2.  **Install NPM packages:**

    ```bash
    npm install
    ```

3.  **Set up your Firebase Project:**

    - Go to the [Firebase Console](https://console.firebase.google.com/).
    - Click **"Add project"** and create a new Firebase project.
    - In your new project dashboard, go to **Authentication** (in the Build section). Click "Get started" and enable the **Email/Password** and **Google** sign-in providers.
    - Go to **Firestore Database** (in the Build section). Click "Create database" and start in **Test mode** for easy development access.
    - Go to **Storage** (in the Build section). Click "Get started" and set up a storage bucket, accepting the default security rules for now.
    - Navigate back to your Project Settings by clicking the **⚙️ icon** next to "Project Overview".
    - Under the "General" tab, scroll down to "Your apps". Click the **Web icon (`</>`)** to create a new web app.
    - Register the app. When Firebase shows you the `firebaseConfig` object, copy it.

4.  **Configure Environment Variables:**

    - Open the file `src/environments/environment.ts`.
    - Replace the entire `firebaseConfig` object with the one you just copied from your own Firebase project.

5.  **Run the Development Server:**
    ```bash
    ng serve
    ```
    Navigate to `http://localhost:4200/`. The application will launch, and it will automatically reload if you change any of the source files.

---

## 📁 Project Structure

The project uses a feature-based structure to keep the code organized and scalable.

```
src/app/
├── components/         # Global, reusable UI components (e.g., dialogs)
├── externalpages/      # Standalone pages outside the main app flow (e.g., buffer screen)
├── interfaces/         # TypeScript interfaces for data models (AppUser, Document, etc.)
├── pages/              # Main feature modules and smart components, organized by route
│   ├── dashboard/
│   │   └── components/ # Dashboards for each user role
│   ├── login/
│   ├── register/
│   └── ...
├── services/           # Global, singleton services (Auth, UserProfile, Dialogs, etc.)
└── ...
```

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

Please feel free to fork the repo and create a pull request. You can also open an issue with the tag "enhancement" to suggest new features.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE.txt` for more information.
