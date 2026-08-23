import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Workspace } from './components/Workspace';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Workspace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
