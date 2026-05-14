import { Route, Routes } from "react-router-dom";

import Home from "./components/Home";
import Ball_Game from "./components/Ball_Game";
import SoundBtn from "./components/SoundBtn";
import Pocket from "./components/Pocket";
import Compatibility from "./components/Compatibility";

// 여기에 경로 설정 
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/balling" element={<Ball_Game />} />
      <Route path="/SoundBtn" element={<SoundBtn />} />
      <Route path="/Pocket" element={<Pocket />} />
      <Route path="/Compatibility" element={<Compatibility />} />
    </Routes>
  );
}

export default App;