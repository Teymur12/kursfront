'use client'
import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  GraduationCap,
  Building,
  DoorOpen,
  Clock,
  Menu,
  X
} from 'lucide-react';
import Students from './Students';
import Teachermanagment from './Teacher';
import Speciality from './Speciality';
import Department from './department';
import Room from './Room';
import ClockComponent from './Weeklyschedule';
import GroupManagement from './Group';

const SimpleDashboard = () => {
  const [activeSection, setActiveSection] = useState('students');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'students', label: 'Tələbələr', icon: Users },
    { id: 'teachers', label: 'Müəllimlər', icon: UserCheck },
    { id: 'specialization', label: 'İxtisas', icon: GraduationCap },
    { id: 'department', label: 'Bölmə', icon: Building },
    { id: 'room', label: 'Otaq', icon: DoorOpen },
    { id: 'schedule', label: 'Saat', icon: Clock },
    { id: 'group', label: 'Qrup', icon: Users },
    
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'students':
        return <Students/>;
      case 'teachers':
        return <Teachermanagment/>;
      case 'specialization':
        return <Speciality />;
      case 'department':
        return <Department />;
      case 'room':
        return <Room />;
      case 'schedule':
        return <ClockComponent />;
        case 'group':
          return <GroupManagement/>
      default:
        return (
          <div className="content-section">
            <h2>Xoş gəlmisiniz!</h2>
            <p>Sol tərəfdəki menyudan istədiyiniz bölməni seçin.</p>
          </div>
        );
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      margin: 0,
      padding: 0,
      backgroundColor: 'white',
      position: 'fixed',
      top: 0,
      overflow:'auto',
      left: 0
    }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? '250px' : '70px',
        backgroundColor: 'white',
        color: '#333',
        transition: 'all 0.3s ease',
        margin: 0,
        padding: 0
      }}>
        <div style={{
          padding: '15px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: sidebarOpen ? 'space-between' : 'center',
          alignItems: 'center'
        }}>
          {sidebarOpen && (
            <h1 style={{
              fontSize: '1.2rem',
              fontWeight: 600,
              margin: 0,
              color: '#333'
            }}>Admin Panel</h1>
          )}
          
          <button
            style={{
              background: 'white',
              border: 'none',
              color: '#333',
              cursor: 'pointer',
              padding: '10px',
              borderRadius: '5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <ul style={{
          listStyle: 'none',
          padding: 0,
          margin: '10px 0'
        }}>
          {menuItems.map((item) => (
            <li key={item.id} style={{ margin: sidebarOpen ? '5px 15px' : '5px 10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  padding: sidebarOpen ? '12px 15px' : '12px 0',
                  color: '#333',
                  textDecoration: 'none',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  backgroundColor: activeSection === item.id ? '#f0f0f0' : 'transparent',
                  borderLeft: activeSection === item.id ? '4px solid #667eea' : 'none'
                }}
                onClick={() => setActiveSection(item.id)}
                onMouseEnter={(e) => {
                  if (activeSection !== item.id) {
                    e.target.style.backgroundColor = '#f8f9fa';
                    if (sidebarOpen) {
                      e.target.style.transform = 'translateX(5px)';
                    }
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeSection !== item.id) {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.transform = 'translateX(0)';
                  }
                }}
              >
                <item.icon style={{
                  width: '20px',
                  height: '20px',
                  marginRight: sidebarOpen ? '15px' : '0',
                  flexShrink: 0
                }} />
                <span style={{
                  fontWeight: 500,
                  opacity: sidebarOpen ? 1 : 0,
                  width: sidebarOpen ? 'auto' : 0,
                  overflow: 'hidden',
                  transition: 'opacity 0.3s ease'
                }}>{item.label}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        backgroundColor: 'white',
        margin: 0,
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          backgroundColor: 'white',
          textAlign: 'center'
        }}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SimpleDashboard;