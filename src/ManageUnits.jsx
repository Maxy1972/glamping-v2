import React, { useState } from "react";

const INITIAL_UNITS = [
  { id: 1, name: "Bungalow Savanah", type: "BUNGALOW", price: 1200000, status: "Available" },
  { id: 2, name: "Dome 02", type: "OCEAN VIEW", price: 1500000, status: "Available" },
  { id: 3, name: "Franchigia", type: "VERANDA 2,20X2,20 MT", price: 650000, status: "Maintenance" },
  { id: 4, name: "Luxury Safari Tent 02", type: "SAFARI TENT", price: 950000, status: "Available" },
];

export default function ManageUnits({ units: externalUnits, onChangeUnits }) {
  const [units, setUnits] = useState(externalUnits || INITIAL_UNITS);
  const [name, setName] = useState("");
  const [type, setType] = useState("DOME");
  const [price, setPrice] = useState("");

  const updateList = (next) => {
    setUnits(next);
    if (typeof onChangeUnits === "function") onChangeUnits(next);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const next = [
      ...units,
      {
        id: Date.now(),
        name: name.trim(),
        type: type.trim() || "UNIT",
        price: Number(price) || 0,
        status: "Available",
      },
    ];
    updateList(next);
    setName("");
    setPrice("");
  };

  const toggleStatus = (id) => {
    const next = units.map((u) =>
      u.id === id
        ? { ...u, status: u.status === "Available" ? "Maintenance" : "Available" }
        : u
    );
    updateList(next);
  };

  const handleDelete = (id) => {
    updateList(units.filter((u) => u.id !== id));
  };

  return (
    <div style={{ padding: 20 }}>
      <form
        onSubmit={handleAdd}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}
      >
        <input
          placeholder="Nome unità (es. Dome 03)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: 8, flex: "1 1 180px" }}
        />
        <input
          placeholder="Tipo (es. DOME, BUNGALOW)"
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={{ padding: 8, width: 170 }}
        />
        <input
          type="number"
          placeholder="Prezzo IDR / notte"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{ padding: 8, width: 160 }}
        />
        <button type="submit" style={{ padding: "8px 14px", cursor: "pointer" }}>
          + Aggiungi
        </button>
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
            <th style={{ padding: 8 }}>Unità</th>
            <th style={{ padding: 8 }}>Tipo</th>
            <th style={{ padding: 8 }}>Tariffa</th>
            <th style={{ padding: 8 }}>Stato</th>
            <th style={{ padding: 8 }}>Azioni</th>
          </tr>
        </thead>
        <tbody>
          {units.map((u) => (
            <tr key={u.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: 8 }}>{u.name}</td>
              <td style={{ padding: 8 }}>{u.type}</td>
              <td style={{ padding: 8 }}>Rp {Number(u.price).toLocaleString("id-ID")}</td>
              <td style={{ padding: 8 }}>{u.status}</td>
              <td style={{ padding: 8, display: "flex", gap: 6 }}>
                <button type="button" onClick={() => toggleStatus(u.id)}>
                  Cambia stato
                </button>
                <button type="button" onClick={() => handleDelete(u.id)}>
                  Elimina
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
