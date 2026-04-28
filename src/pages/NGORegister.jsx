/**
 * NGO Registration Page - Premium SaaS Style
 */
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  sendOTPVerification,
  verifyOTP,
  signUp
} from '../services/authService';
import { validateNGOData } from '../utils/validators';
import { Button, Input } from '../components';
import { COLORS, FOCUS_AREAS, RATE_LIMITS } from '../utils/constants';
import { toast } from 'react-toastify';
import { 
  FaBuilding, 
  FaEnvelope, 
  FaLock, 
  FaPhone, 
  FaGlobe, 
  FaMapMarkerAlt, 
  FaCheckCircle,
  FaArrowRight,
  FaArrowLeft,
  FaKey
} from 'react-icons/fa';

const NGORegister = () => {
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1); // 1: Account, 2: Details, 3: Verification
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    focusAreas: [],
    description: '',
    website: ''
  });

  const [errors, setErrors] = useState({});
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFocusAreaChange = (area) => {
    setFormData((prev) => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter((a) => a !== area)
        : [...prev.focusAreas, area]
    }));
  };

  const nextStep = () => {
    if (step === 1) {
      const { name, email, password, confirmPassword } = formData;
      const validation = validateNGOData({ name, email, password });
      if (!validation.valid && (validation.errors.name || validation.errors.email || validation.errors.password)) {
        setErrors(validation.errors);
        return;
      }
      if (password !== confirmPassword) {
        setErrors({ confirmPassword: 'Passwords do not match' });
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmitInfo = async (e) => {
    e.preventDefault();
    
    const validation = validateNGOData(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      toast.error('Please fix the errors in the form');
      return;
    }

    try {
      setLoading(true);
      await sendOTPVerification(formData.email, 'ngo');
      setResendTimer(RATE_LIMITS.OTP_SEND / 1000);
      setStep(3);
      toast.success('OTP sent to your email');
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      setOtpLoading(true);
      const isVerified = await verifyOTP(formData.email, otp);
      if (isVerified) {
        const { user } = await signUp(formData.email, formData.password, {
          ...formData,
          role: 'ngo',
          createdAt: new Date().toISOString(),
          isVerified: true
        });
        toast.success('Registration successful!');
        navigate('/ngo/dashboard');
      } else {
        toast.error('Invalid OTP. Please try again.');
      }
    } catch (error) {
      toast.error(error.message || 'Verification failed');
    } finally {
      setOtpLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-10">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div className={`
            w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-300
            ${step === i ? 'bg-primary text-white shadow-premium scale-110' : step > i ? 'bg-accent text-white' : 'bg-surface text-text-light'}
          `}>
            {step > i ? <FaCheckCircle /> : i}
          </div>
          {i < 3 && <div className={`h-1 w-12 rounded-full ${step > i ? 'bg-accent' : 'bg-surface'}`}></div>}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Navbar */}
      <nav className="px-8 py-6 flex items-center justify-between border-b border-border">
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-soft">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <span className="text-xl font-bold text-text-dark tracking-tight">Volunteer<span className="text-primary">OS</span></span>
        </Link>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-text-light">Already have an account?</span>
          <Link to="/login">
            <Button variant="outline" className="text-sm font-bold">Sign In</Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2"></div>

        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-premium border border-border p-8 md:p-12 relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-text-dark mb-2">Register your Organization</h1>
            <p className="text-text-light font-medium">Join 500+ NGOs creating impact worldwide.</p>
          </div>

          {renderStepIndicator()}

          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Organization Name"
                  name="name"
                  placeholder="e.g. Global Relief"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={errors.name}
                  Icon={FaBuilding}
                />
                <Input
                  label="Official Email"
                  name="email"
                  type="email"
                  placeholder="contact@org.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                  Icon={FaEnvelope}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  error={errors.password}
                  Icon={FaLock}
                />
                <Input
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  error={errors.confirmPassword}
                  Icon={FaLock}
                />
              </div>
              <Button onClick={nextStep} className="w-full py-4 text-lg font-bold" icon={FaArrowRight}>
                Continue to Details
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  name="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleInputChange}
                  Icon={FaPhone}
                />
                <Input
                  label="Website (Optional)"
                  name="website"
                  placeholder="https://org.com"
                  value={formData.website}
                  onChange={handleInputChange}
                  Icon={FaGlobe}
                />
              </div>
              <Input
                label="Headquarters Address"
                name="address"
                placeholder="123 Impact St, Change City"
                value={formData.address}
                onChange={handleInputChange}
                Icon={FaMapMarkerAlt}
              />
              
              <div className="space-y-3">
                <label className="text-sm font-bold text-text-dark">Focus Areas (Select all that apply)</label>
                <div className="flex flex-wrap gap-2">
                  {FOCUS_AREAS.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => handleFocusAreaChange(area)}
                      className={`
                        px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-200
                        ${formData.focusAreas.includes(area)
                          ? 'bg-primary border-primary text-white shadow-soft'
                          : 'bg-white border-border text-text-light hover:border-primary/50'}
                      `}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <Button onClick={prevStep} variant="outline" className="flex-1 py-4 font-bold" icon={FaArrowLeft}>
                  Back
                </Button>
                <Button onClick={handleSubmitInfo} className="flex-[2] py-4 font-bold" isLoading={loading} icon={FaArrowRight}>
                  Verify Email
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <FaKey size={32} />
                </div>
                <h3 className="text-2xl font-bold text-text-dark mb-2">Check your inbox</h3>
                <p className="text-text-light font-medium">We've sent a 6-digit code to <span className="text-text-dark font-bold">{formData.email}</span></p>
              </div>

              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <div className="flex justify-center">
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full max-w-[240px] text-center text-4xl font-bold tracking-[0.5em] py-4 rounded-2xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                    placeholder="000000"
                    autoFocus
                  />
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    disabled={resendTimer > 0}
                    onClick={handleSubmitInfo}
                    className={`text-sm font-bold ${resendTimer > 0 ? 'text-text-light' : 'text-primary hover:underline'}`}
                  >
                    {resendTimer > 0 ? `Resend code in ${resendTimer}s` : "Didn't receive a code? Resend"}
                  </button>
                </div>

                <div className="flex space-x-4">
                  <Button onClick={() => setStep(2)} variant="outline" className="flex-1 py-4 font-bold">
                    Change Email
                  </Button>
                  <Button type="submit" className="flex-[2] py-4 font-bold" isLoading={otpLoading}>
                    Verify & Create Account
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-6 text-center text-text-light text-sm font-medium border-t border-border">
        &copy; 2026 VolunteerOS. All rights reserved. Built for global impact.
      </footer>
    </div>
  );
};

export default NGORegister;
