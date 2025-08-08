import { useState } from 'react'
import { Routes, Route } from 'react-router'
import Login from './components/Login'
import Game from './components/Game'
import Dashboard from './components/Dashboard'
import { UserProvider } from './context/UserContext'

import 'bootstrap/dist/css/bootstrap.min.css';
import Signup from './components/Signup'
import GameInstructions from './components/GameInstructions'
import Summary from './components/Summary'
import Start from './components/Start'
import Demo from './components/Demo'
import Header from './components/Header'

function App() {


  const [isStart, setIsStart] = useState(false);
  const [loginOrDemo, setLoginOrDemo] = useState(false); // by default, it is false (demo)


  return (
    <UserProvider>
      <div className="container mt-5">
        <Header isStart={isStart} setIsStart={setIsStart} />

        <Routes>
          <Route path="/" element={<Start setIsStart={setIsStart} />} />
          <Route path="/login" element={<Login setLoginOrDemo={setLoginOrDemo} />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/gameInstructions" element={<GameInstructions loginOrDemo={loginOrDemo} />} />
          <Route path="/demo/:gameId" element={<Demo setIsStart={setIsStart} />} />
          <Route path="/demo/:gameId/summary" element={<Summary setIsStart={setIsStart} />} />

          <Route path="/game/:gameId" element={<Game />} />
          <Route path="/game/:gameId/summary" element={<Summary />} />

        </Routes>
      </div>
    </UserProvider>
  )
}

export default App
