import { Routes, Route } from "react-router-dom";
import Upload from "./pages/Upload";
import Agent from "./pages/Agent";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Upload />} />
      <Route path="/agent" element={<Agent />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}