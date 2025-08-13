'use client'
import React, { useState, useEffect } from 'react';

export default function GroupManagement() {
  // Mock token since we can't use Cookies in artifacts
  const token = 'mock-token';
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
  const [manageType, setManageType] = useState(''); // 'students' or 'teachers'
  
  // Separate arrays for current and available items
  const [selectedCurrentItems, setSelectedCurrentItems] = useState([]); // For removal
  const [selectedAvailableItems, setSelectedAvailableItems] = useState([]); // For addition

  const [formData, setFormData] = useState({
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
      speciality: group.speciality?.specialityName || '',
      department: group.department?.departmentName || '',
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
    // Reset both selection arrays
    setSelectedCurrentItems([]);
    setSelectedAvailableItems([]);
    setShowManageModal(true);
  };

  // Initialize with mock data since we can't make real API calls in artifacts
  useEffect(() => {
    // Mock data
    const mockGroups = [
      {
        _id: '1',
        name: 'İnformatika Qrupu A',
        groupCode: 'INFO-A',
        speciality: { specialityName: 'İnformatika' },
        department: { departmentName: 'İT Şöbəsi' },
        maxStudents: 25,
        students: [
          { _id: 's1', name: 'Ali', surname: 'Məmmədov', phone: '+994501234567' },
          { _id: 's2', name: 'Ayşə', surname: 'Həsənova', phone: '+994501234568' }
        ],
        teachers: [
          { _id: 't1', name: 'Məhəmməd', surname: 'Əliyev', speciality: 'İnformatika' }
        ],
        status: 'active',
        startDate: '2024-01-15',
        endDate: '2024-12-15',
        description: 'İnformatika sahəsində əsas bilikləri əhatə edən kurs'
      },
      {
        _id: '2',
        name: 'Dizayn Qrupu B',
        groupCode: 'DES-B',
        speciality: { specialityName: 'Qrafik Dizayn' },
        department: { departmentName: 'Kreativ Şöbə' },
        maxStudents: 20,
        students: [
          { _id: 's3', name: 'Leyla', surname: 'Qasımova', phone: '+994501234569' }
        ],
        teachers: [],
        status: 'active',
        startDate: '2024-02-01',
        endDate: '2024-11-30',
        description: 'Qrafik dizayn və yaradıcılıq kursları'
      }
    ];

    const mockStudents = [
      { _id: 's1', name: 'Ali', surname: 'Məmmədov', phone: '+994501234567' },
      { _id: 's2', name: 'Ayşə', surname: 'Həsənova', phone: '+994501234568' },
      { _id: 's3', name: 'Leyla', surname: 'Qasımova', phone: '+994501234569' },
      { _id: 's4', name: 'Rəşad', surname: 'Babayev', phone: '+994501234570' },
      { _id: 's5', name: 'Günel', surname: 'Məhərrəmova', phone: '+994501234571' }
    ];

    const mockTeachers = [
      { _id: 't1', name: 'Məhəmməd', surname: 'Əliyev', speciality: 'İnformatika' },
      { _id: 't2', name: 'Sevil', surname: 'Rəhimova', speciality: 'Dizayn' },
      { _id: 't3', name: 'Elvin', surname: 'Nağıyev', speciality: 'Riyaziyyat' }
    ];

    const mockSpecialities = [
      { _id: 'sp1', specialityName: 'İnformatika' },
      { _id: 'sp2', specialityName: 'Qrafik Dizayn' },
      { _id: 'sp3', specialityName: 'Web Development' },
      { _id: 'sp4', specialityName: 'Mobil Tətbiqlər' }
    ];

    const mockDepartments = [
      { _id: 'd1', departmentName: 'İT Şöbəsi' },
      { _id: 'd2', departmentName: 'Kreativ Şöbə' },
      { _id: 'd3', departmentName: 'Biznes Şöbəsi' }
    ];

    setGroups(mockGroups);
    setStudents(mockStudents);
    setTeachers(mockTeachers);
    setSpecialities(mockSpecialities);
    setDepartments(mockDepartments);
  }, []);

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
    if (!formData.name || !formData.groupCode || !formData.speciality || !formData.department || !formData.startDate || !formData.endDate) {
      alert('Bütün tələb olunan sahələri doldurun!');
      return;
    }

    // Mock implementation since we can't make real API calls
    try {
      if (editingGroup) {
        // UPDATE
        const updatedGroup = {
          ...editingGroup,
          ...formData,
          speciality: { specialityName: formData.speciality },
          department: { departmentName: formData.department }
        };
        setGroups(groups.map(group =>
          group._id === editingGroup._id ? updatedGroup : group
        ));
        alert('Qrup uğurla yeniləndi!');
      } else {
        // CREATE
        const newGroup = {
          _id: Date.now().toString(),
          ...formData,
          speciality: { specialityName: formData.speciality },
          department: { departmentName: formData.department },
          students: [],
          teachers: []
        };
        setGroups(prevGroups => [newGroup, ...prevGroups]);
        alert('Qrup uğurla əlavə olundu!');
      }
    } catch (error) {
      console.error('Sorğu zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }

    setActiveTab('all');
    resetForm();
  };

  const deleteGroup = async (id) => {
    if (!confirm('Bu qrupu silmək istədiyinizə əminsiniz?')) return;

    try {
      setGroups(groups.filter(group => group._id !== id));
      alert('Qrup uğurla silindi!');
    } catch (error) {
      console.error('Silinmə zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }
  };

  const handleManageSubmit = async (action) => {
    const itemsToProcess = action === 'add' ? selectedAvailableItems : selectedCurrentItems;
    
    if (itemsToProcess.length === 0) {
      alert('Ən azı bir element seçin!');
      return;
    }

    try {
      // Mock implementation
      const updatedGroup = { ...modalGroup };
      
      if (manageType === 'students') {
        if (action === 'add') {
          const studentsToAdd = students.filter(s => itemsToProcess.includes(s._id));
          updatedGroup.students = [...(updatedGroup.students || []), ...studentsToAdd];
        } else {
          updatedGroup.students = updatedGroup.students.filter(s => !itemsToProcess.includes(s._id));
        }
      } else {
        if (action === 'add') {
          const teachersToAdd = teachers.filter(t => itemsToProcess.includes(t._id));
          updatedGroup.teachers = [...(updatedGroup.teachers || []), ...teachersToAdd];
        } else {
          updatedGroup.teachers = updatedGroup.teachers.filter(t => !itemsToProcess.includes(t._id));
        }
      }

      setGroups(groups.map(group =>
        group._id === modalGroup._id ? updatedGroup : group
      ));
      
      // Update modalGroup to reflect changes immediately
      setModalGroup(updatedGroup);
      
      alert(`${manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} uğurla ${action === 'add' ? 'əlavə edildi' : 'silindi'}!`);
      
      // Reset selections
      setSelectedCurrentItems([]);
      setSelectedAvailableItems([]);
    } catch (error) {
      console.error('Manage zamanı xəta:', error);
      alert('Xəta baş verdi!');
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
    if (manageType === 'students') {
      return students.filter(student => !modalGroup?.students?.some(gs => gs._id === student._id));
    } else {
      return teachers.filter(teacher => !modalGroup?.teachers?.some(gt => gt._id === teacher._id));
    }
  };

  // Mövcud elementləri əldə et
  const getCurrentItems = () => {
    if (manageType === 'students') {
      return modalGroup?.students || [];
    } else {
      return modalGroup?.teachers || [];
    }
  };

  // Toggle selection for current items (for removal)
  const toggleCurrentItemSelection = (itemId) => {
    setSelectedCurrentItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  // Toggle selection for available items (for addition)
  const toggleAvailableItemSelection = (itemId) => {
    setSelectedAvailableItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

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
                  <option key={spec._id} value={spec.specialityName}>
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
                  <option key={dep._id} value={dep.departmentName}>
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
                value={formData.maxStudents}
                onChange={(e) => setFormData({...formData, maxStudents: parseInt(e.target.value)})}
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
            />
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
              {editingGroup ? 'Yenilə' : 'Əlavə Et'}
            </button>
            {editingGroup && (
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
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Qrup adına görə axtarış:</label>
              <input
                type="text"
                placeholder="Qrup adı daxil edin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '200px' }}
              />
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
                      cursor: 'pointer'
                    }}
                  >
                    <td style={{ padding: '12px' }}>{group.name}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>{group.groupCode}</td>
                    <td style={{ padding: '12px' }}>{group.speciality?.specialityName || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{group.department?.departmentName || 'N/A'}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>{group.students?.length || 0}/{group.maxStudents}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        fontSize: '12px', 
                        backgroundColor: getStatusColor(group.status), 
                        color: 'white' 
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
                      Heç bir qrup tapılmadı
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
              Qrup Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Qrup Adı:</strong>
                <span>{modalGroup.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Qrup Kodu:</strong>
                <span>{modalGroup.groupCode}</span>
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
                <span>{modalGroup.students?.length || 0}/{modalGroup.maxStudents}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Müəllim sayı:</strong>
                <span>{modalGroup.teachers?.length || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Status:</strong>
                <span style={{ 
                  padding: '4px 8px', 
                  borderRadius: '12px', 
                  fontSize: '12px', 
                  backgroundColor: getStatusColor(modalGroup.status), 
                  color: 'white' 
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
            maxWidth: '800px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>
              {modalGroup.name} - {manageType === 'students' ? 'Tələbə' : 'Müəllim'} İdarəetmə
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              {/* Mövcud elementlər */}
              <div>
                <h3 style={{ marginBottom: '10px', color: '#333' }}>
                  Mövcud {manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} ({getCurrentItems().length})
                </h3>
                <div style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '5px', 
                  maxHeight: '300px', 
                  overflowY: 'auto',
                  padding: '10px'
                }}>
                  {getCurrentItems().length === 0 ? (
                    <p style={{ color: '#666', textAlign: 'center' }}>
                      Heç bir {manageType === 'students' ? 'tələbə' : 'müəllim'} yoxdur
                    </p>
                  ) : (
                    getCurrentItems().map((item) => (
                      <div key={item._id} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        padding: '8px', 
                        borderBottom: '1px solid #eee',
                        backgroundColor: selectedCurrentItems.includes(item._id) ? '#ffe6e6' : 'white'
                      }}>
                        <input
                          type="checkbox"
                          checked={selectedCurrentItems.includes(item._id)}
                          onChange={() => toggleCurrentItemSelection(item._id)}
                          style={{ marginRight: '10px' }}
                        />
                        <span>
                          {item.name} {item.surname}
                          {item.phone && <span style={{ color: '#666' }}> - {item.phone}</span>}
                          {item.speciality && <span style={{ color: '#666' }}> - {item.speciality}</span>}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                {getCurrentItems().length > 0 && (
                  <button
                    onClick={() => handleManageSubmit('remove')}
                    disabled={selectedCurrentItems.length === 0}
                    style={{
                      marginTop: '10px',
                      padding: '8px 16px',
                      backgroundColor: selectedCurrentItems.length === 0 ? '#ccc' : '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: selectedCurrentItems.length === 0 ? 'not-allowed' : 'pointer',
                      width: '100%'
                    }}
                  >
                    Seçilmiş elementləri sil ({selectedCurrentItems.length})
                  </button>
                )}
              </div>

              {/* Əlavə edilə bilən elementlər */}
              <div>
                <h3 style={{ marginBottom: '10px', color: '#333' }}>
                  Əlavə edilə bilən {manageType === 'students' ? 'Tələbələr' : 'Müəllimlər'} ({getAvailableItems().length})
                </h3>
                <div style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '5px', 
                  maxHeight: '300px', 
                  overflowY: 'auto',
                  padding: '10px'
                }}>
                  {getAvailableItems().length === 0 ? (
                    <p style={{ color: '#666', textAlign: 'center' }}>
                      Bütün {manageType === 'students' ? 'tələbələr' : 'müəllimlər'} artıq əlavə edilib
                    </p>
                  ) : (
                    getAvailableItems().map((item) => (
                      <div key={item._id} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        padding: '8px', 
                        borderBottom: '1px solid #eee',
                        backgroundColor: selectedAvailableItems.includes(item._id) ? '#e8f5e8' : 'white'
                      }}>
                        <input
                          type="checkbox"
                          checked={selectedAvailableItems.includes(item._id)}
                          onChange={() => toggleAvailableItemSelection(item._id)}
                          style={{ marginRight: '10px' }}
                        />
                        <span>
                          {item.name} {item.surname}
                          {item.phone && <span style={{ color: '#666' }}> - {item.phone}</span>}
                          {item.speciality && <span style={{ color: '#666' }}> - {item.speciality}</span>}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                {getAvailableItems().length > 0 && (
                  <button
                    onClick={() => handleManageSubmit('add')}
                    disabled={selectedAvailableItems.length === 0}
                    style={{
                      marginTop: '10px',
                      padding: '8px 16px',
                      backgroundColor: selectedAvailableItems.length === 0 ? '#ccc' : '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: selectedAvailableItems.length === 0 ? 'not-allowed' : 'pointer',
                      width: '100%'
                    }}
                  >
                    Seçilmiş elementləri əlavə et ({selectedAvailableItems.length})
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button
                onClick={() => {
                  setSelectedCurrentItems([]);
                  setSelectedAvailableItems([]);
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#ffc107',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Seçimi təmizlə
              </button>
              <button
                onClick={() => {
                  setShowManageModal(false);
                  setSelectedCurrentItems([]);
                  setSelectedAvailableItems([]);
                }}
                style={{
                  padding: '10px 20px',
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