'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function StudentManagement() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [sortOrder, setSortOrder] = useState('closest');
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // API Base URL və token
  const API_BASE_URL = 'https://kursadminbackend.onrender.com/api';
  const token = Cookies.get('token');

  // Backend-dən yüklənəcək məlumatlar
  const [specialties, setSpecialties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [modalStudent, setModalStudent] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    fatherName: '',
    phone: '',
    specialityId: '',
    departmentId: '',
    groupId: '',
    paymentAmount: '',
    status: false,
    paymentDate: new Date().toISOString().split('T')[0]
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

  // Department-ləri yüklə
  const fetchDepartments = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/department/${token}`);
      const data = await response.json();
      
      if (data.success) {
        setDepartments(data.data || data.departments || []);
      } else {
        console.error('Department-lər yüklənmədi:', data.message);
      }
    } catch (err) {
      console.error('Department fetch error:', err);
    }
  };

  // Group-ları yüklə
  const fetchGroups = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/group/all/${token}`);
      const data = await response.json();
      
      if (data.success) {
        setGroups(data.data || data.groups || []);
      } else {
        console.error('Group-lar yüklənmədi:', data.message);
      }
    } catch (err) {
      console.error('Group fetch error:', err);
    }
  };

  // Tələbələri yüklə
  const fetchStudents = async () => {
    if (!token) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/student/${token}`);
      const data = await response.json();
      
      if (data.success) {
        // Backend datanı frontend formatına çevir
        const formattedStudents = data.students.map(student => ({
          id: student._id,
          name: student.name,
          surname: student.surname,
          fatherName: student.fathername,
          phone: student.phone,
          specialty: student.speciality?.specialityName || student.speciality,
          specialityId: student.speciality?._id || student.speciality,
          department: student.department?.departmentName || student.department,
          departmentId: student.department?._id || student.department,
          group: student.group ? (student.group.name || student.group.groupCode || 'Qrup adı yoxdur') : 'Qrupda deyil',
          groupId: student.group?._id || null,
          amount: student.paymentAmount,
          status: student.status ? 'paid' : 'unpaid',
          paymentDate: student.paymentDate
        }));
        setStudents(formattedStudents);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Tələbələr yüklənərkən xəta baş verdi');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createStudent = async (studentData) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Speciality və Department adlarını tap
      const selectedSpeciality = specialties.find(s => s._id === studentData.specialityId);
      const selectedDepartment = departments.find(d => d._id === studentData.departmentId);
      
      const requestBody = {
        name: studentData.name,
        surname: studentData.surname,
        fathername: studentData.fatherName,
        phone: studentData.phone,
        speciality: selectedSpeciality?.specialityName || studentData.specialityId,
        department: selectedDepartment?.departmentName || studentData.departmentId,
        paymentAmount: Number(studentData.paymentAmount),
        status: studentData.status,
        paymentDate: studentData.paymentDate,
      };

      // Əgər qrup seçilibsə, əlavə et
      if (studentData.groupId) {
        requestBody.group = studentData.groupId;
      }

      const response = await fetch(`${API_BASE_URL}/student/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Tələbə uğurla əlavə edildi');
        fetchStudents(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Tələbə əlavə edilərkən xəta baş verdi');
      console.error('Create error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateStudent = async (studentId, studentData) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Speciality və Department adlarını tap
      const selectedSpeciality = specialties.find(s => s._id === studentData.specialityId);
      const selectedDepartment = departments.find(d => d._id === studentData.departmentId);
      
      const requestBody = {
        name: studentData.name,
        surname: studentData.surname,
        fathername: studentData.fatherName,
        phone: studentData.phone,
        speciality: selectedSpeciality?.specialityName || studentData.specialityId,
        department: selectedDepartment?.departmentName || studentData.departmentId,
        paymentAmount: Number(studentData.paymentAmount),
        status: studentData.status,
        paymentDate: studentData.paymentDate,
      };

      // Əgər qrup seçilibsə, əlavə et
      if (studentData.groupId) {
        requestBody.group = studentData.groupId;
      }

      const response = await fetch(`${API_BASE_URL}/student/${token}/${studentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Tələbə məlumatları uğurla yeniləndi');
        fetchStudents(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Tələbə yenilənərkən xəta baş verdi');
      console.error('Update error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteStudent = async (studentId) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/student/${token}/${studentId}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Tələbə uğurla silindi');
        fetchStudents(); // Siyahını yenilə
        return true;
      } else {
        setError(data.message);
        return false;
      }
    } catch (err) {
      setError('Tələbə silinərkən xəta baş verdi');
      console.error('Delete error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Token daxil edildikdə məlumatları yüklə
  useEffect(() => {
    if (token) {
      fetchSpecialities();
      fetchDepartments();
      fetchGroups();
      fetchStudents();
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
      departmentId: '',
      groupId: '',
      paymentAmount: '',
      status: false,
      paymentDate: new Date().toISOString().split('T')[0]
    });
    setEditingStudent(null);
  };

  const openEditForm = (student) => {
    // Speciality, Department və Group ID-lərini tap
    const specialityId = specialties.find(s => s.specialityName === student.specialty)?._id || '';
    const departmentId = departments.find(d => d.departmentName === student.department)?._id || '';
    
    setFormData({
      name: student.name,
      surname: student.surname,
      fatherName: student.fatherName,
      phone: student.phone,
      specialityId: specialityId,
      departmentId: departmentId,
      groupId: student.groupId || '',
      paymentAmount: student.amount,
      status: student.status === 'paid',
      paymentDate: student.paymentDate
    });
    setEditingStudent(student);
    setActiveTab('add');
  };

  const showStudentModal = (student, event) => {
    if (event) event.stopPropagation();
    setModalStudent(student);
    setShowModal(true);
  };

  const handleRowClick = (student) => {
    setModalStudent(student);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.surname || !formData.fatherName ||
        !formData.phone || !formData.specialityId || !formData.departmentId ||
        !formData.paymentAmount) {
      setError('Bütün sahələri doldurun!');
      return;
    }

    let success = false;

    if (editingStudent) {
      success = await updateStudent(editingStudent.id, formData);
    } else {
      success = await createStudent(formData);
    }

    if (success) {
      setActiveTab('all');
      resetForm();
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Bu tələbəni silmək istədiyinizə əminsiniz?')) {
      await deleteStudent(id);
    }
  };

  const togglePaymentStatus = async (student) => {
    const newStatus = student.status === 'paid' ? false : true;
    let newPaymentDate = student.paymentDate;

    if (newStatus) {
      const currentDate = new Date(student.paymentDate);
      currentDate.setMonth(currentDate.getMonth() + 1);
      newPaymentDate = currentDate.toISOString().split('T')[0];
    } else {
      newPaymentDate = new Date().toISOString().split('T')[0];
    }

    const studentData = {
      name: student.name,
      surname: student.surname,
      fatherName: student.fatherName,
      phone: student.phone,
      specialityId: specialties.find(s => s.specialityName === student.specialty)?._id || '',
      departmentId: departments.find(d => d.departmentName === student.department)?._id || '',
      groupId: student.groupId || '',
      paymentAmount: student.amount,
      status: newStatus,
      paymentDate: newPaymentDate
    };

    await updateStudent(student.id, studentData);
  };

  const getRowStyle = (student) => {
    const today = new Date().toISOString().split('T')[0];
    const paymentDate = new Date(student.paymentDate);
    const todayDate = new Date(today);

    if (student.status === 'unpaid' && paymentDate <= todayDate) {
      return { backgroundColor: '#ffebee', color: '#c62828' };
    }
    return {};
  };

  const sortStudentsByDate = (studentsArray) => {
    const today = new Date();

    if (sortOrder === 'closest') {
      return studentsArray.sort((a, b) => {
        const dateA = new Date(a.paymentDate);
        const dateB = new Date(b.paymentDate);
        const diffA = Math.abs(dateA - today);
        const diffB = Math.abs(dateB - today);
        return diffA - diffB;
      });
    } else {
      return studentsArray.sort((a, b) => {
        const dateA = new Date(a.paymentDate);
        const dateB = new Date(b.paymentDate);
        return dateA - dateB;
      });
    }
  };

  const filteredStudents = students.filter(student => {
    const nameMatch = student.name.toLowerCase().includes(searchName.toLowerCase()) ||
                     student.surname.toLowerCase().includes(searchName.toLowerCase());
    const dateMatch = filterDate === 'all' ? true : student.paymentDate === filterDate;
    return nameMatch && dateMatch;
  });

  const sortedStudents = sortStudentsByDate([...filteredStudents]);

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
        Tələbə İdarəetmə Sistemi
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
          Yeni Tələbə Əlavə Et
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
          Bütün Tələbələr ({students.length})
        </button>
      </div>

      {activeTab === 'add' && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '50px',
          paddingBottom: '10px',
          paddingTop: '5px',
          border: '1px solid #ddd',
          borderRadius: '8px',
        }}>
          <h2 style={{ marginBottom: '20px', color: '#333' }}>
            {editingStudent ? 'Tələbəni Yenilə' : 'Yeni Tələbə Əlavə Et'}
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ad:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value.trim().charAt(0).toUpperCase() + e.target.value.slice(1) })}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Soyad:</label>
              <input
                type="text"
                value={formData.surname}
                onChange={(e) => setFormData({ ...formData, surname: e.target.value.trim().charAt(0).toUpperCase() + e.target.value.slice(1) })}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ata adı:</label>
              <input
                type="text"
                value={formData.fatherName}
                onChange={(e) => setFormData({ ...formData, fatherName: e.target.value.trim().charAt(0).toUpperCase() + e.target.value.slice(1) })}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Telefon:</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>İxtisas:</label>
              <select
                value={formData.specialityId}
                onChange={(e) => setFormData({ ...formData, specialityId: e.target.value })}
                required
                style={{
                  width: '95%',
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
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Bölmə:</label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                required
                style={{
                  width: '95%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  fontSize: '16px'
                }}
              >
                <option value="">Bölmə seçin...</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.departmentName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Qrup (isteğe bağlı):</label>
              <select
                value={formData.groupId}
                onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                style={{
                  width: '95%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  fontSize: '16px'
                }}
              >
                <option value="">Qrup seçin...</option>
                {groups.map((group) => (
                  <option key={group._id} value={group._id}>
                    {group.name || group.groupCode || 'Qrup adı yoxdur'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ödəniş məbləği:</label>
              <input
                type="number"
                value={formData.paymentAmount}
                onChange={(e) => setFormData({ ...formData, paymentAmount: e.target.value })}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Status:</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value === 'true' })}
                style={{
                  width: '95%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  fontSize: '16px'
                }}
              >
                <option value={false}>Ödənilməyib</option>
                <option value={true}>Ödənilib</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ödəniş tarixi:</label>
            <input
              type="date"
              value={formData.paymentDate}
              onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
              required
              style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', maxWidth: '200px' }}
            />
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
              {loading ? 'Yüklənir...' : (editingStudent ? 'Yenilə' : 'Əlavə Et')}
            </button>
            {editingStudent && (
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

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Sıralama:</label>
              <button
                onClick={() => setSortOrder(sortOrder === 'closest' ? 'chronological' : 'closest')}
                style={{
                  padding: '8px 12px',
                  backgroundColor: '#17a2b8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {sortOrder === 'closest' ? 'Bugünə yaxın' : 'Xronoloji'}
              </button>
            </div>
            <button
              onClick={fetchStudents}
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
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Bölmə</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Qrup</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Məbləğ</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Tarix</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Status Dəyiş</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.map(student => (
                  <tr
                    key={student.id}
                    onClick={() => handleRowClick(student)}
                    style={{
                      ...getRowStyle(student),
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer'
                    }}
                  >
                    <td style={{ padding: '12px' }}>{student.name}</td>
                    <td style={{ padding: '12px' }}>{student.surname}</td>
                    <td style={{ padding: '12px' }}>{student.fatherName}</td>
                    <td style={{ padding: '12px' }}>{student.phone}</td>
                    <td style={{ padding: '12px' }}>{student.specialty}</td>
                    <td style={{ padding: '12px' }}>{student.department}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: student.group === 'Qrupda deyil' ? '#f8d7da' : '#d4edda',
                        color: student.group === 'Qrupda deyil' ? '#721c24' : '#155724'
                      }}>
                        {student.group}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{student.amount} ₼</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: student.status === 'paid' ? '#d4edda' : '#f8d7da',
                        color: student.status === 'paid' ? '#155724' : '#721c24'
                      }}>
                        {student.status === 'paid' ? 'Ödənilib' : 'Ödənilməyib'}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{student.paymentDate}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePaymentStatus(student);
                        }}
                        disabled={loading}
                        style={{
                          padding: '5px 10px',
                          backgroundColor: student.status === 'paid' ? '#6c757d' : '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '3px',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        {student.status === 'paid' ? 'Ödənilməyib et' : 'Ödənilib et'}
                      </button>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(student);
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
                            handleDelete(student.id);
                          }}
                          disabled={loading}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Sil
                        </button>
                        <button
                          onClick={(e) => showStudentModal(student, e)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#17a2b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Detallar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sortedStudents.length === 0 && (
                  <tr>
                    <td colSpan="12" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      Heç bir tələbə tapılmadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && modalStudent && (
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
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              Tələbə Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ad:</strong>
                <span>{modalStudent.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Soyad:</strong>
                <span>{modalStudent.surname}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ata adı:</strong>
                <span>{modalStudent.fatherName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Telefon:</strong>
                <span>{modalStudent.phone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>İxtisas:</strong>
                <span>{modalStudent.specialty}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Bölmə:</strong>
                <span>{modalStudent.department}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Qrup:</strong>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  backgroundColor: modalStudent.group === 'Qrupda deyil' ? '#f8d7da' : '#d4edda',
                  color: modalStudent.group === 'Qrupda deyil' ? '#721c24' : '#155724'
                }}>
                  {modalStudent.group}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ödəniş məbləği:</strong>
                <span>{modalStudent.amount} ₼</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Status:</strong>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  backgroundColor: modalStudent.status === 'paid' ? '#d4edda' : '#f8d7da',
                  color: modalStudent.status === 'paid' ? '#155724' : '#721c24'
                }}>
                  {modalStudent.status === 'paid' ? 'Ödənilib' : 'Ödənilməyib'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Ödəniş tarixi:</strong>
                <span>{modalStudent.paymentDate}</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={() => {
                  setShowModal(false);
                  openEditForm(modalStudent);
                }}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#ffc107',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Düzəliş Et
              </button>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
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