// src/pages/TeachersLogin.jsx
// Route "/teacher" renders the teacher panel when authenticated; otherwise redirects to "/".
import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import TeacherPanel from "../teacher/TeacherPanel";
import PasswordResetModal from "../teacher/PasswordResetModal";
import { teacherAuth } from "../teacher/lib/supabase";

const TeachersLogin = () => {
  const navigate = useNavigate();
  const [teacherId, setTeacherId] = useState(() =>
    teacherAuth.isLoggedIn() ? teacherAuth.getCurrentTeacher()?.teacher?.teacher_id ?? null : null
  );
  const [mustReset, setMustReset] = useState(() =>
    teacherAuth.isLoggedIn() ? Boolean(teacherAuth.getCurrentTeacher()?.must_reset) : false
  );

  const handleLogout = () => {
    teacherAuth.logout();
    setTeacherId(null);
    setMustReset(false);
    navigate("/", { replace: true });
  };

  if (!teacherId) return <Navigate to="/" replace />;

  return (
    <>
      <TeacherPanel teacherId={teacherId} onLogout={handleLogout} />
      {mustReset && (
        <PasswordResetModal
          teacherId={teacherId}
          onClose={handleLogout}
          onSuccess={() => setMustReset(false)}
        />
      )}
    </>
  );
};

export default TeachersLogin;
