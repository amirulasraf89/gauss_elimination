<div align="center">

# 📐 Gauss Elimination

**An interactive web app to solve 3×3 systems of linear equations with full step-by-step working.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## ✨ About

**Gauss Elimination** is a React web app that solves a 3×3 system of linear equations using two classic numerical methods — side by side. Every elimination step, row swap, and back-substitution is shown in a collapsible step-by-step log with the full augmented matrix after each operation.

---

## ⚙️ Methods

| Method | Description |
|--------|-------------|
| **Auto-Swap** | Swaps rows only when the current pivot is exactly zero |
| **Partial Pivoting** | Always selects the row with the largest absolute pivot value for numerical stability |

Both methods use **strict half-up rounding to 4 decimal places** at every intermediate step, matching manual exam-style calculations.

---

## 🧮 Formula

Given the system:

```
a₁₁x₁ + a₁₂x₂ + a₁₃x₃ = b₁
a₂₁x₁ + a₂₂x₂ + a₂₃x₃ = b₂
a₃₁x₁ + a₃₂x₂ + a₃₃x₃ = b₃
```

The app builds the augmented matrix `[A|b]`, applies forward elimination to produce an upper-triangular matrix, then solves via back-substitution.

**Default example:**

```
 x₁ − x₂ + x₃ = 3
2x₁ + x₂ − x₃ = 0
3x₁ + 2x₂ + 2x₃ = 15
```

Solution: `x₁ = 3, x₂ = 1, x₃ = 1`

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/amirulasraf89/gauss_elimination.git
cd gauss_elimination

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🗂️ Project Structure

```
gauss_elimination/
├── src/
│   ├── App.tsx       # All logic and UI — matrix input, elimination algorithms, step display
│   ├── main.tsx      # Entry point
│   └── index.css     # Tailwind base styles
├── index.html
├── vite.config.ts
└── tsconfig.json
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI framework |
| **TypeScript** | Static typing |
| **Vite** | Build tool |
| **Tailwind CSS v4** | Styling |
| **Lucide React** | Icons |

---

## 🔢 Rounding Behaviour

All intermediate values are rounded to **4 decimal places** using half-up rounding after every:
- Multiplier calculation: `f = round4(A[k][i] / A[i][i])`
- Product: `round4(f × A[i][j])`
- Row update: `round4(A[k][j] − product)`
- Back-substitution sum and division

This mirrors the manual calculation style used in numerical methods courses.

---

## 📄 License

This project is built for educational use in numerical methods.

---

<div align="center">

Made with ❤️ by **[amirulasraf89](https://github.com/amirulasraf89)**

</div>
