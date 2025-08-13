'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function Department() {
  const token = Cookies.get('token');
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalDepartment, setModalDepartment] = useState(null);

  const [formData, setFormData] = useState({
    department: '',
  });

  const resetForm = () => {
    setFormData({
      department: '',
    });
    setEditingDepartment(null);
  };

  const openEditForm = (department) => {
    setFormData({
      department: department.departmentName,
    });
    setEditingDepartment(department);
    setActiveTab('add');
  };

  const showDepartmentModal = (department, event) => {
    if (event) event.stopPropagation();
    setModalDepartment(department);
    setShowModal(true);
  };

  useEffect(() => {
    const fetchDep = async () => {
      try {
        const response = await fetch(`https://kursadminbackend.onrender.com/api/department/${token}`);
        if (response.ok) {
          const data = await response.json();
          setDepartments(data.departments);
        } else {
          console.error('Departmentleri çəkməkdə xəta baş verdi');
        }
      } catch (error) {
        console.error('Departmentleri çəkməkdə xəta baş verdi:', error);
      }
    };

    fetchDep();
  }, [token]);

  // sortDepartmentsByDate funksiyasını silib çünki paymentDate yoxdur
  const filteredDepartments = departments.filter(department => {
    const nameMatch = department.departmentName 
      ? department.departmentName.toLowerCase().includes(searchName.toLowerCase())
      : false;
    return nameMatch;
  });

  const handleRowClick = (department) => {
    setModalDepartment(department.departmentName);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.department) {
      alert('Bütün sahələri doldurun!');
      return;
    }

    try {
      if (editingDepartment) {
        // UPDATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/department/${token}/${editingDepartment._id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ departmentName: formData.department }),
        });

        if (response.ok) {
          const updatedDep = await response.json();
          // Düzgün id istifadə edilir
          setDepartments(departments.map(dep =>
            dep._id === editingDepartment._id ? { ...dep, departmentName: updatedDep.departmentName || formData.department } : dep
          ));
          alert('Bölmə uğurla yeniləndi!');
        } else {
          alert('Bölmə yenilənmədi!');
        }

      } else {
        // CREATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/department/${token}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ departmentName: formData.department }),
        });

        if (response.ok) {
          const newDep = await response.json();
          
          // Server cavabında department nested obyektdir
          const actualDepartment = newDep.department || newDep;
          
          const departmentToAdd = {
            _id: actualDepartment._id || actualDepartment.id,
            departmentName: actualDepartment.departmentName || formData.department,
            ...actualDepartment
          };
          
          
          setDepartments(prevDepartments => [departmentToAdd, ...prevDepartments]);
          alert('Bölmə uğurla əlavə olundu!');
        } else {
          alert('Bölmə əlavə olunmadı!');
        }
      }
    } catch (error) {
      console.error('Sorğu zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }

    setActiveTab('all');
    resetForm();
  };

  const deleteDepartment = async (id) => {
    if (!confirm('Bu bölməni silmək istədiyinizə əminsiniz?')) return;

    try {
      const response = await fetch(`https://kursadminbackend.onrender.com/api/department/${token}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Düzgün id istifadə edilir (_id)
        setDepartments(departments.filter(dep => dep._id !== id));
        alert('Bölmə uğurla silindi!');
      } else {
        alert('Bölmə silinmədi!');
      }
    } catch (error) {
      console.error('Silinmə zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>Bölmə İdarəetmə Sistemi</h1>
      
      <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '2px solid #eee' }}>
        <button
          onClick={() => setActiveTab('add')}
          style={{
            fontSize: '16px',
            padding: '10px 20px',
            border: 'none',
            backgroundColor: activeTab === 'add' ? '#007bff' : 'transparent',
            color: activeTab === 'add' ? 'white' : '#333',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            marginRight: '5px',
            fontWeight: 'bold'
          }}
        >
          Yeni Bölmə Əlavə Et
        </button>
        <button
          onClick={() => setActiveTab('all')}
          style={{
            fontSize: '16px',
            padding: '10px 20px',
            border: 'none',
            backgroundColor: activeTab === 'all' ? '#007bff' : 'transparent',
            color: activeTab === 'all' ? 'white' : '#333',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            fontWeight: 'bold'
          }}
        >
          Bütün Bölmələr
        </button>
      </div>

      {activeTab === 'add' && (
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          marginBottom: '100px',
          padding: '50px', 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
        }}>
          <h2 style={{ marginBottom: '20px', color: '#333' }}>
            {editingDepartment ? 'Bölməni Yenilə' : 'Yeni Bölmə Əlavə Et'}
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(1, 1fr)', 
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Bölmənin adı:</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  const capitalizedValue = value ? value.slice(0, 1).toUpperCase() + value.slice(1) : '';
                  setFormData({...formData, department: capitalizedValue});
                }}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
          </div>
      
          <div>
            <button
              onClick={handleSubmit}
              style={{
                padding: '12px 30px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              {editingDepartment ? 'Yenilə' : 'Əlavə Et'}
            </button>
            {editingDepartment && (
              <button
                onClick={() => {
                  resetForm();
                  setActiveTab('all');
                }}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  marginLeft: '10px'
                }}
              >
                Ləğv Et
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'all' && (
        <div>
          <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Bölmə adına görə axtarış:</label>
              <input
                type="text"
                placeholder="Bölmə adı daxil edin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '200px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto', width: '500px', border: '1px solid #ddd', borderRadius: '8px' }}>
            <table style={{ width: '500px', borderCollapse: 'collapse', backgroundColor: 'white' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Bölmə adı</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((department, index) => (
                  <tr 
                    key={department._id || department.id || index} 
                    onClick={() => handleRowClick(department)}
                    style={{ 
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer'
                    }}
                  >
                    <td style={{ padding: '12px' }}>{department.departmentName}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(department);
                          }}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#ffc107',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Düzəliş
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDepartment(department._id);
                          }}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDepartments.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      Heç bir Bölmə tapılmadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && modalDepartment && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '10px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              Bölmə Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Bölmə adı:</strong>
                <span>{modalDepartment}</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}