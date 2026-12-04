import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";

import App from "../App";

const Home = lazy(() => import("../pages/Home"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const About = lazy(() => import("../pages/About"));
const Register = lazy(() => import("../pages/auth/Register"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Palette = lazy(() => import("../pages/Palette"));
const Components = lazy(() => import("../pages/Components"));
const Logout = lazy(() => import("../pages/auth/Logout"));
const AllUsers = lazy(() => import("../pages/users/allusers"));

const Access = () => {
  const user = localStorage.getItem("user");

  if (user === null || user === "") {
    return <Navigate to="/" replace />;
  }

  return <App />;
};

const mainRouter = {
  path: "/",
  element: <Access />,
  children: [
    { path: "/dashboard", element: <Dashboard /> },
    { path: "/home", element: <Home /> },
    { path: "/register", element: <Register /> },
    { path: "/palette", element: <Palette /> },
    { path: "/components", element: <Components /> },
    { path: "/about", element: <About /> },
    { path: "/logout", element: <Logout /> },
    { path: "*", element: <NotFound /> },
    { path: "/all-users", element: <AllUsers /> },
  ],
};

export default mainRouter;
