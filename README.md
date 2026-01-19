# Mobile Bank UI Fullstack Project

A fullstack mobile banking application built with React and Django, based on the provided design reference.

## Features
- 6 Mobile Screens: Login, Cards, Account, Transfer, Success, History.
- Mobile-only design (max-width 420px) with desktop overlay.
- JWT Authentication.
- Dynamic UI with real-time data from Django REST API.
- Atomic transfer logic.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, React Router, Axios, Recharts, Lucide React.
- **Backend**: Django, Django REST Framework, SimpleJWT, CORS Headers.

---

## Setup Instructions

### Backend (Django)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   - **Windows**:
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```
   - **Mac/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run migrations:
   ```bash
   python manage.py migrate
   ```
5. Seed initial data (test user and transactions):
   ```bash
   python seed_data.py
   ```
6. Start the server:
   ```bash
   python manage.py runserver
   ```
   *The API will be available at http://localhost:8000/api/*

**Test Credentials:**
- Username: `testuser`
- Password: `password123`
- PIN: `0000` (для существующего тестового пользователя)

---

### Frontend (React)
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The app will be available at http://localhost:5173/*

---

## Project Structure
- `/backend`: Django project with `api` app.
- `/frontend`: React project with `src/pages`, `src/components`, `src/context`, and `src/api`.

---

## Запуск одной командой
После первичной настройки зависимостей можно стартовать backend и frontend одной командой из корня репозитория (в том же терминале, где активирован Python venv):

1. Установите зависимости для корневого npm-скрипта и фронтенда (один раз):
   ```bash
   npm install
   npm run frontend:install
   ```
2. Запустите оба сервера параллельно:
   ```bash
   npm run dev
   ```
   - Django API поднимется на http://localhost:8000/api/
   - Vite фронтенд на http://localhost:5173/

> Примечание: перед `npm run dev` убедитесь, что активирован виртуальное окружение Python (`venv\Scripts\activate` на Windows) и установлены зависимости `pip install -r backend/requirements.txt`.

---

## Новая авторизация и UI
- Регистрация принимает пароль, email, отображаемое имя и 4-значный PIN. PIN нужен при каждом возврате в приложение.
- Авторизация в два шага: вход по паролю → подтверждение PIN → сохраняется флаг `pin_verified`, при обновлении страницы PIN не спрашивается пока активна сессия.
- Настройки позволяют менять имя, PIN и пароль.

### Обновление после pull
1. Активируйте venv и обновите зависимости, если требуется.
2. Примените миграции (новая таблица профиля):
   ```bash
   cd backend
   python manage.py migrate
   ```
3. Запустите как обычно: `npm run dev` из корня.
