// src/pages/StudentsLogin.jsx
// Route "/student" redirects authenticated students to their panel, otherwise sends them to "/" with the Student sign-in drawer.
import React from "react";
import { Navigate } from "react-router-dom";

const StudentsLogin = () => {
  try {
    const raw = sessionStorage.getItem("student");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.enrollment_number && !parsed.must_reset) {
        return <Navigate to={`/student/panel/${parsed.enrollment_number}`} replace />;
      }
    }
  } catch {
    /* ignore invalid sessionStorage */
  }

  return <Navigate to="/" state={{ openRole: "student" }} replace />;
};

export default StudentsLogin;
