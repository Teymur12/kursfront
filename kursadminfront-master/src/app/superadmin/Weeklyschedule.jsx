import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, MapPin, Plus, Edit, Trash2, Eye, User, ChevronLeft, ChevronRight } from 'lucide-react';

const ScheduleManagementSystem = () => {
  const [selectedRoom, setSelectedRoom] = useState('');
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);

  // Token - Real tətbiqdə localStorage-dən alınacaq
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4OTc5MTRkYjI0Y2FhYjY5ZjVkOWE1MiIsImlhdCI6MTc1NTExNDE5NSwiZXhwIjoxNzU1NzE4OTk1fQ.APxMsQEvw7XuFfZRywNrKh3pnXE8l-CRvWgvlPEndfo";

  const API_BASE = "http://localhost:5000/api";

  const weekDays = ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'];

  // Generate time slots from 9:00 to 21:00 with 30-minute intervals
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 21; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 21) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Get Monday of current week
  const getMondayOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  // Generate week days with dates
  const generateWeekDays = () => {
    const monday = getMondayOfWeek(currentWeek);
    const days = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      days.push({
        name: weekDays[i],
        date: date.toLocaleDateString('az-AZ'),
        fullDate: date.toISOString().split('T')[0]
      });
    }
    return days;
  };

  const weekDaysWithDates = generateWeekDays();

  // Fetch rooms, teachers, groups
  const fetchBasicData = async () => {
    try {
      const [roomsRes, teachersRes, groupsRes] = await Promise.all([
        fetch(`${API_BASE}/room/${token}`),
        fetch(`${API_BASE}/teacher/${token}`),
        fetch(`${API_BASE}/group/all/${token}`)
      ]);

      if (roomsRes.ok) {
        const roomsData = await roomsRes.json();
        setRooms(roomsData.rooms || []);  
      }

      if (teachersRes.ok) {
        const teachersData = await teachersRes.json();
        setTeachers(teachersData.data || []);
      }

      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData.data || []);
      }
    } catch (error) {
      console.error('Error fetching basic data:', error);
      alert('Əsas məlumatlar yüklənmədi');
    }
  };

  // Fetch room schedule
  const fetchRoomSchedule = async () => {
    if (!selectedRoom) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/schedule/room/${token}/${selectedRoom}`);
      const data = await response.json();
      
      if (data.success) {
        setSchedules(data.weeklySchedule || {});
      } else {
        alert(data.message);
        setSchedules({});
      }
    } catch (error) {
      console.error('Error fetching room schedule:', error);
      alert('Otaq cədvəli yüklənmədi');
      setSchedules({});
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBasicData();
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      fetchRoomSchedule();
    }
  }, [selectedRoom, currentWeek]);

  // Convert backend schedule to time slot format
  const getScheduleForSlot = (dayName, timeSlot) => {
    const daySchedules = schedules[dayName] || [];
    return daySchedules.find(schedule => {
      const startTime = schedule.startTime;
      const endTime = schedule.endTime;
      return timeSlot >= startTime && timeSlot < endTime;
    });
  };

  // Handle slot selection
  const handleSlotSelect = (dayIndex, timeSlot, isChecked) => {
    const slotKey = `${dayIndex}-${timeSlot}`;
    
    if (isChecked) {
      setSelectedSlots([...selectedSlots, slotKey]);
    } else {
      setSelectedSlots(selectedSlots.filter(slot => slot !== slotKey));
    }
  };

  // Check if slot is occupied
  const isSlotOccupied = (dayName, timeSlot) => {
    return getScheduleForSlot(dayName, timeSlot) !== undefined;
  };

  // Form Submit
  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const url = editingItem 
        ? `${API_BASE}/schedule/update/${token}/${editingItem._id}`
        : `${API_BASE}/schedule/create/${token}`;
      
      const method = editingItem ? 'PUT' : 'POST';
      
      // Add selected room to form data
      const submitData = {
        ...formData,
        room: selectedRoom
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      const data = await response.json();
      
      if (data.success) {
        alert(editingItem ? 'Cədvəl uğurla yeniləndi' : 'Cədvəl uğurla yaradıldı');
        fetchRoomSchedule();
        setShowCreateForm(false);
        setEditingItem(null);
        setSelectedSlots([]);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Xəta baş verdi');
    }
    setLoading(false);
  };

  // Delete Schedule
  const deleteSchedule = async (id) => {
    if (!confirm('Bu cədvəli silmək istədiyinizə əminsiniz?')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/schedule/delete/${token}/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Cədvəl uğurla silindi');
        fetchRoomSchedule();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Silmə zamanı xəta baş verdi');
    }
    setLoading(false);
  };

  // Schedule Form Component
  const ScheduleForm = ({ onSubmit, initialData, onCancel }) => {
    const [formData, setFormData] = useState({
      group: initialData?.group?._id || '',
      teacher: initialData?.teacher?._id || '',
      dayOfWeek: '',
      startTime: '',
      endTime: '',
      note: initialData?.note || ''
    });

    const handleFormSubmit = () => {
      if (!formData.group || !formData.teacher || !formData.dayOfWeek || !formData.startTime || !formData.endTime) {
        alert('Bütün sahələr doldurulmalıdır');
        return;
      }
      onSubmit(formData);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-96 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">
            {initialData ? 'Cədvəl Redaktə Et' : 'Yeni Cədvəl Yarat'}
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Qrup</label>
              <select
                value={formData.group}
                onChange={(e) => setFormData({...formData, group: e.target.value})}
                className="w-full p-2 border rounded"
              >
                <option value="">Qrup seçin</option>
                {groups.map(group => (
                  <option key={group._id} value={group._id}>
                    {group.name} ({group.groupCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Müəllim</label>
              <select
                value={formData.teacher}
                onChange={(e) => setFormData({...formData, teacher: e.target.value})}
                className="w-full p-2 border rounded"
              >
                <option value="">Müəllim seçin</option>
                {teachers.map(teacher => (
                  <option key={teacher._id} value={teacher._id}>
                    {teacher.name} {teacher.surname}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Həftənin günü</label>
              <select
                value={formData.dayOfWeek}
                onChange={(e) => setFormData({...formData, dayOfWeek: e.target.value})}
                className="w-full p-2 border rounded"
              >
                <option value="">Gün seçin</option>
                {weekDays.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium mb-1">Başlama vaxtı</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bitiş vaxtı</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                  className="w-full p-2 border rounded"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Qeyd</label>
              <textarea
                value={formData.note}
                onChange={(e) => setFormData({...formData, note: e.target.value})}
                className="w-full p-2 border rounded"
                rows="2"
                maxLength="300"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleFormSubmit}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Yüklənir...' : (initialData ? 'Yenilə' : 'Yarat')}
              </button>
              <button
                onClick={onCancel}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
              >
                Ləğv et
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // If no room selected, show room selection
  if (!selectedRoom) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <h1 className="text-2xl font-bold text-gray-900">Otaq Cədvəl İdarəetmə Sistemi</h1>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">SuperAdmin Panel</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <MapPin className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Otaq Seçin</h2>
            <p className="text-gray-600 mb-8">Cədvəl idarə etmək üçün əvvəlcə otaq seçin</p>
            
            <div className="max-w-md mx-auto">
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg"
              >
                <option value="">Otaq seçin</option>
                {rooms.map(room => (
                  <option key={room._id} value={room._id}>
                    {room.roomName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const selectedRoomInfo = rooms.find(room => room._id === selectedRoom);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedRoom('')}
                className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                ← Otaq dəyiş
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                {selectedRoomInfo?.roomName} - Həftəlik Cədvəl
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  const newWeek = new Date(currentWeek);
                  newWeek.setDate(currentWeek.getDate() - 7);
                  setCurrentWeek(newWeek);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                <ChevronLeft className="w-4 h-4" />
                Əvvəlki həftə
              </button>
              <span className="text-sm text-gray-600">
                {getMondayOfWeek(currentWeek).toLocaleDateString('az-AZ')} - {new Date(getMondayOfWeek(currentWeek).getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('az-AZ')}
              </span>
              <button
                onClick={() => {
                  const newWeek = new Date(currentWeek);
                  newWeek.setDate(currentWeek.getDate() + 7);
                  setCurrentWeek(newWeek);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Növbəti həftə
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Dərs Cədvəli
              </h2>
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Yeni Dərs
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-500">Yüklənir...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border px-3 py-2 text-left text-sm font-medium text-gray-700 w-20">Saat</th>
                    {weekDaysWithDates.map((day, index) => (
                      <th key={index} className="border px-3 py-2 text-center text-sm font-medium text-gray-700 w-32">
                        <div>
                          <div className="font-semibold">{day.name}</div>
                          <div className="text-xs text-gray-500">{day.date}</div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((timeSlot, timeIndex) => (
                    <tr key={timeIndex} className="hover:bg-gray-50">
                      <td className="border px-3 py-2 text-sm font-medium text-gray-600 bg-gray-50">
                        {timeSlot}
                      </td>
                      {weekDaysWithDates.map((day, dayIndex) => {
                        const schedule = getScheduleForSlot(day.name, timeSlot);
                        const isOccupied = Boolean(schedule);
                        
                        return (
                          <td key={dayIndex} className="border px-2 py-2 text-xs h-16">
                            {isOccupied ? (
                              <div className="bg-blue-100 border border-blue-300 rounded p-1 h-full">
                                <div className="font-semibold text-blue-800">
                                  {schedule.group?.name} ({schedule.group?.groupCode})
                                </div>
                                <div className="text-blue-600">
                                  {schedule.teacher?.name} {schedule.teacher?.surname}
                                </div>
                                <div className="text-blue-500 text-xs">
                                  {schedule.startTime} - {schedule.endTime}
                                </div>
                                <div className="flex gap-1 mt-1">
                                  <button
                                    onClick={() => {
                                      setEditingItem(schedule);
                                      setShowCreateForm(true);
                                    }}
                                    className="text-blue-600 hover:text-blue-800"
                                    title="Redaktə et"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => deleteSchedule(schedule._id)}
                                    className="text-red-600 hover:text-red-800"
                                    title="Sil"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="h-full border-dashed border-2 border-gray-200 rounded opacity-50 hover:opacity-100 hover:border-blue-300">
                                {/* Boş slot */}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showCreateForm && (
        <ScheduleForm
          onSubmit={handleSubmit}
          initialData={editingItem}
          onCancel={() => {
            setShowCreateForm(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
};

export default ScheduleManagementSystem;