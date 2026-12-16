import React, { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function ManageUnits() {
  const [units, setUnits] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUnit, setEditingUnit] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'BUNGALOW',
    price: ''
  })

  useEffect(() => {
    fetchUnits()
  }, [])

  async function fetchUnits() {
    const { data, error } = await supabase.from('units').select('*').order('name', { ascending: true })
    if (!error && data) {
      setUnits(data)
    }
  }

  function handleOpenCreate() {
    setEditingUnit(null)
    setFormData({
      name: '',
      type: 'BUNGALOW',
      price: ''
    })
    setIsModalOpen(true)
  }

  function handleOpenEdit(unit) {
    setEditingUnit(unit)
    setFormData({
      name: unit.name || '',
      type: unit.type || 'BUNGALOW',
      price: unit.price || ''
    })
    setIsModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const payload = {
        name: formData.name,
        type: formData.type,
        price: Number(formData.price)
      }

      if (editingUnit) {
        const { error } = await supabase.from('units').update(payload).eq('id', editingUnit.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('units').insert([payload])
        if (error) throw error
      }

      setIsModalOpen(false)
      fetchUnits()
    } catch (err) {
      alert('Error saving unit: ' + err.message)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this unit?')) return
    try {
      const { error } = await supabase.from('units').delete().eq('id', id)
      if (error) throw error
      fetchUnits()
    } catch (err) {
      alert('Error deleting unit: ' + err.message)
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#1e293b' }}>Accommodation Units Management</h3>
          <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Manage pricing and inventory</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="btn btn-primary"
          style={{ background: '#059669', color: '#fff', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' }}
        >
          + New Unit
        </button>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px 16px', fontWeight: 'bold' }}>ID</th>
              <th style={{ padding: '12px 16px', fontWeight: 'bold' }}>UNIT NAME</th>
              <th style={{ padding: '12px 16px', fontWeight: 'bold' }}>TYPE</th>
              <th style={{ padding: '12px 16px', fontWeight: 'bold' }}>BASE PRICE (IDR)</th>
              <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {units.map((unit, index) => (
              <tr key={unit.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px 16px', fontWeight: 'bold', color: '#64748b' }}>#{index + 1}</td>
                <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1e293b' }}>{unit.name}</td>
                <td style={{ padding: '12px 16px', fontWeight: 'bold', color: '#059669' }}>{unit.type}</td>
                <td style={{ padding: '12px 16px', color: '#334155' }}>Rp {Number(unit.price || 0).toLocaleString()}</td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <button 
                    onClick={() => handleOpenEdit(unit)}
                    style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '0.3rem 0.75rem', borderRadius: '6px', marginRight: '0.5rem', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(unit.id)}
                    style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '0.3rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {units.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No units found. Click "+ New Unit" to add one.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CREATE / EDIT UNIT */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#1e293b' }}>
                {editingUnit ? 'Edit Unit' : 'New Accommodation Unit'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Unit Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Bungalow Savanah"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Type</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. BUNGALOW, SAFARI TENT..."
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Base Price per Night (IDR)</label>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600 bg-emerald-50/50">
                  <span className="pl-3 pr-2 text-sm font-bold text-emerald-800 bg-emerald-100/50 py-2.5 border-r border-gray-200">Rp</span>
                  <input 
                    type="number" 
                    required
                    min="0"
                    placeholder="e.g. 350000"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    className="w-full p-2.5 text-sm outline-none font-bold text-emerald-700 bg-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-3 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 cursor-pointer shadow"
                >
                  Save Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}