import "./app/AppBootstrap";
import "damap/damap.css";

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Fail clearly if the application mount point is missing.
const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error('Missing application mount element: #root');
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
