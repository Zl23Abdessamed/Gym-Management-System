import { useLocation, Outlet } from "@tanstack/react-router"
import { FaCheckCircle, FaShieldAlt, FaClock } from "react-icons/fa"
import AuthWrapper from "./AuthWrapper"

const AuthLayout = () => {
  const { pathname } = useLocation()
  const isSignup = pathname.includes('register')
  
  return (
    <AuthWrapper
      title={isSignup ? 'Start Your Journey' : 'WELCOME'}
      subtitle={isSignup 
        ? "Join thousands of gym owners, coaches, and members who've already made the switch."
        : "Sign in to continue your fitness journey and achieve your goals."
      }
      highlights={isSignup ? [
        { icon: <FaCheckCircle />, text: "No credit card required" },
        { icon: <FaCheckCircle />, text: "Free 30-day trial" },
        { icon: <FaCheckCircle />, text: "Cancel anytime" }
      ] : [
        { icon: <FaShieldAlt />, text: "Secure authentication" },
        { icon: <FaClock />, text: "24/7 access to your account" },
        { icon: <FaCheckCircle />, text: "Pick up where you left off" }
      ]}
    >
      <Outlet />
    </AuthWrapper>
  )
}

export default AuthLayout