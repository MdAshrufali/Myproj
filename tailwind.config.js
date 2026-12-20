/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "var(--color-primary)",
          dark: "var(--color-primary-dark)",
          light: "var(--color-primary-light)",
          soft: "var(--color-primary-soft)",
        },
        navy: {
          DEFAULT: "var(--color-navy)",
          dark: "var(--color-navy-dark)",
        },
        app: "var(--color-app-bg)",
        surface: {
          DEFAULT: "var(--color-surface)",
          subtle: "var(--color-surface-subtle)",
        },
        line: "var(--color-border)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        success: {
          DEFAULT: "var(--color-success)",
          soft: "var(--color-success-soft)",
        },
        danger: {
          DEFAULT: "var(--color-danger)",
          dark: "var(--color-danger-dark)",
          light: "var(--color-danger-light)",
          soft: "var(--color-danger-soft)",
        },
        warning: {
          DEFAULT: "var(--color-warning)",
          soft: "var(--color-warning-soft)",
        },
        ladies: {
          DEFAULT: "var(--color-ladies-bg)",
          border: "var(--color-ladies-border)",
          text: "var(--color-ladies-text)",
        },
        booked: {
          DEFAULT: "var(--color-booked-bg)",
          text: "var(--color-booked-text)",
        },
        accent: {
          yellow: "var(--color-accent-yellow)",
        },
      },
      borderRadius: {
        card: "18px",
        "card-lg": "20px",
        btn: "15px",
        seat: "12px",
        sheet: "28px",
        pill: "20px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        seat: "var(--shadow-seat)",
        sheet: "var(--shadow-sheet)",
        phone: "0 28px 70px -18px rgba(11, 31, 77, 0.35), 0 0 0 1px rgba(21, 88, 232, 0.08)",
      },
      backgroundImage: {
        "header-blue": "linear-gradient(160deg, var(--color-primary-dark), var(--color-primary-light))",
        "header-navy": "linear-gradient(160deg, var(--color-navy-dark), var(--color-navy))",
        "header-danger": "linear-gradient(160deg, var(--color-danger-dark), var(--color-danger-light))",
      },
    },
  },
  plugins: [],
};
