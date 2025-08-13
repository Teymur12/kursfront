'use client'
import { useState } from 'react';
import { User, Mail, Eye, EyeOff } from 'lucide-react';
import './login.css';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie'; 

const Login = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  

const handleSubmit = (e) => {
  e.preventDefault();

  const postLogin = async () => {
    try {
      const response = await fetch('https://kursadminbackend.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();

          const expiresInHours = 15;
          const expires = new Date(new Date().getTime() + expiresInHours * 60 * 60 * 1000); // 15 saat sonra
          Cookies.set('token', data.token, { expires, sameSite: 'strict', secure: true });

        if (data.user.isAdmin) {
          Cookies.set('role', 'admin', { expires, sameSite: 'strict', secure: true });
          router.push('/admin')
        }
        if (data.user.isSuperAdmin) {
          Cookies.set('role', 'superadmin', { expires, sameSite: 'strict', secure: true });
          router.push('/superadmin')          
        }
      } else {
        console.error('Login failed:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  postLogin();
};


  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Xoş gəlmisiniz</h1>
        
        <form className="login-form" onSubmit={handleSubmit}>
          {/* Ad sahəsi */}
          <div className="input-group">
            <label htmlFor="name" className="input-label">
              Ad Soyad
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="login-input"
                placeholder="Adınızı və soyadınızı daxil edin"
                required
                autoComplete="name"
              />
              <User className="input-icon" size={20} />
            </div>
          </div>

          {/* Email sahəsi */}
          <div className="input-group">
            <label htmlFor="email" className="input-label">
              Email ünvanı
            </label>
            <div className="input-wrapper">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="login-input"
                placeholder="email@example.com"
                required
                autoComplete="email"
              />
              <Mail className="input-icon" size={20} />
            </div>
          </div>

          {/* Şifrə sahəsi */}
          <div className="input-group">
            <label htmlFor="password" className="input-label">
              Şifrə
            </label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="login-input"
                placeholder="Şifrənizi daxil edin"
                required
                autoComplete="current-password"
                minLength={6}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="password-toggle"
                aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Giriş düyməsi */}
          <button type="submit" className="login-button">
            Daxil ol
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;