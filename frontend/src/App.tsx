import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import TeacherHome from "./pages/TeacherHome";
import StudentHome from "./pages/StudentHome";
import CoursesPage from "./pages/CoursesPage";
import ProfilePage from "./pages/ProfilePage";

// todo: giriş yapan kullanıcının rolü. login'i bağlayınca token'dan gelecek.
const role: string = "Student";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout role={role} />}>
        <Route path="/" element={role === "Teacher" ? <TeacherHome /> : <StudentHome />} />
        <Route path="/courses" element={role === "Student" ? <CoursesPage /> : <Navigate to="/" />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;