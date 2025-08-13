'use client'
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function RoomManagement() {
  const token = Cookies.get('token');
  const [activeTab, setActiveTab] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [editingRoom, setEditingRoom] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalRoom, setModalRoom] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
    });
    setEditingRoom(null);
  };

  const openEditForm = (room) => {
    setFormData({
      name: room.roomName,
    });
    setEditingRoom(room);
    setActiveTab('add');
  };

  const showRoomModal = (room, event) => {
    if (event) event.stopPropagation();
    setModalRoom(room);
    setShowModal(true);
  };

  // Fetch rooms from backend
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch(`https://kursadminbackend.onrender.com/api/room/${token}`);
        if (response.ok) {
          const data = await response.json();
          setRooms(data.rooms);
        } else {
          console.error('Otaqları çəkməkdə xəta baş verdi');
        }
      } catch (error) {
        console.error('Otaqları çəkməkdə xəta baş verdi:', error);
      }
    };

    fetchRooms();
  }, [token]);

  const filteredRooms = rooms.filter(room => {
    const nameMatch = room.roomName 
      ? room.roomName.toLowerCase().includes(searchName.toLowerCase())
      : false;
    return nameMatch;
  });

  const sortedRooms = filteredRooms.sort((a, b) => 
    (a.roomName || '').localeCompare(b.roomName || '')
  );

  const handleRowClick = (room) => {
    setModalRoom(room);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      alert('Otaq adını daxil edin!');
      return;
    }

    try {
      if (editingRoom) {
        // UPDATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/room/${token}/${editingRoom._id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ roomName: formData.name }),
        });

        if (response.ok) {
          const updatedRoom = await response.json();
          setRooms(rooms.map(room =>
            room._id === editingRoom._id 
              ? { ...room, roomName: updatedRoom.room?.roomName || formData.name } 
              : room
          ));
          alert('Otaq uğurla yeniləndi!');
        } else {
          const errorData = await response.json();
          alert(errorData.message || 'Otaq yenilənmədi!');
        }

      } else {
        // CREATE
        const response = await fetch(`https://kursadminbackend.onrender.com/api/room/${token}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ roomName: formData.name }),
        });

        if (response.ok) {
          const newRoomData = await response.json();
          
          // Server cavabında room nested obyektdir
          const actualRoom = newRoomData.room || newRoomData;
          
          const roomToAdd = {
            _id: actualRoom._id || actualRoom.id,
            roomName: actualRoom.roomName || formData.name,
            ...actualRoom
          };
          
          setRooms(prevRooms => [roomToAdd, ...prevRooms]);
          alert('Otaq uğurla əlavə olundu!');
        } else {
          const errorData = await response.json();
          alert(errorData.message || 'Otaq əlavə olunmadı!');
        }
      }
    } catch (error) {
      console.error('Sorğu zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }

    setActiveTab('all');
    resetForm();
  };

  const deleteRoom = async (id) => {
    if (!confirm('Bu otağı silmək istədiyinizə əminsiniz?')) return;

    try {
      const response = await fetch(`https://kursadminbackend.onrender.com/api/room/${token}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRooms(rooms.filter(room => room._id !== id));
        alert('Otaq uğurla silindi!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Otaq silinmədi!');
      }
    } catch (error) {
      console.error('Silinmə zamanı xəta:', error);
      alert('Xəta baş verdi!');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        Otaq İdarəetmə Sistemi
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
          Yeni Otaq Əlavə Et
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
          Bütün Otaqlar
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
            {editingRoom ? 'Otağı Yenilə' : 'Yeni Otaq Əlavə Et'}
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(1, 1fr)', 
            gap: '20px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Otağın adı:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  const capitalizedValue = value ? value.slice(0, 1).toUpperCase() + value.slice(1) : '';
                  setFormData({...formData, name: capitalizedValue});
                }}
                placeholder="Otaq adını daxil edin..."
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
              {editingRoom ? 'Yenilə' : 'Əlavə Et'}
            </button>
            {editingRoom && (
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
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Otaq adına görə axtarış:</label>
              <input
                type="text"
                placeholder="Otaq adı daxil edin..."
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
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold' }}>Otaq adı</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6', fontWeight: 'bold', width: '200px' }}>Əməllər</th>
                </tr>
              </thead>
              <tbody>
                {sortedRooms.map((room, index) => (
                  <tr 
                    key={room._id || room.id || index} 
                    onClick={() => handleRowClick(room)}
                    style={{ 
                      borderBottom: '1px solid #dee2e6',
                      cursor: 'pointer'
                    }}
                  >
                    <td style={{ padding: '12px', textAlign: 'center' }}>{room.roomName}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditForm(room);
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
                            deleteRoom(room._id);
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
                {sortedRooms.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                      Heç bir otaq tapılmadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && modalRoom && (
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
              Otaq Məlumatları
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Otaq adı:</strong>
                <span>{modalRoom.roomName}</span>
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