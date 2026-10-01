import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import TeacherHome from "./pages/TeacherHome";
import StudentHome from "./pages/StudentHome";
import CoursesPage from "./pages/CoursesPage";
import ProfilePage from "./pages/ProfilePage";
import { readUser } from "./auth";
import { getToken, setToken } from "./api";
import { useState } from "react";

function App() {
  // uygulama açıldığında tokendan okunur. token varsa tokendan kullanıcı okunur
  const token = getToken();
  const [user, setUser] = useState(() => readUser(token));
  
  function login(token: string){
    setToken(token);
    setUser(readUser(token));
  }

  function logout(){
    setToken(null);
    setUser(null);
  }

  //kullanıcı yoksa sadece login sayfası açılabilir
  if(!user){
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={login}/>} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout user={user!} onLogout={logout}/>}>
        <Route path="/" element={user!.role === "Teacher" ? <TeacherHome /> : <StudentHome />} />
        <Route path="/courses" element={user!.role === "Student" ? <CoursesPage /> : <Navigate to="/" />} />
        <Route path="/profile" element={<ProfilePage user={user!}/>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;