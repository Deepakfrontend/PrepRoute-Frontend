import { Routes, Route } from "react-router-dom";

import Login from "../pages/login/login";
import Dashboard from "../pages/Dashboard/Dashboard";
import CreateTest from "../pages/CreateTest/CreateTest";
import QuestionCreation from "../pages/QuestionCreation/QuestionCreation";
import PublishTest from "../pages/PublishTest/PunlishTest";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import EditTest from "../pages/EditTest/EditTest";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tests/create"
        element={
          <ProtectedRoute>
            <CreateTest />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tests/:id/questions"
        element={
          <ProtectedRoute>
            <QuestionCreation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tests/:id/publish"
        element={
          <ProtectedRoute>
            <PublishTest />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tests/:id/edit"
        element={
          <ProtectedRoute>
            <EditTest />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
