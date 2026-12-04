import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";

const AuthPage = lazy(() => import("../pages/auth/Login"));

const AuthGuard = () => {
  const user = localStorage.getItem("user");

  if (user !== null && user !== "") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthPage />
    </Suspense>
  );
};

const authRouter = {
  path: "/",
  children: [{ path: "/", element: <AuthGuard /> }],
};

export default authRouter;
