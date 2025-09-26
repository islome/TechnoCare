// AuthThemeChanger.jsx
import React, { useState, useEffect } from "react";

const AuthThemeChanger = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    if (isAnimating) return;

    setIsAnimating(true);
    const newTheme = theme === "light" ? "dark" : "light";

    // Add transition class to body
    document.body.classList.add("theme-transitioning");

    setTimeout(() => {
      setTheme(newTheme);
    }, 150);

    setTimeout(() => {
      document.body.classList.remove("theme-transitioning");
      setIsAnimating(false);
    }, 300);
  };

  return (
    <div className="auth-theme-changer">
      <button
        onClick={toggleTheme}
        className={`theme-toggle-btn ${theme} ${
          isAnimating ? "animating" : ""
        }`}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        disabled={isAnimating}
      >
        <div className="toggle-track">
          <div className="toggle-thumb">
            <div className="theme-icon sun-icon">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <path
                  d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="theme-icon moon-icon">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>
        </div>
        <span className="theme-label">
          {theme === "light" ? "Dark" : "Light"} Mode
        </span>
      </button>
    </div>
  );
};

export default AuthThemeChanger;
