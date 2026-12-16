import React from 'react'

export default function WorkingHours() {
  return (
    <div className="card" style={{ background: '#fff', padding: '3rem 2rem', borderRadius: '12px', border: '1.5px solid #0f172a', boxShadow: '0 3px 6px rgba(0,0,0,0.15)', textAlign: 'center', maxWidth: '700px', margin: '3rem auto' }}>
      <h3 style={{ marginTop: 0, color: '#0f172a', fontSize: '1.3rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        ⏱️ Hours & Salary Management
      </h3>
      <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '1rem', lineHeight: '1.5' }}>
        Section ready for staff registry, fingerprint/biometric attendance tracking (check-in/check-out) and automated payroll calculation (monthly salary or daily/call-based rates), fully integrated with the staff Google Sheets registry.
      </p>
    </div>
  )
}