import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./router";
import { useTheme } from "@/hooks/useTheme";
import ErrorBoundary from "@/components/base/ErrorBoundary";

function App() {
  useTheme();

  return (
    <ErrorBoundary>
      <BrowserRouter basename={__BASE_PATH__}>
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;