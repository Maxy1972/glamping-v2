import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';

function getTodayIsoLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateEu(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = String(isoDate).split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

function formatIdr(value) {
  const num = Number(value) || 0;
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export default function InteractiveMap() {
  const [units, setUnits] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayIsoLocal());
  const [selectedUnitId, setSelectedUnitId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setErrorMsg('');

    const { data: unitsData, error: unitsErr } = await supabase
      .from('units')
      .select('*')
      .order('name', { ascending: true });

    let resData = [];
    let resErr = null;
    const firstTry = await supabase.from('reservations').select('*');
    if (
      firstTry.error &&
      (firstTry.error.code === 'PGRST205' || /reservations/i.test(firstTry.error.message || ''))
    ) {
      const secondTry = await supabase.from('reservation').select('*');
      resData = secondTry.data || [];
      resErr = secondTry.error;
    } else {
      resData = firstTry.data || [];
      resErr = firstTry.error;
    }

    if (unitsErr) setErrorMsg(unitsErr.message);
    else if (resErr) setErrorMsg(resErr.message);

    setUnits(unitsData || []);
    setReservations(resData || []);
    setLoading(false);
  }

  const unitStatuses = useMemo(() => {
    return units.map((unit) => {
      const unitRes = reservations.filter(
        (r) => String(r.unit_id) === String(unit.id) && r.check_in && r.check_out
      );

      // Prenotazione attiva nella data selezionata (check_in <= date < check_out)
      const activeStay = unitRes.find(
        (r) => r.check_in <= selectedDate && selectedDate < r.check_out
      );

      // Check-out previsto proprio in questa data
      const checkingOutToday = unitRes.find((r) => r.check_out === selectedDate);

      let status = 'available';
      let label = 'Available';
      let bg = '#059669';
      let border = '#064e3b';

      if (activeStay && checkingOutToday) {
        status = 'turnover';
        label = 'Turnover';
        bg = '#d97706';
        border = '#78350f';
      } else if (activeStay) {
        status = 'occupied';
        label = 'Occupied';
        bg = '#dc2626';
        border = '#7f1d1d';
      } else if (checkingOutToday) {
        status = 'checkout';
        label = 'Check-out';
        bg = '#0284c7';
        border = '#0c4a6e';
      }

      return {
        unit,
        status,
        label,
        bg,
        border,
        activeStay,
        checkingOutToday,
      };
    });
  }, [units, reservations, selectedDate]);

  const selectedItem = useMemo(
    () => unitStatuses.find((item) => String(item.unit.id) === String(selectedUnitId)) || null,
    [unitStatuses, selectedUnitId]
  );

  const counts = useMemo(() => {
    const c = { available: 0, occupied: 0, turnover: 0, checkout: 0 };
    unitStatuses.forEach((u) => {
      c[u.status] = (c[u.status] || 0) + 1;
    });
    return c;
  }, [unitStatuses]);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      {/* BARRA SUPERIORE */}
      <div
        style={{
          background: '#fff',
          border: '1.5px solid #0f172a',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>
            🗺️ Sky Stars Eco Glamping — Interactive Map
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Stato in tempo reale per il giorno{' '}
            <strong style={{ color: '#047857' }}>{formatDateEu(selectedDate)}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label htmlFor="map_date" style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>
              DATA:
            </label>
            <input
              id="map_date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            />
          </div>

          <button
            type="button"
            onClick={fetchData}
            style={{
              background: '#047857',
              color: '#fff',
              border: '1.5px solid #0f172a',
              borderRadius: '8px',
              padding: '0.45rem 0.9rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ↻ Aggiorna
          </button>
        </div>
      </div>

      {/* LEGENDA / CONTEGGI */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #6ee7b7', padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>
          🟢 Libere: {counts.available}
        </span>
        <span style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fca5a5', padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>
          🔴 Occupate: {counts.occupied}
        </span>
        <span style={{ background: '#fffbeb', color: '#92400e', border: '1px solid #fcd34d', padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>
          🟠 Cambio (out+in): {counts.turnover}
        </span>
        <span style={{ background: '#f0f9ff', color: '#075985', border: '1px solid #7dd3fc', padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>
          🔵 Solo Check-out: {counts.checkout}
        </span>
      </div>

      {errorMsg && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
          Errore dati: {errorMsg}
        </div>
      )}

      {/* AREA MAPPA / GRIGLIA PIAZZOLE */}
      <div
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
          borderRadius: '14px',
          border: '1.5px solid #0f172a',
          padding: '1.5rem',
          minHeight: '340px',
          boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.35)',
        }}
      >
        {loading ? (
          <p style={{ color: '#e2e8f0', textAlign: 'center', marginTop: '4rem' }}>Caricamento unità e prenotazioni...</p>
        ) : unitStatuses.length === 0 ? (
          <p style={{ color: '#e2e8f0', textAlign: 'center', marginTop: '4rem' }}>
            Nessuna unità trovata su Supabase. Aggiungile in <strong>Manage Units</strong>.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
              gap: '1rem',
            }}
          >
            {unitStatuses.map(({ unit, label, bg, border, activeStay }) => {
              const isSelected = String(selectedUnitId) === String(unit.id);
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnitId(unit.id)}
                  style={{
                    background: bg,
                    color: '#fff',
                    border: isSelected ? '3px solid #facc15' : `2px solid ${border}`,
                    borderRadius: '12px',
                    padding: '1rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    boxShadow: isSelected
                      ? '0 0 0 3px rgba(250, 204, 21, 0.35)'
                      : '0 4px 10px rgba(0,0,0,0.28)',
                    transition: 'transform 0.12s ease',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.9 }}>
                    {unit.type || 'Unit'}
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0.2rem 0 0.5rem 0' }}>
                    {unit.name}
                  </div>
                  <div
                    style={{
                      display: 'inline-block',
                      background: 'rgba(0,0,0,0.22)',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}
                  >
                    {label}
                  </div>
                  {activeStay && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', fontWeight: 600, opacity: 0.95 }}>
                      👤 {activeStay.guest_name}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* DETTAGLIO UNITÀ SELEZIONATA */}
      {selectedItem && (
        <div
          style={{
            marginTop: '1.25rem',
            background: '#fff',
            border: '1.5px solid #0f172a',
            borderRadius: '12px',
            padding: '1.25rem',
            boxShadow: '0 3px 8px rgba(0,0,0,0.08)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
              {selectedItem.unit.name} — {selectedItem.label}
            </h4>
            <button
              type="button"
              onClick={() => setSelectedUnitId(null)}
              style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}
            >
              ×
            </button>
          </div>

          <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#475569' }}>
            Tariffa base:{' '}
            <strong>{formatIdr(selectedItem.unit.price_per_night ?? selectedItem.unit.price ?? 0)} / notte</strong>
          </p>

          {selectedItem.activeStay ? (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.85rem', marginTop: '0.5rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem' }}>
                👤 Ospite: {selectedItem.activeStay.guest_name}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                📅 {formatDateEu(selectedItem.activeStay.check_in)} → {formatDateEu(selectedItem.activeStay.check_out)}
              </div>
              {selectedItem.activeStay.guest_phone && (
                <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                  📞 {selectedItem.activeStay.guest_phone}
                </div>
              )}
              <div style={{ fontSize: '0.85rem', color: '#047857', fontWeight: 700, marginTop: '0.25rem' }}>
                💰 Totale: {formatIdr(selectedItem.activeStay.total_price)}
              </div>
            </div>
          ) : (
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: '#059669', fontWeight: 600 }}>
              Nessun ospite assegnato per il {formatDateEu(selectedDate)}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
