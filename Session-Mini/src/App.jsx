import { Route, Routes } from "react-router-dom";

import Home from "./components/Home";
import Ball_Game from "./components/Ball_Game";
import throwing_card from "./components/throwing_card";

// 여기에 경로 설정 
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/balling" element={<Ball_Game />} />
      <Route path="/throw" element={<throwing_card />} />
    </Routes>
  );
}

export default App;