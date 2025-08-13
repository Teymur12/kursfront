'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function GroupManagement() {
  const token = Cookies.get('token');
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [editingGroup, setEditingGroup] = useState(null);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [specialities, setSpecialities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalGroup, setModalGroup] = useState(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [manageType, setManageType] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    groupCode: '',
    speciality: '', // Bu artıq ObjectId olacaq
    department: '', // Bu artıq ObjectId olacaq
    maxStudents: 30,
    startDate: '',
    endDate: '',
    status: 'active',
    description: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      groupCode: '',
      speciality: '',
      department: '',
      maxStudents: 30,
      startDate: '',
      endDate: '',
      status: 'active',
      description: ''
    });
    setEditingGroup(null);
  };

  const openEditForm = (group) => {
    setFormData({
      name: group.name,
      groupCode: group.groupCode,
      speciality: group.speciality?._id || '', // ObjectId istifadə et
      department: group.department?._id || '', // ObjectId istifadə et
      maxStudents: group.maxStudents,
      startDate: group.startDate ? new Date(group.startDate).toISOString().split('T')[0] : '',
      endDate: group.endDate ? new Date(group.endDate).toISOString().split('T')[0] : '',
      status: group.status,
      description: group.description || ''
    });
    setEditingGroup(group);
    setActiveTab('add');
  };

  const showGroupModal = (group, event) => {
    if (event) event.stopPropagation();
    setModalGroup(group);
    setShowModal(true);
  };

  const openManageModal = (group, type, event) => {
    if (event) event.stopPropagation();
    setModalGroup(group);
    setManageType(type);
    setSelectedItems([]);
    setShowManageModal(true);
  };

  // Bütün məlumatları çəkmək
  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        console.error('Token tapılmadı');
        return;
      }

      setLoading(true);
      try {
        // Parallel olaraq bütün məlumatları çək
        const [groupsRes, studentsRes, teachersRes, specialitiesRes, departmentsRes] = await Promise.all([
          fetch(`https://kursadminbackend.onrender.com/api/group/all/${token}`),
          fetch(`https://kursadminbackend.onrender.com/api/student/${token}`),
          fetch(`https://kursadminbackend.onrender.com/api/teacher/${token}`),
          fetch(`https://kursadminbackend.onrender.com/api/speciality/${token}`),
          fetch(`https://kursadminbackend.onrender.com/api/department/${token}`)
        ]);

        // Qrupları yüklə
        if (groupsRes.ok) {
          const groupsData = await groupsRes.json();
          setGroups(groupsData.data || []);
        } else {
          console.error('Qrupları yükləməkdə xəta:', await groupsRes.text());
        }

        // Tələbələri yüklə
        if (studentsRes.ok) {
          const studentsData = await studentsRes.json();
          setStudents(studentsData.data || []);
        } else {
          console.error('Tələbələri yükləməkdə xəta:', await studentsRes.text());
        }

        // Müəllimləri yüklə
        if (teachersRes.ok) {
          const teachersData = await teachersRes.json();
          setTeachers(teachersData.data || []);
        } else {
          console.error('Müəllimləri yükləməkdə xəta:', await teachersRes.text());
        }

        // İxtisasları yüklə
        if (specialitiesRes.ok) {
          const specialitiesData = await specialitiesRes.json();
          setSpecialities(specialitiesData.specialities || []);
        } else {
          console.error('İxtisasları yükləməkdə xəta:', await specialitiesRes.text());
        }

        // Şöbələri yüklə
        if (departmentsRes.ok) {
          const departmentsData = await departmentsRes.json();
          setDepartments(departmentsData.departments || []);
        } else {
          console.error('Şöbələri yükləməkdə xəta:', await departmentsRes.text());
        }

      } catch (error) {
        console.error('Məlumatları çəkməkdə ümumi xəta:', error);
        alert('Məlumatlar yüklənmədi! İnternet bağlantısını yoxlayın.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const filteredGroups = groups.filter(group => {
    const nameMatch = group.name 
      ? group.name.toLowerCase().includes(searchName.toLowerCase())
      : false;
    return nameMatch;
  });

  const handleRowClick = (group) => {
    setModalGroup(group);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    // Validasiya
    if (!formData.name.trim()) {
      alert('Qrup adı tələb olunur!');
      return;
    }
    if (!formData.groupCode.trim()) {
      alert('Qrup kodu tələb olunur!');
      return;
    }
    if (!formData.speciality) {
      alert('İxtisas seçin!');
      return;
    }
    if (!formData.department) {
      alert('Şöbə seçin!');
      return;
    }
    if (!formData.startDate) {
      alert('Başlama tarixi tələb olunur!');
      return;
    }
    if (!formData.endDate) {
      alert('Bitmə tarixi tələb olunur!');
      return;
    }
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      alert('Bitmə tarixi başlama tarixindən sonra olmalıdır!');
      return;
    }

    setLoading(true);
    try {
      // Backend üçün düzgün format
      const submitData = {
        name: formData.name.trim(),
        groupCode: formData.groupCode.trim().toUpperCase(),
        speciality: formData.speciality, // ObjectId
        department: formData.department, // ObjectId
        maxStudents: parseInt(formData.maxStudents),
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
        description: formData.description.trim()
      };

      console.log('Göndərilən məlumat:', submitData);

      if (editingGroup) {
        // UPDATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/group/update/${token}/${editingGroup._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        });

        if (response.ok) {
          const updatedGroup = await response.json();
          setGroups(groups.map(group =>
            group._id === editingGroup._id ? updatedGroup.data : group
          ));
          alert('Qrup uğurla yeniləndi!');
          setActiveTab('all');
          resetForm();
        } else {
          const errorData = await response.json();
          console.error('Update xətası:', errorData);
          alert(errorData.message || 'Qrup yenilənmədi!');
        }

      } else {
        // CREATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/group/create/${token}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        });

        if (response.ok) {
          const newGroup = await response.json();
          setGroups(prevGroups => [newGroup.data, ...prevGroups]);
          alert('Qrup uğurla əlavə olundu!');
          setActiveTab('all');
          resetForm();
        } else {
          const errorData = await response.json();
          console.error('Create xətası:', errorData);
          alert(errorData.message || 'Qrup əlavə olunmadı!');
        }
      }
    } catch (error) {
      console.error('Sorğu zamanı xəta:', error);
      alert('Şəbəkə xətası! İnternet bağlantısını yoxlayın.');
    } finally {
      setLoading(false);
    }
  };

  const deleteGroup = async (id) => {
    if (!confirm('Bu qrupu silmək istədiyinizə əminsiniz?')) return;

    setLoading(true);
    try {
      const response = await fetch(`https://kursadminbackend.onrender.com/api/group/delete/${token}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setGroups(groups.filter(group => group._id !== id));
        alert('Qrup uğurla silindi!');
      } else {
        const errorData = await response.json();
        console.error('Delete xətası:', errorData);
        alert(errorData.message || 'Qrup silinmədi!');
      }
    } catch (error) {
      console.error('Silinmə zamanı xəta:', error);
      alert('Şəbəkə xətası!');
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubmit = async (action) => {
    if (selectedItems.length === 0) {
      alert('Ən azı bir element seçin!');
      return;
    }

    setLoading(true);
    try {
      const endpoint = manageType === 'students' ? 'manage-students' : 'manage-teachers';
      const dataKey = manageType === 'students' ? 'studentIds' : 'teacherIds';
      
      const response = await fetch(`https://kursadminbackend.onrender.com/api/group/${endpoint}/${token}/${modalGroup._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [dataKey]: selectedItems,
          action: action
        }),
      });

      if (response.ok) {
        const updatedGroup = await response.json();
        setGroups(groups.map(group =>
          group._id === modalGroup._id ? updatedGroup.data : group
        ));
        
        // Modal group-u da yenilə
        setModalGroup(updatedGroup.data);
        
        alert(`${manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} uğurla ${action === 'add' ? 'əlavə edildi' : 'silindi'}!`);
        setSelectedItems([]);
      } else {
        const errorData = await response.json();
        console.error('Manage xətası:', errorData);
        alert(errorData.message || 'Əməliyyat uğursuz oldu!');
      }
    } catch (error) {
      console.error('Manage zamanı xəta:', error);
      alert('Şəbəkə xətası!');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'completed': return '#007bff';
      case 'suspended': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Aktiv';
      case 'completed': return 'Tamamlanıb';
      case 'suspended': return 'Dayandırılıb';
      default: return status;
    }
  };

  // Əlavə edilə bilən elementləri əldə et
  const getAvailableItems = () => {
    if (!modalGroup) return [];
    
    if (manageType === 'students') {
      const groupStudentIds = modalGroup.students?.map(s => s._id) || [];
      return students.filter(student => !groupStudentIds.includes(student._id));
    } else {
      const groupTeacherIds = modalGroup.teachers?.map(t => t._id) || [];
      return teachers.filter(teacher => !groupTeacherIds.includes(teacher._id));
    }
  };

  // Mövcud elementləri əldə et
  const getCurrentItems = () => {
    if (!modalGroup) return [];
    
    if (manageType === 'students') {
      return modalGroup.students || [];
    } else {
      return modalGroup.teachers || [];
    }
  };

  const toggleItemSelection = (itemId) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '200px',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div>Yüklənir...</div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>Qrup İdarəetmə Sistemi</h1>
      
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
          Yeni Qrup Əlavə Et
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
          Bütün Qruplar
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
            {editingGroup ? 'Qrupu Yenilə' : 'Yeni Qrup Əlavə Et'}
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Qrup Adı:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                placeholder="Məs: Web Proqramlaşdırma A1"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Qrup Kodu:</label>
              <input
                type="text"
                value={formData.groupCode}
                onChange={(e) => setFormData({...formData, groupCode: e.target.value.toUpperCase()})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                placeholder="Məs: WP-A1"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>İxtisas:</label>
              <select
                value={formData.speciality}
                onChange={(e) => setFormData({...formData, speciality: e.target.value})}
                required
                style={{ width: '95%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              >
                <option value="">İxtisas seçin</option>
                {specialities.map((spec) => (
                  <option key={spec._id} value={spec._id}>
                    {spec.specialityName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Şöbə:</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                required
                style={{ width: '95%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              >
                <option value="">Şöbə seçin</option>
                {departments.map((dep) => (
                  <option key={dep._id} value={dep._id}>
                    {dep.departmentName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Maksimum Tələbə Sayı:</label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.maxStudents}
                onChange={(e) => setFormData({...formData, maxStudents: parseInt(e.target.value) || 30})}
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Status:</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                style={{ width: '95%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              >
                <option value="active">Aktiv</option>
                <option value="completed">Tamamlanıb</option>
                <option value="suspended">Dayandırılıb</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Başlama Tarixi:</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Bitmə Tarixi:</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                required
                style={{ width: '90%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
          </div>
          <div style={{ gridColumn: 'span 2', marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Açıqlama:</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              style={{ width: '95%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              placeholder="Qrup haqqında əlavə məlumat..."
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
              {loading ? 'Gözləyin...' : (editingGroup ? 'Yenilə' : 'Əlavə Et')}
            </button>
            {editingGroup && (
              <button
                onClick={() => {
                  resetForm();
                  setActiveTab('all');
                }}
                disabled={loading}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: loading ? 'not-allowed' : 'pointer',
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
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Qrup adına görə axtarış:</label>
              <input
                type="text"
                placeholder="Qrup adı daxil edin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '200px' }}
              />
            </div>
            <div style={{ alignSelf: 'flex-end' }}>
              <span style={{ color: '#666', fontSize: '14px' }}>
                Cəmi {filteredGroups.length} qrup tapıldı
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid #ddd', borderRadius: '8px' }}>
            <table style={{ width: '100%', minWidth: '800px', borderCollapse: 'collapse', backgroundColor: 'white' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Qrup Adı</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Kod</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>İxtisas</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Şöbə</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Tələbələr</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {filteredGroups.map((group, index) => (
                  <tr 
                    key={group._id || index} 
                    onClick={() => handleRowClick(group)}
                    style={{ 
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer',
                      ':hover': {
                        backgroundColor: '#f8f9fa'
                      }
                    }}
                  >
                    <td style={{ padding: '12px' }}>{group.name}</td>
                    <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>{group.groupCode}</td>
                    <td style={{ padding: '12px' }}>{group.speciality?.specialityName || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{group.department?.departmentName || 'N/A'}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{ 
                        color: (group.students?.length || 0) >= group.maxStudents ? '#dc3545' : '#28a745',
                        fontWeight: 'bold'
                      }}>
                        {group.students?.length || 0}/{group.maxStudents}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        fontSize: '12px', 
                        backgroundColor: getStatusColor(group.status), 
                        color: 'white',
                        fontWeight: 'bold'
                      }}>
                        {getStatusText(group.status)}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(group);
                          }}
                          style={{
                            padding: '5px 8px',
                            backgroundColor: '#ffc107',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                          title="Düzəliş et"
                        >
                          Düzəliş
                        </button>
                        <button
                          onClick={(e) => openManageModal(group, 'students', e)}
                          style={{
                            padding: '5px 8px',
                            backgroundColor: '#17a2b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                          title="Tələbələri idarə et"
                        >
                          Tələbələr
                        </button>
                        <button
                          onClick={(e) => openManageModal(group, 'teachers', e)}
                          style={{
                            padding: '5px 8px',
                            backgroundColor: '#6f42c1',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                          title="Müəllimləri idarə et"
                        >
                          Müəllimlər
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteGroup(group._id);
                          }}
                          style={{
                            padding: '5px 8px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                          title="Qrupu sil"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredGroups.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      {searchName ? 'Axtarış kriteriyasına uyğun qrup tapılmadı' : 'Heç bir qrup yoxdur'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Qrup Məlumatları Modal */}
      {showModal && modalGroup && (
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
            maxWidth: '700px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              {modalGroup.name} - Məlumatlar
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Qrup Adı:</strong>
                <span>{modalGroup.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Qrup Kodu:</strong>
                <span style={{ fontWeight: 'bold', color: '#007bff' }}>{modalGroup.groupCode}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>İxtisas:</strong>
                <span>{modalGroup.speciality?.specialityName || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Şöbə:</strong>
                <span>{modalGroup.department?.departmentName || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Tələbə sayı:</strong>
                <span style={{ 
                  color: (modalGroup.students?.length || 0) >= modalGroup.maxStudents ? '#dc3545' : '#28a745',
                  fontWeight: 'bold'
                }}>
                  {modalGroup.students?.length || 0}/{modalGroup.maxStudents}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Müəllim sayı:</strong>
                <span style={{ fontWeight: 'bold' }}>{modalGroup.teachers?.length || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Status:</strong>
                <span style={{ 
                  padding: '4px 8px', 
                  borderRadius: '12px', 
                  fontSize: '12px', 
                  backgroundColor: getStatusColor(modalGroup.status), 
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  {getStatusText(modalGroup.status)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Başlama tarixi:</strong>
                <span>{modalGroup.startDate ? new Date(modalGroup.startDate).toLocaleDateString('az-AZ') : 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Bitmə tarixi:</strong>
                <span>{modalGroup.endDate ? new Date(modalGroup.endDate).toLocaleDateString('az-AZ') : 'N/A'}</span>
              </div>
              {modalGroup.description && (
                <div style={{ padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                  <strong>Açıqlama:</strong>
                  <p style={{ margin: '5px 0 0 0' }}>{modalGroup.description}</p>
                </div>
              )}

              {/* Tələbələrin siyahısı */}
              {modalGroup.students && modalGroup.students.length > 0 && (
                <div style={{ padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '5px' }}>
                  <strong>Tələbələr:</strong>
                  <div style={{ marginTop: '8px' }}>
                    {modalGroup.students.map((student, idx) => (
                      <div key={student._id || idx} style={{ 
                        padding: '4px 0', 
                        borderBottom: idx < modalGroup.students.length - 1 ? '1px solid #ddd' : 'none' 
                      }}>
                        {student.name} {student.surname}
                        {student.phone && <span style={{ color: '#666' }}> - {student.phone}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Müəllimlərin siyahısı */}
              {modalGroup.teachers && modalGroup.teachers.length > 0 && (
                <div style={{ padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '5px' }}>
                  <strong>Müəllimlər:</strong>
                  <div style={{ marginTop: '8px' }}>
                    {modalGroup.teachers.map((teacher, idx) => (
                      <div key={teacher._id || idx} style={{ 
                        padding: '4px 0', 
                        borderBottom: idx < modalGroup.teachers.length - 1 ? '1px solid #ddd' : 'none' 
                      }}>
                        {teacher.name} {teacher.surname}
                        {teacher.speciality && <span style={{ color: '#666' }}> - {teacher.speciality}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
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

      {/* Tələbə/Müəllim İdarəetmə Modal */}
      {showManageModal && modalGroup && (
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
            maxWidth: '900px',
            width: '95%',
            maxHeight: '85vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              {modalGroup.name} - {manageType === 'students' ? 'Tələbə' : 'Müəllim'} İdarəetmə
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '20px' }}>
              {/* Mövcud elementlər */}
              <div>
                <h3 style={{ marginBottom: '15px', color: '#333', textAlign: 'center' }}>
                  Qrupdakı {manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} ({getCurrentItems().length})
                </h3>
                <div style={{ 
                  border: '2px solid #17a2b8', 
                  borderRadius: '8px', 
                  maxHeight: '350px', 
                  overflowY: 'auto',
                  padding: '15px',
                  backgroundColor: '#f8fdff'
                }}>
                  {getCurrentItems().length === 0 ? (
                    <p style={{ color: '#666', textAlign: 'center', fontStyle: 'italic' }}>
                      Heç bir {manageType === 'students' ? 'tələbə' : 'müəllim'} yoxdur
                    </p>
                  ) : (
                    getCurrentItems().map((item) => (
                      <div key={item._id} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        padding: '10px', 
                        marginBottom: '8px',
                        borderRadius: '5px',
                        border: '1px solid #ddd',
                        backgroundColor: selectedItems.includes(item._id) ? '#cce7ff' : 'white',
                        cursor: 'pointer'
                      }}
                      onClick={() => toggleItemSelection(item._id)}
                      >
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item._id)}
                          onChange={() => toggleItemSelection(item._id)}
                          style={{ marginRight: '12px' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 'bold' }}>
                            {item.name} {item.surname}
                          </div>
                          {item.phone && (
                            <div style={{ color: '#666', fontSize: '12px' }}>
                              📞 {item.phone}
                            </div>
                          )}
                          {item.speciality && (
                            <div style={{ color: '#666', fontSize: '12px' }}>
                              🎯 {item.speciality}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {getCurrentItems().length > 0 && (
                  <button
                    onClick={() => handleManageSubmit('remove')}
                    disabled={selectedItems.length === 0 || loading}
                    style={{
                      marginTop: '15px',
                      padding: '10px 16px',
                      backgroundColor: selectedItems.length === 0 || loading ? '#ccc' : '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: selectedItems.length === 0 || loading ? 'not-allowed' : 'pointer',
                      width: '100%',
                      fontWeight: 'bold'
                    }}
                  >
                    {loading ? 'Gözləyin...' : `Seçilmiş elementləri çıxar (${selectedItems.length})`}
                  </button>
                )}
              </div>

              {/* Əlavə edilə bilən elementlər */}
              <div>
                <h3 style={{ marginBottom: '15px', color: '#333', textAlign: 'center' }}>
                  Əlavə edilə bilən {manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} ({getAvailableItems().length})
                </h3>
                <div style={{ 
                  border: '2px solid #28a745', 
                  borderRadius: '8px', 
                  maxHeight: '350px', 
                  overflowY: 'auto',
                  padding: '15px',
                  backgroundColor: '#f8fff8'
                }}>
                  {getAvailableItems().length === 0 ? (
                    <p style={{ color: '#666', textAlign: 'center', fontStyle: 'italic' }}>
                      Bütün {manageType === 'students' ? 'tələbələr' : 'müəllimlər'} artıq əlavə edilib
                    </p>
                  ) : (
                    getAvailableItems().map((item) => (
                      <div key={item._id} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        padding: '10px', 
                        marginBottom: '8px',
                        borderRadius: '5px',
                        border: '1px solid #ddd',
                        backgroundColor: selectedItems.includes(item._id) ? '#d4edda' : 'white',
                        cursor: 'pointer'
                      }}
                      onClick={() => toggleItemSelection(item._id)}
                      >
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item._id)}
                          onChange={() => toggleItemSelection(item._id)}
                          style={{ marginRight: '12px' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 'bold' }}>
                            {item.name} {item.surname}
                          </div>
                          {item.phone && (
                            <div style={{ color: '#666', fontSize: '12px' }}>
                              📞 {item.phone}
                            </div>
                          )}
                          {item.speciality && (
                            <div style={{ color: '#666', fontSize: '12px' }}>
                              🎯 {item.speciality}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {getAvailableItems().length > 0 && (
                  <button
                    onClick={() => handleManageSubmit('add')}
                    disabled={selectedItems.length === 0 || loading}
                    style={{
                      marginTop: '15px',
                      padding: '10px 16px',
                      backgroundColor: selectedItems.length === 0 || loading ? '#ccc' : '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: selectedItems.length === 0 || loading ? 'not-allowed' : 'pointer',
                      width: '100%',
                      fontWeight: 'bold'
                    }}
                  >
                    {loading ? 'Gözləyin...' : `Seçilmiş elementləri əlavə et (${selectedItems.length})`}
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '25px' }}>
              <button
                onClick={() => setSelectedItems([])}
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#ffc107',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Seçimi təmizlə
              </button>
              <button
                onClick={() => {
                  setShowManageModal(false);
                  setSelectedItems([]);
                }}
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Bağla
              </button>
            </div>

            {/* Seçilmiş elementlərin sayını göstər */}
            {selectedItems.length > 0 && (
              <div style={{ 
                textAlign: 'center', 
                marginTop: '15px', 
                padding: '8px', 
                backgroundColor: '#fff3cd', 
                borderRadius: '5px',
                border: '1px solid #ffeaa7'
              }}>
                <strong>{selectedItems.length} element seçildi</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}