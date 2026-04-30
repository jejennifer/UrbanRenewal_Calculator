# App Requirements

This repository currently keeps the volume calculator in two forms:

1. `react_frontend`
   The main development target. Use this for daily UI and calculation work.
2. `volume_calc` + minimal Django project
   A backup / fallback version that can still serve the calculator through Django.

## 1. React Frontend

Main folder:

```text
react_frontend/
```

Required tools:

- Node.js 20+ recommended
- npm

Install:

```bash
cd react_frontend
npm install
```

Run development server:

```bash
npm run dev
```

Default URL:

```text
http://127.0.0.1:5173
```

React dependencies are managed in:

- [react_frontend/package.json](react_frontend/package.json)

Core frontend packages:

- `react`
- `react-dom`
- `vite`
- `typescript`
- `tailwindcss`
- `eslint`

## 2. Minimal Django Backup

Main folders/files:

```text
CoDevStudio/
volume_calc/
templates/
manage.py
requirements.txt
```

Required tools:

- Python 3.12+ recommended
- pip

Install:

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Run server:

```bash
python manage.py runserver 127.0.0.1:8000
```

Default URL:

```text
http://127.0.0.1:8000/volume-calc/
```

Minimal Python packages used by the current Django backup app:

- `Django~=5.2.0`
- `openpyxl==3.1.5`

Why only these two:

- `Django` is needed for `manage.py`, routing, templates, and the backup web app.
- `openpyxl` is used by `volume_calc/views.py` to read the Excel reference workbook.

## 3. Which one should you use?

Use React when:

- you are editing UI
- you are adjusting calculations in the new frontend
- you want the fastest local development workflow

Use Django only when:

- you need the backup web version
- you want to verify the old Django rendering path still works

## 4. Do you need a virtual environment?

Short answer:

- React frontend: no Python virtual environment needed
- Django backup app: yes, use `venv`

In practice:

- `react_frontend` uses `Node.js` and `npm`
- the Django backup app uses `Python`, `pip`, and `venv`

So if you are only working on the current React app, you usually do not need to activate `venv`.

## 5. Current Recommendation

For this project right now, the normal development path is:

```bash
cd react_frontend
npm run dev
```

The Django side is optional backup support, not the main workflow.
