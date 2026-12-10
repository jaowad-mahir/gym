import React from "react";
import ReactDOM from "react-dom/client";
import './index.css'
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Root from "./Components/Root";
import Home from "./Components/Home";
import NotFound from "./Components/NotFound";
import AuthForm from "./Components/AuthForm";
import Dashboard from "./Components/Dashboard";
import ProtectedRoute from "./Components/ProtectedRoute";
import AdminLayout from "./Components/admin/AdminLayout";
import AdminDashboard from "./Components/admin/AdminDashboard";
import { UsersPage, PlansPage, TrainersPage, MembershipsPage, PaymentsPage, MessagesPage } from "./Components/admin/pages";
import { AuthProvider } from "./context/AuthContext";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "login", element: <AuthForm mode="login" /> },
      { path: "register", element: <AuthForm mode="register" /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "dashboard", Component: Dashboard }],
      },
      {
        element: <ProtectedRoute role="admin" />,
        children: [
          {
            path: "admin",
            Component: AdminLayout,
            children: [
              { index: true, Component: AdminDashboard },
              { path: "users", Component: UsersPage },
              { path: "plans", Component: PlansPage },
              { path: "trainers", Component: TrainersPage },
              { path: "memberships", Component: MembershipsPage },
              { path: "payments", Component: PaymentsPage },
              { path: "messages", Component: MessagesPage },
            ],
          },
        ],
      },
      { path: "*", Component: NotFound },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>,
);
