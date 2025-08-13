'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function TeacherManagement() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // API Base URL və token
  const API_BASE_URL = 'https://kursadminbackend.onrender.com/api';
  const token = Cookies.get('token');

  // İxtisas seçimləri - backend-dən yüklənəcək
  const [specialties, setSpecialties] = useState([]);

  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalTeacher, setModalTeacher] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    fathername: '',
    phone: '',
    specialityId: '', // ID saxlayırıq
  });

  // Speciality-ləri yüklə
  const fetchSpecialities = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/speciality/${token}`);
      const data = await response.json();
      
      if (data.success) {
        setSpecialties(data.data || data.specialities || []);
      } else {
        console.error('Speciality-lər yüklənmədi:', data.message);
      }
    } catch (err) {
      console.error('Speciality fetch error:', err);
    }
  };

  // API funksiyaları
  const fetchTeachers = async () => {
    if (!token) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/${token}`);
      const data = await response.json();
      console.log(data);
      
      if (data.success) {
        // Backend datanı frontend formatına çevir
        const formattedTeachers = data.data.map(teacher => ({
          id: teacher._id,
          name: teacher.name,
          surname: teacher.surname,
          fatherName: teacher.fathername,
          phone: teacher.phone,
          specialty: teacher.speciality?.specialityName || teacher.speciality,
          specialityId: teacher.speciality?._id || teacher.speciality, // ID-ni də saxla
        }));
        setTeachers(formattedTeachers);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Müəllimlər yüklənərkən xəta baş verdi');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createTeacher = async (teacherData) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Speciality ID-sini tap
      const selectedSpeciality = specialties.find(s => s._id === teacherData.specialityId);
      
      const response = await fetch(`${API_BASE_URL}/teacher/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: teacherData.name,
          surname: teacherData.surname,
          fathername: teacherData.fatherName,
          phone: teacherData.phone,
          speciality: selectedSpeciality?.specialityName || teacherData.specialityId,
        }),
      }); 
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Müəllim uğurla əlavə edildi');
        fetchTeachers(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Müəllim əlavə edilərkən xəta baş verdi');
      console.error('Create error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateTeacher = async (teacherId, teacherData) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Speciality ID-sini tap
      const selectedSpeciality = specialties.find(s => s._id === teacherData.specialityId);
      
      const response = await fetch(`${API_BASE_URL}/teacher/${token}/${teacherId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: teacherData.name,
          surname: teacherData.surname,
          fathername: teacherData.fatherName,
          phone: teacherData.phone,
          speciality: selectedSpeciality?.specialityName || teacherData.specialityId,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Müəllim məlumatları uğurla yeniləndi');
        fetchTeachers(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Müəllim yenilənərkən xəta baş verdi');
      console.error('Update error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteTeacher = async (teacherId) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/${token}/${teacherId}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Müəllim uğurla silindi');
        fetchTeachers(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Müəllim silinərkən xəta baş verdi');
      console.error('Delete error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Token daxil edildikdə speciality-lər və müəllimləri yüklə
  useEffect(() => {
    if (token) {
      fetchSpecialities();
      fetchTeachers();
    }
  }, [token]);

  // Error və success mesajlarını avtomatik təmizlə
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const resetForm = () => {
    setFormData({
      name: '',
      surname: '',
      fatherName: '',
      phone: '',
      specialityId: '',
    });
    setEditingTeacher(null);
  };

  const openAddForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (teacher) => {
    // Speciality ID-sini tap
    const specialityId = specialties.find(s => s.specialityName === teacher.specialty)?._id || '';
    
    setFormData({
      name: teacher.name,
      surname: teacher.surname,
      fatherName: teacher.fatherName,
      phone: teacher.phone,
      specialityId: specialityId,
    });
    setEditingTeacher(teacher);
    setActiveTab('add');
  };

  const showTeacherModal = (teacher, event) => {
    if (event) event.stopPropagation();
    setModalTeacher(teacher);
    setShowModal(true);
  };

  const handleRowClick = (teacher) => {
    setModalTeacher(teacher);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.surname || !formData.fatherName || 
        !formData.phone || !formData.specialityId) {
      setError('Bütün sahələri doldurun!');
      return;
    }
    
    let success = false;
    
    if (editingTeacher) {
      success = await updateTeacher(editingTeacher.id, formData);
    } else {
      success = await createTeacher(formData);
    }
    
    if (success) {
      setActiveTab('all');
      resetForm();
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Bu müəllimi silmək istədiyinizə əminsiniz?')) {
      await deleteTeacher(id);
    }
  };

  const filteredTeachers = teachers.filter(teacher => {
    const nameMatch = teacher.name.toLowerCase().includes(searchName.toLowerCase()) ||
                     teacher.surname.toLowerCase().includes(searchName.toLowerCase());
    return nameMatch;
  });

  // Token mövcud deyilsə, login mesajı göstər
  if (!token) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          border: '1px solid #ddd',
          borderRadius: '10px',
          backgroundColor: '#f8f9fa'
        }}>
          <h2 style={{ color: '#333', marginBottom: '20px' }}>
            Giriş Tələb Olunur
          </h2>
          <p style={{ color: '#666' }}>
            Bu səhifəyə daxil olmaq üçün admin hesabınızla giriş etməlisiniz.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        Müəllim İdarəetmə Sistemi
      </h1>

      {/* Error və Success mesajları */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: '#d4edda',
          color: '#155724',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '20px',
          border: '1px solid #c3e6cb'
        }}>
          {success}
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div style={{
          textAlign: 'center',
          padding: '20px',
          color: '#007bff'
        }}>
          Yüklənir...
        </div>
      )}
      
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
          Yeni Müəllim Əlavə Et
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
          Bütün Müəllimlər ({teachers.length})
        </button>
      </div>

      {activeTab === 'add' && (
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
           padding: '50px', 
          paddingBottom:'10px',
          paddingTop:'5px',
          border: '1px solid #ddd', 
          borderRadius: '8px', 
        }}>
          <h2 style={{ marginBottom: '20px', color: '#333' }}>
            {editingTeacher ? 'Müəllimi Yenilə' : 'Yeni Müəllim Əlavə Et'}
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(1, 1fr)', 
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div style={{display: 'flex', gap: '20px'}}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ad:</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value.trim().slice(0,1).toUpperCase()+e.target.value.slice(1)})}
                  required
                  style={{ width: '80%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Soyad:</label>
                <input
                  type="text"
                  value={formData.surname}
                  onChange={(e) => setFormData({...formData, surname: e.target.value.trim().slice(0,1).toUpperCase()+e.target.value.slice(1)})}
                  required
                  style={{ width: '80%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
            </div>
           
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ata adı:</label>
              <input
                type="text"
                value={formData.fatherName}
                onChange={(e) => setFormData({...formData, fatherName: e.target.value.trim().slice(0,1).toUpperCase()+e.target.value.slice(1)})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Telefon:</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>İxtisas:</label>
              <select
                value={formData.specialityId}
                onChange={(e) => setFormData({...formData, specialityId: e.target.value})}
                required
                style={{
                  width: '92%', 
                  padding: '10px', 
                  border: '1px solid #ccc', 
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  fontSize: '16px'
                }}
              >
                <option value="">İxtisas seçin...</option>
                {specialties.map((specialty) => (
                  <option key={specialty._id} value={specialty._id}>
                    {specialty.specialityName}
                  </option>
                ))}
              </select>
            </div>
          </div>
           <div>
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                padding: '12px 30px',
                backgroundColor: loading ? '#ccc' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              {loading ? 'Yüklənir...' : (editingTeacher ? 'Yenilə' : 'Əlavə Et')}
            </button>
            {editingTeacher && (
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
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ada görə axtarış:</label>
              <input
                type="text"
                placeholder="Ad və ya soyad daxil edin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '200px' }}
              />
            </div>
            <button
              onClick={fetchTeachers}
              disabled={loading}
              style={{
                padding: '8px 15px',
                backgroundColor: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '20px'
              }}
            >
              Yenilə
            </button>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid #ddd', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Ad</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Soyad</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Ata adı</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Telefon</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>İxtisas</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map(teacher => (
                  <tr 
                    key={teacher.id} 
                    onClick={() => handleRowClick(teacher)}
                    style={{ 
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer',
                      hover: { backgroundColor: '#f5f5f5' }
                    }}
                  >
                    <td style={{ padding: '12px' }}>{teacher.name}</td>
                    <td style={{ padding: '12px' }}>{teacher.surname}</td>
                    <td style={{ padding: '12px' }}>{teacher.fatherName}</td>
                    <td style={{ padding: '12px' }}>{teacher.phone}</td>
                    <td style={{ padding: '12px' }}>{teacher.specialty}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(teacher);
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
                            handleDelete(teacher.id);
                          }}
                          disabled={loading}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: loading ? '#ccc' : '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTeachers.length === 0 && !loading && (
                  <tr>
                    <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      Heç bir müəllim tapılmadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && modalTeacher && (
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
              Müəllim Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ad:</strong>
                <span>{modalTeacher.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Soyad:</strong>
                <span>{modalTeacher.surname}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ata adı:</strong>
                <span>{modalTeacher.fatherName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Telefon:</strong>
                <span>{modalTeacher.phone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>İxtisas:</strong>
                <span>{modalTeacher.specialty}</span>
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