import React, { useState } from 'react'
import CalendarMonth from './CalendarMonth'
import ManageUnits from './ManageUnits'
import WorkingHours from './WorkingHours'
import NewReservation from './NewReservation'
import InteractiveMap from './InteractiveMap'

export default function App() {
  const [currentView, setCurrentView] = useState('calendar')
  const [isNewReservationOpen, setIsNewReservationOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* SIDEBAR LATERALE */}
      <aside style={{ width: '260px', background: '#064e3b', color: '#fff', display: 'flex', flexDirection: 'column', padding: '1.5rem', boxShadow: '4px 0 10px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: '0 0 0.25rem 0', color: '#fff' }}>Sky Stars Eco</h1>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0, color: '#34d399' }}>Glamping</h2>
          <span style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.7rem', fontWeight: 'bold', background: '#047857', padding: '0.2rem 0.5rem', borderRadius: '4px', letterSpacing: '0.5px', border: '1px solid #0f172a' }}>
            VISTA MANAGER
          </span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <button 
            onClick={() => setCurrentView('calendar')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', 
              background: currentView === 'calendar' ? '#059669' : '#047857', color: '#fff', 
              border: '1.5px solid #0f172a', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', textAlign: 'left',
              boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
            }}
          >
            📅 Calendar (Month)
          </button>

          <button 
            onClick={() => setCurrentView('working_hours')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', 
              background: currentView === 'working_hours' ? '#059669' : '#047857', color: '#fff', 
              border: '1.5px solid #0f172a', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', textAlign: 'left',
              boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
            }}
          >
            ⏱️ Hours & Salary
          </button>
          
          <button 
            onClick={() => setCurrentView('map')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', 
              background: currentView === 'map' ? '#059669' : '#047857', color: '#fff', 
              border: '1.5px solid #0f172a', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', textAlign: 'left',
              boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
            }}
          >
            🗺️ Interactive Map
          </button>
        </nav>

        <div>
          <button 
            onClick={() => window.location.reload()}
            style={{ 
              width: '100%', padding: '0.75rem', background: '#dc2626', color: '#fff', 
              border: '1.5px solid #0f172a', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
            }}
          >
            ← Esci (Torna Lobby)
          </button>
        </div>
      </aside>

      {/* CONTENUTO PRINCIPALE */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowX: 'auto' }}>
        
        {/* TOPBAR */}
        <header style={{ background: '#fff', padding: '1.25rem 2rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>
              {currentView === 'working_hours' ? 'Staff Hours & Salary' : currentView === 'map' ? 'Interactive Map' : currentView === 'units' ? 'Accommodation Units Management' : 'Glamping Management Dashboard'}
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              {currentView === 'working_hours' ? 'Attendance tracking, shift management & payroll calculation' : currentView === 'map' ? 'Resort layout and unit geographic overview' : currentView === 'units' ? 'Manage pricing and inventory' : 'Real-time service scheduling and unit status manager'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button 
              onClick={() => setCurrentView(currentView === 'units' ? 'calendar' : 'units')}
              style={{ 
                background: '#047857', color: '#fff', padding: '0.6rem 1.2rem', borderRadius: '8px', 
                border: '1.5px solid #0f172a', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}
            >
              ⚙️ {currentView === 'units' ? 'View Calendar' : 'Manage Units'}
            </button>

            <button 
              onClick={() => setIsNewReservationOpen(true)}
              style={{ 
                background: '#047857', color: '#fff', padding: '0.6rem 1.2rem', borderRadius: '8px', 
                border: '1.5px solid #0f172a', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}
            >
              + New Reservation
            </button>
          </div>
        </header>

        {/* VIEW CONTAINER */}
        <div style={{ padding: '2rem', flex: 1 }}>
          {currentView === 'calendar' && <CalendarMonth key={refreshKey} />}
          {currentView === 'units' && <ManageUnits />}
          {currentView === 'working_hours' && <WorkingHours />}
          {currentView === 'map' && <InteractiveMap key={refreshKey} />}
        </div>

      </main>

      {/* MODALE NUOVA PRENOTAZIONE */}
      {isNewReservationOpen && (
        <NewReservation 
          onClose={() => setIsNewReservationOpen(false)} 
          onSuccess={() => {
            setIsNewReservationOpen(false)
            setCurrentView('calendar')
            setRefreshKey(prev => prev + 1)
          }}
        />
      )}

    </div>
  )
}
