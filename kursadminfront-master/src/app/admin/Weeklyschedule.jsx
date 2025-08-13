'use client'
import { useState, useEffect } from 'react';
import './weeklyschedule.css'

const ClockComponent = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [scheduleData, setScheduleData] = useState({});
  const [nonWorkingDays, setNonWorkingDays] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // API base URL və token - bu dəyərləri öz konfiqurasiyanıza görə dəyişin
  const API_BASE_URL = 'http://localhost:3001/api'; // Backend URL-ni dəyişin
  const AUTH_TOKEN = localStorage.getItem('authToken') || 'your-auth-token-here'; // Token-i localStorage-dan götür

  // Generate time slots from 9:00 to 21:00 with 30-minute intervals
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 21; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 21) { // Don't add 21:30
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

  // Generate week days
  const generateWeekDays = () => {
    const monday = getMondayOfWeek(currentWeek);
    const days = [];
    const dayNames = ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      days.push({
        name: dayNames[i],
        date: date.toLocaleDateString('az-AZ'),
        fullDate: date.toISOString().split('T')[0]
      });
    }
    return days;
  };

  const weekDays = generateWeekDays();

  // Format week start date for API
  const getWeekStartDate = () => {
    return getMondayOfWeek(currentWeek).toISOString().split('T')[0];
  };

  // Load schedule data from backend
  const loadScheduleData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const weekStartDate = getWeekStartDate();
      const response = await fetch(
        `${API_BASE_URL}/schedule/by-week/${AUTH_TOKEN}?weekStartDate=${weekStartDate}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Token yanlışdır və ya vaxtı bitib');
        } else if (response.status === 403) {
          throw new Error('Bu funksiya üçün icazəniz yoxdur');
        } else {
          throw new Error(`Server xətası: ${response.status}`);
        }
      }
      
      const data = await response.json();
      
      if (data.success) {
        const formattedData = {};
        const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        // Convert API data to component format
        dayNames.forEach((dayName, dayIndex) => {
          if (data.schedules[dayName] && Array.isArray(data.schedules[dayName])) {
            data.schedules[dayName].forEach(schedule => {
              const slotKey = `${dayIndex}-${schedule.timeSlot}`;
              formattedData[slotKey] = {
                isScheduled: true,
                teacherName: `${schedule.teacher.name} ${schedule.teacher.surname} ${schedule.teacher.fathername}`,
                specialty: schedule.specialty?.specialityName || 'N/A', // Specialty name
                room: schedule.room?.roomName || 'N/A',
                department: schedule.department?.departmentName || 'N/A',
                scheduleId: schedule._id,
                dayIndex: schedule.dayIndex,
                timeSlot: schedule.timeSlot,
                weekStartDate: schedule.weekStartDate
              };
            });
          }
        });
        
        setScheduleData(formattedData);
      } else {
        throw new Error(data.message || 'Cədvəl yüklənə bilmədi');
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
      setError(error.message);
      // Əgər token problemi varsa, localStorage-dan sil
      if (error.message.includes('Token') || error.message.includes('icazə')) {
        localStorage.removeItem('authToken');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Create new schedule
  const createSchedule = async (dayIndex, timeSlot, scheduleDetails) => {
    try {
      const weekStartDate = getWeekStartDate();
      const response = await fetch(
        `${API_BASE_URL}/schedule/${AUTH_TOKEN}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            weekStartDate: weekStartDate,
            slots: [{
              dayIndex: dayIndex,
              timeSlot: timeSlot,
              teacher: scheduleDetails.teacher, // "Ad Soyad Ata_adı" formatında
              specialty: scheduleDetails.specialty,
              department: scheduleDetails.department,
              room: scheduleDetails.room
            }]
          })
        }
      );

      const data = await response.json();
      
      if (data.success) {
        // Reload schedule data
        await loadScheduleData();
        return { success: true, message: 'Cədvəl uğurla yaradıldı' };
      } else {
        throw new Error(data.message || 'Cədvəl yaradıla bilmədi');
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // Update existing schedule
  const updateSchedule = async (dayIndex, timeSlot, scheduleDetails) => {
    try {
      const weekStartDate = getWeekStartDate();
      const response = await fetch(
        `${API_BASE_URL}/schedule/${AUTH_TOKEN}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            weekStartDate: weekStartDate,
            slots: [{
              dayIndex: dayIndex,
              timeSlot: timeSlot,
              teacher: scheduleDetails.teacher,
              specialty: scheduleDetails.specialty,
              department: scheduleDetails.department,
              room: scheduleDetails.room
            }]
          })
        }
      );

      const data = await response.json();
      
      if (data.success) {
        // Reload schedule data
        await loadScheduleData();
        return { success: true, message: 'Cədvəl uğurla yeniləndi' };
      } else {
        throw new Error(data.message || 'Cədvəl yenilənə bilmədi');
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // Delete schedule
  const deleteSchedule = async (dayIndex, timeSlot) => {
    try {
      const weekStartDate = getWeekStartDate();
      const response = await fetch(
        `${API_BASE_URL}/schedule/${AUTH_TOKEN}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            weekStartDate: weekStartDate,
            slots: [{
              dayIndex: dayIndex,
              timeSlot: timeSlot
            }]
          })
        }
      );

      const data = await response.json();
      
      if (data.success) {
        // Reload schedule data
        await loadScheduleData();
        return { success: true, message: 'Cədvəl uğurla silindi' };
      } else {
        throw new Error(data.message || 'Cədvəl silinə bilmədi');
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // Load schedule when week changes
  useEffect(() => {
    if (AUTH_TOKEN && AUTH_TOKEN !== 'your-auth-token-here') {
      loadScheduleData();
    } else {
      setError('Auth token tapılmadı. Zəhmət olmasa daxil olun.');
    }
  }, [currentWeek]);

  // Load non-working days
  useEffect(() => {
    const currentWeekKey = getMondayOfWeek(currentWeek).toISOString().split('T')[0];
    const storedHistory = localStorage.getItem('nonWorkingDaysHistory');

    if (storedHistory) {
      try {
        const parsedHistory = JSON.parse(storedHistory);
        if (parsedHistory[currentWeekKey]) {
          setNonWorkingDays(new Set(parsedHistory[currentWeekKey]));
        } else {
          setNonWorkingDays(new Set());
        }
      } catch (e) {
        console.error('Non-working days parse error:', e);
        setNonWorkingDays(new Set());
      }
    } else {
      setNonWorkingDays(new Set());
    }
  }, [currentWeek]);

  // Check if slot is scheduled
  const isSlotScheduled = (dayIndex, timeSlot) => {
    const slotKey = `${dayIndex}-${timeSlot}`;
    return scheduleData[slotKey] && scheduleData[slotKey].isScheduled;
  };

  // Get schedule info for slot
  const getScheduleInfo = (dayIndex, timeSlot) => {
    const slotKey = `${dayIndex}-${timeSlot}`;
    return scheduleData[slotKey];
  };

  // Handle cell click
  const handleCellClick = (dayIndex, timeSlot) => {
    if (nonWorkingDays.has(dayIndex)) return;
    
    const scheduleInfo = getScheduleInfo(dayIndex, timeSlot);
    if (scheduleInfo) {
      // Mövcud cədvəl var - redaktə et və ya sil
      const action = prompt(`Bu slot üçün cədvəl mövcuddur:\n${scheduleInfo.teacherName}\n${scheduleInfo.specialty}\n${scheduleInfo.room} - ${scheduleInfo.department}\n\nNə etmək istəyirsiniz?\n1 - Redaktə et\n2 - Sil\n3 - Ləğv et`);
      
      if (action === '2') {
        // Sil
        const confirmDelete = confirm('Bu cədvəli silmək istədiyinizdən əminsiniz?');
        if (confirmDelete) {
          deleteSchedule(dayIndex, timeSlot).then(result => {
            if (result.success) {
              alert(result.message);
            } else {
              alert('Xəta: ' + result.message);
            }
          });
        }
      } else if (action === '1') {
        // Redaktə et - sadə prompt ilə (real tətbiqdə modal istifadə edin)
        const teacher = prompt('Müəllim (Ad Soyad Ata_adı):', scheduleInfo.teacherName);
        const specialty = prompt('İxtisas:', scheduleInfo.specialty);
        const department = prompt('Kafedra:', scheduleInfo.department);
        const room = prompt('Otaq:', scheduleInfo.room);
        
        if (teacher && specialty && department && room) {
          updateSchedule(dayIndex, timeSlot, { teacher, specialty, department, room }).then(result => {
            if (result.success) {
              alert(result.message);
            } else {
              alert('Xəta: ' + result.message);
            }
          });
        }
      }
    } else {
      // Yeni cədvəl əlavə et
      const teacher = prompt('Müəllim (Ad Soyad Ata_adı):');
      const specialty = prompt('İxtisas:');
      const department = prompt('Kafedra:');
      const room = prompt('Otaq:');
      
      if (teacher && specialty && department && room) {
        createSchedule(dayIndex, timeSlot, { teacher, specialty, department, room }).then(result => {
          if (result.success) {
            alert(result.message);
          } else {
            alert('Xəta: ' + result.message);
          }
        });
      }
    }
  };

  // Navigate to previous week
  const goToPreviousWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() - 7);
    setCurrentWeek(newWeek);
  };

  // Navigate to next week
  const goToNextWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + 7);
    setCurrentWeek(newWeek);
  };

  return (
    <div className="clock-container">
      <div className="header">
        <button 
          className="nav-button"
          onClick={goToPreviousWeek}
          disabled={isLoading}
        >
          ← Əvvəlki həftə
        </button>
        
        <div className="header-center">
          <h2>Həftəlik Cədvəl</h2>
          <div className="week-info">
            {getWeekStartDate()} həftəsi
          </div>
        </div>
        
        <button 
          className="nav-button"
          onClick={goToNextWeek}
          disabled={isLoading}
        >
          Növbəti həftə →
        </button>
      </div>

      {error && (
        <div className="error-message" style={{
          backgroundColor: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          padding: '10px',
          margin: '10px 0',
          color: '#c33',
          textAlign: 'center'
        }}>
          <strong>Xəta:</strong> {error}
          {!error.includes('token') && (
            <button 
              onClick={loadScheduleData}
              style={{
                marginLeft: '10px',
                padding: '5px 10px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
            >
              Yenidən yüklə
            </button>
          )}
        </div>
      )}

      {isLoading && (
        <div className="loading-message" style={{
          textAlign: 'center',
          padding: '20px',
          color: '#666'
        }}>
          <div>Yüklənir...</div>
          <div style={{ fontSize: '12px', marginTop: '5px' }}>
            {getWeekStartDate()} həftəsi üçün cədvəl məlumatları alınır
          </div>
        </div>
      )}

      <table className="schedule-table" style={{cursor:'pointer'}}>
        <thead>
          <tr>
            <th>Saat</th>
            {weekDays.map((day, index) => (
              <th key={index} className={nonWorkingDays.has(index) ? 'non-working-day' : ''}>
                <div className="day-header">
                  <div>{day.name}</div>
                  <div className="date">{day.date}</div>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timeSlots.map((timeSlot, timeIndex) => (
            <tr key={timeIndex}>
              <td className="time-slot">{timeSlot}</td>
              {weekDays.map((day, dayIndex) => {
                const isScheduled = isSlotScheduled(dayIndex, timeSlot);
                const scheduleInfo = getScheduleInfo(dayIndex, timeSlot);
                const isNonWorking = nonWorkingDays.has(dayIndex);
                
                return (
                  <td 
                    key={dayIndex} 
                    className={`schedule-cell ${isNonWorking ? 'non-working-day' : ''} ${isScheduled ? 'scheduled' : ''}`}
                    onClick={() => handleCellClick(dayIndex, timeSlot)}
                    style={{
                      cursor: isNonWorking ? 'default' : 'pointer',
                      position: 'relative'
                    }}
                    title={isScheduled ? 
                      `${scheduleInfo.teacherName}\n${scheduleInfo.specialty}\n${scheduleInfo.room} - ${scheduleInfo.department}` : 
                      (isNonWorking ? 'Qeyri-iş günü' : 'Yeni dərs əlavə etmək üçün klikləyin')
                    }
                  >
                    {!isNonWorking && (
                      <>
                        {isScheduled ? (
                          <div className="schedule-info">
                            <div className="teacher-name">{scheduleInfo.teacherName}</div>
                            <div className="specialty">{scheduleInfo.specialty}</div>
                            <div className="room-info">
                              {scheduleInfo.room} - {scheduleInfo.department}
                            </div>
                          </div>
                        ) : (
                          <div className="empty-slot" style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: 0.3,
                            fontSize: '12px'
                          }}>
                            +
                          </div>
                        )}
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="schedule-summary" style={{
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '5px',
        fontSize: '14px'
      }}>
        <strong>Bu həftə ümumilikdə:</strong> {Object.keys(scheduleData).length} dərs planlaşdırılıb
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
          • Boş slota klik edərək yeni dərs əlavə edə bilərsiniz<br/>
          • Dolu slota klik edərək mövcud dərsi redaktə və ya silə bilərsiniz
        </div>
      </div>
    </div>
  );
};

export default ClockComponent;