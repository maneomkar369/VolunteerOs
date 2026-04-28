/**
 * Login Page - Premium SaaS Style
 */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '../components';
import { COLORS } from '../utils/constants';
import { FaEnvelope, FaLock, FaArrowRight } from 'react-icons/fa';
import { signIn, logLoginHistory } from '../services/authService';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const { user, userData } = await signIn(email, password);
      
      if (user) {
        await logLoginHistory(user.uid);
      }

      if (userData && userData.role === 'ngo') {
        navigate('/ngo/dashboard');
      } else if (userData && userData.role === 'volunteer') {
        navigate('/volunteer/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-12 relative overflow-hidden">
        {/* Decorative Blur */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="max-w-md w-full mx-auto relative z-10">
          <Link to="/" className="flex items-center space-x-2 mb-12 group">
            <img src="/logo.png" alt="VolunteerOS Logo" className="w-10 h-10 rounded-xl shadow-soft group-hover:shadow-premium transition-all duration-300" />
            <span className="text-2xl font-bold text-text-dark tracking-tight">Volunteer<span className="text-primary">OS</span></span>
          </Link>

          <div className="mb-10">
            <h1 className="text-4xl font-bold text-text-dark mb-3 tracking-tight">Welcome back</h1>
            <p className="text-text-light text-lg font-medium">Log in to manage your impact.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm font-bold animate-in fade-in duration-300">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <Input
                label="Work Email"
                type="email"
                placeholder="name@organization.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                Icon={FaEnvelope}
              />
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <label className="text-sm font-bold text-text-dark">Password</label>
                  <Link 
                    to="/forgot-password" 
                    className="text-xs font-bold text-primary hover:text-primary-dark transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  Icon={FaLock}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-4 text-lg font-bold rounded-xl"
              isLoading={isLoading}
              icon={FaArrowRight}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-text-light font-medium">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary font-bold hover:underline">
                Start for free
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Visual/Marketing */}
      <div className="hidden lg:flex lg:w-1/2 bg-surface relative overflow-hidden items-center justify-center p-12">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-primary/[0.02]"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] -translate-x-1/4 translate-y-1/4"></div>

        <div className="relative z-10 max-w-lg">
          <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] shadow-premium border border-white/50">
            <div className="flex items-center space-x-4 mb-8">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <img 
                    key={i}
                    src={`https://i.pravatar.cc/150?u=${i + 10}`} 
                    className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                    alt="User"
                  />
                ))}
              </div>
              <p className="text-sm font-bold text-text-dark">Joined by 10,000+ volunteers</p>
            </div>
            
            <h3 className="text-3xl font-bold text-text-dark mb-4 leading-tight">
              "The most intuitive way to manage our global volunteer network."
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-text-dark">Sarah Jenkins</p>
                <p className="text-sm text-text-light font-medium">Director, Global Relief</p>
              </div>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-12 grid grid-cols-2 gap-6">
            <div className="bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/20">
              <p className="text-3xl font-bold text-primary mb-1">98%</p>
              <p className="text-sm font-bold text-text-dark">Retention Rate</p>
            </div>
            <div className="bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/20">
              <p className="text-3xl font-bold text-accent mb-1">2.4M</p>
              <p className="text-sm font-bold text-text-dark">Hours Tracked</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
