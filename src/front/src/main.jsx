// Entrada do front: monta o React na div #root.
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { limparSessaoInvalida } from "./lib";

limparSessaoInvalida();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);