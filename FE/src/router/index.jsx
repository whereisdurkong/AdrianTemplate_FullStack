import { createBrowserRouter } from "react-router-dom";

import authRouter from "./authRouter";
import mainRouter from "./mainRouter";

const router = createBrowserRouter([authRouter, mainRouter], {
  basename: import.meta.env.VITE_APP_BASE_NAME,
});

export default router;
