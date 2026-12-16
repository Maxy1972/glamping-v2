import React, { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function CalendarMonth() {
  const [reservations, setReservations] = useState([])
  const [units, setUnits] = useState([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [editingReservation, setEditingReservation] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const { data: resData, error: resError } = await supabase.from('reservation').select('*')
      if (resError) throw resError
      setReservations(resData || [])

      const { data: unitData, error: unitError } = await supabase.from('units').select('*').order('name', { ascending: true })
      if (!unitError && unitData && unitData.length > 0) {
        setUnits(unitData)
      }
    } catch (err) {
      console.error('Error fetching data:', err.message)
    }
  }

  const calculateEditPriceAndNights = (unitId, checkIn, checkOut, unitsList) => {
    const list = unitsList || units
    const selectedUnit = list.find(u => String(u.id) === String(unitId))
    if (!selectedUnit) return { price: 0, nights: 1, unitPrice: 0 }

    const unitPrice = Number(selectedUnit.price) || 0

    if (!checkIn || !checkOut) {
      return { price: unitPrice, nights: 1, unitPrice }
    }

    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = end - start
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    const nights = diffDays > 0 ? diffDays : 1
    return { price: nights * unitPrice, nights, unitPrice }
  }

  async function handleUpdate(e) {
    e.preventDefault()
    try {
      if (editingReservation.check_out <= editingReservation.check_in) {
        alert('Error: Check-out date must be after check-in date.')
        return
      }

      const { data: existingRes, error: fetchErr } = await supabase
        .from('reservation')
        .select('*')
        .eq('unit_id', String(editingReservation.unit_id))

      if (fetchErr) throw fetchErr

      // LOGICA CORRETTA CHECK-IN / CHECK-OUT STESSO GIORNO:
      // Due prenotazioni si sovrappongono solo se l'intervallo si incrocia strettamente.
      // Se il check-in coincide con il check-out precedente, non c'è conflitto.
      const hasConflict = (existingRes || []).some(res => {
        if (res.id === editingReservation.id) return false
        return editingReservation.check_in < res.check_out && editingReservation.check_out > res.check_in
      })

      if (hasConflict) {
        alert('⚠️ Warning: The modified dates overlap with another existing reservation for this unit!')
        return
      }

      const editCalc = calculateEditPriceAndNights(editingReservation.unit_id, editingReservation.check_in, editingReservation.check_out, units)

      const { error } = await supabase
        .from('reservation')
        .update({
          guest_name: editingReservation.guest_name,
          unit_id: String(editingReservation.unit_id),
          check_in: editingReservation.check_in,
          check_out: editingReservation.check_out,
          guests_count: Number(editingReservation.guests_count),
          total_price: Number(editCalc.price)
        })
        .eq('id', editingReservation.id)

      if (error) throw error
      setEditingReservation(null)
      fetchData()
    } catch (err) {
      alert('Error updating reservation: ' + err.message)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this reservation?')) return
    try {
      const { error } = await supabase.from('reservation').delete().eq('id', id)
      if (error) throw error
      setEditingReservation(null)
      fetchData()
    } catch (err) {
      alert('Error deleting reservation: ' + err.message)
    }
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const totalDays = new Date(year, month + 1, 0).getDate()
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1)

  const monthNames = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ]

  const reservationColors = [
    '#059669', // Emerald
    '#2563eb', // Blue
    '#d97706', // Amber
    '#7c3aed', // Purple
    '#dc2626', // Red
    '#db2777', // Pink
    '#0891b2'  // Cyan
  ]

  function getReservationColor(id) {
    const index = (Number(id) || 0) % reservationColors.length
    return reservationColors[index]
  }

  function formatEuDate(dateStr) {
    if (!dateStr) return ''
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }
    return dateStr
  }

  return (
    <div className="card">
      
      {/* MONTH HEADER & CONTROLS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#1e293b' }}>Monthly Schedule</h3>
        
        <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '0.2rem', border: '1px solid #cbd5e1' }}>
          <button 
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            style={{ background: 'transparent', border: 'none', padding: '0.3rem 0.6rem', cursor: 'pointer', fontWeight: 'bold', color: '#334155' }}
          >
            &lt;
          </button>
          <span style={{ padding: '0 0.75rem', fontWeight: '600', fontSize: '0.9rem', color: '#1e293b' }}>{monthNames[month]} {year}</span>
          <button 
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            style={{ background: 'transparent', border: 'none', padding: '0.3rem 0.6rem', cursor: 'pointer', fontWeight: 'bold', color: '#334155' }}
          >
            &gt;
          </button>
        </div>
      </div>

      {/* TIMELINE GRID */}
      <div style={{ width: '100%', overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `240px repeat(${totalDays}, minmax(38px, 1fr))`, minWidth: `${240 + (totalDays * 38)}px` }}>
          
          <div style={{ background: '#f8fafc', padding: '12px 14px', fontWeight: '800', borderBottom: '2px solid #e2e8f0', borderRight: '1px solid #e2e8f0', fontSize: '0.9rem', color: '#334155', display: 'flex', alignItems: 'center' }}>
            Units ({units.length})
          </div>

          {daysArray.map(day => (
            <div key={day} style={{ background: '#f8fafc', padding: '12px 2px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem', borderBottom: '2px solid #e2e8f0', borderRight: '1px solid #f1f5f9', color: '#1e293b' }}>
              {day}
            </div>
          ))}

          {units.map((unit) => {
            const unitReservations = reservations.filter(res => {
              if (!res.check_in || !res.check_out) return false
              const resUnitId = String(res.unit_id || '').trim()
              const unitIdStr = String(unit.id).trim()
              const unitName = String(unit.name || '').toLowerCase().trim()
              const resUnitStr = String(res.unit_id || '').toLowerCase().trim()

              const matchesUnit = (resUnitId === unitIdStr) || (resUnitStr === unitName)

              const monthStartStr = `${year}-${String(month + 1).padStart(2, '0')}-01`
              const monthEndStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(totalDays).padStart(2, '0')}`
              
              return matchesUnit && res.check_in <= monthEndStr && res.check_out >= monthStartStr
            })

            return (
              <React.Fragment key={unit.id}>
                <div style={{ padding: '12px 14px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#059669', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{unit.type}</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>{unit.name}</span>
                </div>

                {daysArray.map(day => {
                  const formattedMonth = String(month + 1).padStart(2, '0')
                  const formattedDay = String(day).padStart(2, '0')
                  const cellDateStr = `${year}-${formattedMonth}-${formattedDay}`

                  const reservation = unitReservations.find(res => {
                    if (!res.check_in || !res.check_out) return false
                    if (cellDateStr === res.check_in) return true
                    if (day === 1 && res.check_in < cellDateStr && res.check_out > cellDateStr) return true
                    return false
                  })

                  const isStartOfDay = reservation && (cellDateStr === reservation.check_in || day === 1)
                  
                  let spanDays = 1
                  if (reservation && isStartOfDay) {
                    const monthStartStr = `${year}-${formattedMonth}-01`
                    const monthEndStr = `${year}-${formattedMonth}-${String(totalDays).padStart(2, '0')}`
                    
                    const effectiveStart = reservation.check_in > monthStartStr ? reservation.check_in : monthStartStr
                    const effectiveEnd = reservation.check_out < monthEndStr ? reservation.check_out : monthEndStr
                    
                    const startDateObj = new Date(effectiveStart)
                    const endDateObj = new Date(effectiveEnd)
                    spanDays = Math.max(1, Math.round((endDateObj - startDateObj) / (1000 * 60 * 60 * 24)))
                  }

                  const barColor = reservation ? getReservationColor(reservation.id) : 'transparent'
                  const isOngoingFromPrevMonth = reservation && day === 1 && reservation.check_in < cellDateStr

                  return (
                    <div 
                      key={day} 
                      style={{ 
                        borderBottom: '1px solid #e2e8f0', 
                        borderRight: '1px solid #f1f5f9', 
                        minHeight: '76px', 
                        background: reservation ? barColor + '08' : '#fff',
                        position: 'relative',
                        padding: '2px 0',
                        fontSize: '0.7rem',
                        overflow: 'visible'
                      }}
                    >
                      {reservation && isStartOfDay && (
                        <div 
                          onClick={() => setEditingReservation(reservation)}
                          style={{ 
                            position: 'absolute',
                            top: '3px',
                            left: '0px',
                            width: `calc(${spanDays * 100}% + ${spanDays - 1}px)`,
                            height: '70px',
                            background: barColor, 
                            color: '#fff', 
                            padding: '0 12px', 
                            borderRadius: '6px', 
                            fontWeight: 'bold', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            zIndex: 20,
                            border: '1.5px solid #0f172a',
                            boxShadow: '0 3px 6px rgba(0,0,0,0.2)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            fontSize: '0.85rem'
                          }}
                          title={`${reservation.guest_name} (${formatEuDate(reservation.check_in)} to ${formatEuDate(reservation.check_out)})`}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {isOngoingFromPrevMonth ? `← ${reservation.guest_name}` : reservation.guest_name}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </React.Fragment>
            )
          })}

        </div>
      </div>

      {/* EDIT / DELETE RESERVATION MODAL */}
      {editingReservation && (() => {
        const editCalc = calculateEditPriceAndNights(editingReservation.unit_id, editingReservation.check_in, editingReservation.check_out, units)
        
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">✨ Edit Reservation - Sky Stars</h2>
                <button 
                  onClick={() => setEditingReservation(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Guest Name</label>
                  <input 
                    type="text" 
                    required
                    value={editingReservation.guest_name || ''} 
                    onChange={e => setEditingReservation({...editingReservation, guest_name: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Accommodation Unit</label>
                  <select 
                    value={editingReservation.unit_id || ''} 
                    onChange={e => {
                      const newUnitId = e.target.value
                      setEditingReservation({
                        ...editingReservation, 
                        unit_id: newUnitId
                      })
                    }}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white font-medium text-gray-800"
                    required
                  >
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name} ({unit.type}) - Rp {Number(unit.price || 0).toLocaleString()} / night
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Check-in</label>
                    <input 
                      type="date" 
                      required
                      value={editingReservation.check_in || ''} 
                      onChange={e => {
                        const newIn = e.target.value
                        let newOut = editingReservation.check_out
                        if (newOut && newOut < newIn) newOut = newIn
                        setEditingReservation({
                          ...editingReservation,
                          check_in: newIn,
                          check_out: newOut
                        })
                      }}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Check-out</label>
                    <input 
                      type="date" 
                      required
                      min={editingReservation.check_in || ''}
                      value={editingReservation.check_out || ''} 
                      onChange={e => {
                        const newOut = e.target.value
                        setEditingReservation({
                          ...editingReservation,
                          check_out: newOut
                        })
                      }}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Price per Night (IDR)</label>
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <span className="pl-3 pr-2 text-sm font-semibold text-gray-600 bg-gray-100 py-2.5 border-r border-gray-200">Rp</span>
                      <input 
                        type="text" 
                        disabled
                        value={Number(editCalc.unitPrice || 0).toLocaleString()}
                        className="w-full p-2.5 text-sm outline-none font-semibold text-gray-700 bg-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Guests Count</label>
                    <input 
                      type="number" 
                      min="1"
                      required
                      value={editingReservation.guests_count || 1} 
                      onChange={e => setEditingReservation({...editingReservation, guests_count: Number(e.target.value)})}
                      className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Total Price ({editCalc.nights} {editCalc.nights === 1 ? 'Night' : 'Nights'})
                  </label>
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600 bg-emerald-50/50">
                    <span className="pl-3 pr-2 text-sm font-bold text-emerald-800 bg-emerald-100/50 py-2.5 border-r border-gray-200">Rp</span>
                    <input 
                      type="text" 
                      value={Number(editCalc.price || 0).toLocaleString()}
                      readOnly
                      className="w-full p-2.5 text-sm outline-none font-bold text-emerald-700 bg-emerald-50/30 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6 pt-3 border-t border-gray-100">
                  <button 
                    type="button" 
                    onClick={() => handleDelete(editingReservation.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 cursor-pointer shadow"
                  >
                    Delete
                  </button>
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => setEditingReservation(null)}
                      className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 cursor-pointer shadow"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>

            </div>
          </div>
        )
      })()}

    </div>
  )
}