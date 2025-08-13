'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function SpecialtyManagement() {
  const token = Cookies.get('token');
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [editingSpecialty, setEditingSpecialty] = useState(null);
  const [specialties, setSpecialties] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalSpecialty, setModalSpecialty] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
    });
    setEditingSpecialty(null);
  };

  const openEditForm = (specialty) => {
    setFormData({
      name: specialty.specialityName,
    });
    setEditingSpecialty(specialty);
    setActiveTab('add');
  };

  const showSpecialtyModal = (specialty, event) => {
    if (event) event.stopPropagation();
    setModalSpecialty(specialty);
    setShowModal(true);
  };

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const response = await fetch(`https://kursadminbackend.onrender.com/api/speciality/${token}`);
        if (response.ok) {
          const data = await response.json();
          setSpecialties(data.specialities || data);
        } else {
          console.error('İxtisasları çəkməkdə xəta baş verdi');
        }
      } catch (error) {
        console.error('İxtisasları çəkməkdə xəta baş verdi:', error);
      }
    };

    if (token) {
      fetchSpecialties();
    }
  }, [token]);

  const filteredSpecialties = specialties.filter(specialty => {
    const nameMatch = specialty.specialityName 
      ? specialty.specialityName.toLowerCase().includes(searchName.toLowerCase())
      : false;
    return nameMatch;
  });

  const sortedSpecialties = filteredSpecialties.sort((a, b) => 
    a.specialityName && b.specialityName ? a.specialityName.localeCompare(b.specialityName) : 0
  );

  const handleRowClick = (specialty) => {
    setModalSpecialty(specialty);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      alert('İxtisas adını daxil edin!');
      return;
    }

    try {
      if (editingSpecialty) {
        // UPDATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/speciality/${token}/${editingSpecialty._id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ specialityName: formData.name }),
        });

        if (response.ok) {
          const updatedSpec = await response.json();
          
          setSpecialties(specialties.map(spec =>
            spec._id === editingSpecialty._id ? 
            { ...spec, specialityName: updatedSpec.speciality?.specialityName || formData.name } : spec
          ));
          alert('İxtisas uğurla yeniləndi!');
        } else {
          const errorData = await response.json();
          alert(errorData.message || 'İxtisas yenilənmədi!');
        }

      } else {
        // CREATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/speciality/${token}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ specialityName: formData.name }),
        });

        if (response.ok) {
          const newSpec = await response.json();
          
          // Server cavabında speciality nested obyekt ola bilər
          const actualSpecialty = newSpec.speciality || newSpec;
          
          const specialtyToAdd = {
            _id: actualSpecialty._id || actualSpecialty.id,
            specialityName: actualSpecialty.specialityName || formData.name,
            ...actualSpecialty
          };
          
          setSpecialties(prevSpecialties => [specialtyToAdd, ...prevSpecialties]);
          alert('İxtisas uğurla əlavə olundu!');
        } else {
          const errorData = await response.json();
          alert(errorData.message || 'İxtisas əlavə olunmadı!');
        }
      }
    } catch (error) {
      console.error('Sorğu zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }

    setActiveTab('all');
    resetForm();
  };

  const deleteSpecialty = async (id) => {
    if (!confirm('Bu ixtisası silmək istədiyinizə əminsiniz?')) return;

    try {
      const response = await fetch(`https://kursadminbackend.onrender.com/api/speciality/${token}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSpecialties(specialties.filter(spec => spec._id !== id));
        alert('İxtisas uğurla silindi!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'İxtisas silinmədi!');
      }
    } catch (error) {
      console.error('Silinmə zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        İxtisas İdarəetmə Sistemi
      </h1>
      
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
          Yeni İxtisas Əlavə Et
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
          Bütün İxtisaslar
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
            {editingSpecialty ? 'İxtisası Yenilə' : 'Yeni İxtisas Əlavə Et'}
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(1, 1fr)', 
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>İxtisasın adı:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  const capitalizedValue = value ? value.slice(0, 1).toUpperCase() + value.slice(1) : '';
                  setFormData({...formData, name: capitalizedValue});
                }}
                placeholder="İxtisas adını daxil edin..."
                required
                style={{ 
                  width: '90%', 
                  padding: '10px', 
                  border: '1px solid #ccc', 
                  borderRadius: '4px',
                  fontSize: '16px'
                }}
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
              {editingSpecialty ? 'Yenilə' : 'Əlavə Et'}
            </button>
            {editingSpecialty && (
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
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>İxtisas adına görə axtarış:</label>
              <input
                type="text"
                placeholder="İxtisas adı daxil edin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '200px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto', maxWidth: '600px', border: '1px solid #ddd', borderRadius: '8px' }}>
            <table style={{ width: '100%', minWidth: '500px', borderCollapse: 'collapse', backgroundColor: 'white' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>İxtisas adı</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold', width: '200px' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {sortedSpecialties.map((specialty, index) => (
                  <tr 
                    key={specialty._id || specialty.id || index} 
                    onClick={() => handleRowClick(specialty)}
                    style={{ 
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer'
                    }}
                  >
                    <td style={{ padding: '12px', textAlign: 'center' }}>{specialty.specialityName}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(specialty);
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
                            deleteSpecialty(specialty._id);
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
                {sortedSpecialties.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      Heç bir ixtisas tapılmadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && modalSpecialty && (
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
            maxWidth: '400px',
            width: '90%'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              İxtisas Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>İxtisas adı:</strong>
                <span>{modalSpecialty.specialityName}</span>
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