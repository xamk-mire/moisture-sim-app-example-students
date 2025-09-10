import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PlantsPage from './pages/PlantsPage';
import PlantDetailPage from './pages/PlantDetailPage';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/plants" replace />} />
        <Route path="/plants" element={<PlantsPage />} />
        <Route path="/plants/:id" element={<PlantDetailPage />} />
        <Route
          path="*"
          element={
            <div className="container">
              <p>Not found</p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
