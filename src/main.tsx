import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.scss";
import { Toaster } from "react-hot-toast";
import App from "./App";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1a1d27",
            color: "#e1e2e8",
            border: "1px solid #2e3140",
            borderRadius: "10px",
            fontSize: "14px",
          },
          success: {
            iconTheme: { primary: "#22c55e", secondary: "#1a1d27" },
          },
          error: {
            iconTheme: { primary: "#ef4444", secondary: "#1a1d27" },
          },
        }}
      />
    </QueryClientProvider>
  </StrictMode>
);
