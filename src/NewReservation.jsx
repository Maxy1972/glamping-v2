import React, { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function NewReservation({ onClose, onSuccess }) {
  const [units, setUnits] = useState([])
  const [formData, setFormData] = useState({
    guest_name: '',
    address: '',
    email: '',
    phone: '',
    unit_id: '',
    check_in: '',
    check_out: '',
    guests_count: 1,
    checked_in: false // Spunta per il check-in effettuato
  })

  useEffect(() => {
    fetchUnits()
  }, [])

  async function fetchUnits() {
    const { data } = await supabase.from('units').select('*').order('name', { ascending: true })
    if (data && data.length > 0) {
      setUnits(data)
      setFormData(prev => ({ ...prev, unit_id: data[0].id }))
    }
  }

  const selectedUnit = units.find(u => String(u.id) === String(formData.unit_id))
  const unitPrice = selectedUnit ? Number(selectedUnit.price) || 0 : 0
  
  let nights = 1
  if (formData.check_in && formData.check_out) {
    const start = new Date(formData.check_in)
    const end = new Date(formData.check_out)
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    nights = diff > 0 ? diff : 1
  }
  const totalPrice = nights * unitPrice

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      if (formData.check_out <= formData.check_in) {
        alert('Error: Check-out date must be after check-in date.')
        return
      }

      const { data: existing } = await supabase.from('reservation').select('*').eq('unit_id', String(formData.unit_id))
      
      const hasConflict = (existing || []).some(res => {
        return formData.check_in < res.check_out && formData.check_out > res.check_in
      })

      if (hasConflict) {
        alert('⚠️ Warning: These dates overlap with an existing reservation for this unit!')
        return
      }

      const { error } = await supabase.from('reservation').insert([{
        guest_name: formData.guest_name,
        address: formData.address,
        email: formData.email,
        phone: formData.phone,
        unit_id: String(formData.unit_id),
        check_in: formData.check_in,
        check_out: formData.check_out,
        guests_count: Number(formData.guests_count),
        total_price: Number(totalPrice),
        checked_in: Boolean(formData.checked_in)
      }])

      if (error) throw error
      onSuccess()
    } catch (err) {
      alert('Error creating reservation: ' + err.message)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 my-8">
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#1e293b' }}>
            ✨ Guest Check-In & New Reservation - Sky Stars
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Guest Full Name</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Rosetti Rocco"
              value={formData.guest_name}
              onChange={e => setFormData({...formData, guest_name: e.target.value})}
              className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Email Address</label>
              <input 
                type="email" 
                placeholder="guest@example.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Phone Number</label>
              <input 
                type="text" 
                placeholder="+62 ..."
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Home Address</label>
            <input 
              type="text" 
              placeholder="Street, City, Country"
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Accommodation Unit</label>
            <select 
              value={formData.unit_id}
              onChange={e => setFormData({...formData, unit_id: e.target.value})}
              className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white font-medium text-gray-800"
              required
            >
              {units.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.type}) - Rp {Number(u.price || 0).toLocaleString()} / night
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Check-in Date</label>
              <input 
                type="date" 
                required
                value={formData.check_in}
                onChange={e => {
                  const newIn = e.target.value
                  let newOut = formData.check_out
                  if (newOut && newOut < newIn) newOut = newIn
                  setFormData({...formData, check_in: newIn, check_out: newOut})
                }}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Check-out Date</label>
              <input 
                type="date" 
                required
                min={formData.check_in}
                value={formData.check_out}
                onChange={e => setFormData({...formData, check_out: e.target.value})}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none bg-white cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Price per Night</label>
              <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700">
                Rp {unitPrice.toLocaleString()}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Guests Count</label>
              <input 
                type="number" 
                min="1"
                required
                value={formData.guests_count}
                onChange={e => setFormData({...formData, guests_count: Number(e.target.value)})}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Total Price ({nights} {nights === 1 ? 'Night' : 'Nights'})
            </label>
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-sm font-bold text-emerald-800">
              Rp {totalPrice.toLocaleString()}
            </div>
          </div>

          {/* CHECKBOX CHECK-IN EFFETTUATO */}
          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox" 
              id="checked_in_new"
              checked={formData.checked_in}
              onChange={e => setFormData({...formData, checked_in: e.target.checked})}
              className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="checked_in_new" className="text-sm font-medium text-gray-700 cursor-pointer">
              Check-in completed (Guest has arrived)
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-5 pt-3 border-t border-gray-100">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 cursor-pointer shadow"
            >
              Save Reservation
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}