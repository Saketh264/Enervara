import AuthPage from "./Signup";
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
// import './App.css'
import VerifyOtp from "./Verify-otp";
import { Routes, Route } from "react-router-dom";
import LoginPage from "./LoginPage";
function App() {

  return (

    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>

    
  )
}

export default App
