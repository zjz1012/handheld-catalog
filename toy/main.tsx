import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ToyApp } from "./app";
import "@/app/globals.css";
import "./toy.css";

const root = document.getElementById("root");
if (!root) throw new Error("missing root");

createRoot(root).render(
  <StrictMode>
    <ToyApp />
  </StrictMode>,
);
