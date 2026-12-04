import { Navigate } from "react-router-dom";

const Logout = () => {
  localStorage.removeItem("user");
  return <Navigate to="/" replace />;
};

export default Logout;
