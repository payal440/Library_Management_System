import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignUp from './pages/SignUp'
import BookList from './pages/BookList'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUp />} />
      <Route
        path="/books"
        element={
          <>
            <Navbar />
            <BookList />
          </>
        }
      />
      <Route
        path="/admin"
        element={
          <>
            <Navbar />
            <BookList />
          </>
        }
      />
      <Route
        path="/profile"
        element={
          <>
            <Navbar />
            <Profile />
          </>
        }
      />
      <Route path="*" element={<Navigate to="/signup" replace />} />
    </Routes>
  )
}

export default App
