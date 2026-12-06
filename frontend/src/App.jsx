import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Developers from "./pages/Developers";
import DeveloperProfile from "./pages/DeveloperProfile";
import Projects from "./pages/Projects";
import CreateProject from "./pages/CreateProject";
import ProjectDetails from "./pages/ProjectDetails";
import Profile from "./pages/Profile";
import MyApplications from "./pages/MyApplications";
import NotFound from "./pages/NotFound";
import PublicLayout from "./components/public/PublicLayout";
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Overview from "./pages/public/Overview";
import PublicDevelopers from "./pages/public/PublicDevelopers";
import Membership from "./pages/public/Membership";
import Contact from "./pages/public/Contact";
import FAQ from "./pages/public/FAQ";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:projectId" element={<ProjectDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/developers" element={<PublicDevelopers />} />
            <Route path="/developers/:id" element={<DeveloperProfile />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
          </Route>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/app/developers" element={<Developers />} />
              <Route path="/app/developers/:id" element={<DeveloperProfile />} />
              <Route path="/app/projects" element={<Projects />} />
              <Route path="/app/projects/create" element={<CreateProject />} />
              <Route path="/app/projects/:projectId" element={<ProjectDetails />} />
              <Route path="/app/applications" element={<MyApplications />} />
              <Route path="/app/profile" element={<Profile />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
