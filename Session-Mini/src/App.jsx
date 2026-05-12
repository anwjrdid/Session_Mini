import { Route, Routes } from "react-router-dom";

import Home from "./components/Home";
import Ball_Game from "./components/Ball_Game";

// 여기에 경로 설정 
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/balling" element={<Ball_Game />} />
    </Routes>
  );
}

export default App;