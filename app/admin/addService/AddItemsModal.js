"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Minus, Save, Search } from "lucide-react";

export default function AddItemsModal({ isOpen, onClose, onSave }) {
  // --- STATE DATA MASTER ---
  const [masterLayanan, setMasterLayanan] = useState([]);
  const [masterSparepart, setMasterSparepart] = useState([]);

  // --- STATE SELECTION ---
  const [selectedLayanan, setSelectedLayanan] = useState([]); 
  const [sparepartRows, setSparepartRows] = useState([
    { id: Date.now(), idSparepart: "", name: "", qty: 1 } 
  ]);

  // --- FETCH DATA MASTER SAAT MODAL DIBUKA ---
  useEffect(() => {
    if (isOpen) {
      fetch('http://localhost:4000/api/services/items/layanan')
        .then(res => res.json())
        .then(data => setMasterLayanan(data))
        .catch(err => console.error(err));

      fetch('http://localhost:4000/api/services/items/sparepart')
        .then(res => res.json())
        .then(data => setMasterSparepart(data))
        .catch(err => console.error(err));
    }
  }, [isOpen]);

  // --- HANDLER LAYANAN ---
  const toggleLayanan = (id, nama) => {
    if (selectedLayanan.find(item => item.id === id)) {
      setSelectedLayanan(selectedLayanan.filter(item => item.id !== id));
    } else {
      setSelectedLayanan([...selectedLayanan, { id, nama }]);
    }
  };

  // --- HANDLER SPAREPART ---
  const addRow = () => {
    setSparepartRows([...sparepartRows, { id: Date.now(), idSparepart: "", name: "", qty: 1 }]);
  };

  const removeRow = (rowId) => {
    if (sparepartRows.length > 1) {
      setSparepartRows(sparepartRows.filter(r => r.id !== rowId));
    }
  };

  const updateQty = (rowId, delta) => {
    setSparepartRows(sparepartRows.map(row => {
      if (row.id === rowId) {
        const newQty = Math.max(1, row.qty + delta);
        return { ...row, qty: newQty };
      }
      return row;
    }));
  };

  // Update Data Sparepart (ID & Nama)
  const updateSparepartSelection = (rowId, sparepartId, sparepartName) => {
    setSparepartRows(sparepartRows.map(row => {
      if (row.id === rowId) {
        // Jika sparepartId kosong, berarti user sedang mengetik/mencari (belum fix memilih)
        return { ...row, idSparepart: sparepartId, name: sparepartName };
      }
      return row;
    }));
  };

  // --- SUBMIT DATA ---
  const handleSave = () => {
    // Filter hanya baris yang ID Sparepart-nya TIDAK KOSONG
    // Ini mencegah inputan teks "asal ketik" masuk ke database tanpa ID yang valid
    const validSpareparts = sparepartRows.filter(row => row.idSparepart && row.idSparepart !== "");
    
    onSave({
      layanan: selectedLayanan,
      sparepart: validSpareparts
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER */}
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Tambah Layanan & Sparepart</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800">
            <X size={24} />
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="p-6 overflow-y-auto bg-gray-50/50 flex-1">
          
          {/* SECTION 1: CHECKBOX LAYANAN */}
          <div className="mb-6 bg-gray-100 p-5 rounded-lg border border-gray-200">
            <div className="border-l-4 border-red-600 pl-3 mb-4">
               <h3 className="font-bold text-gray-700">Nama Layanan</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
              {masterLayanan.map((layanan) => {
                const isChecked = selectedLayanan.some(item => item.id === layanan.idLayanan);
                return (
                  <label key={layanan.idLayanan} className="flex items-center gap-3 cursor-pointer group">
                    {/* FIX: className dibungkus backtick (`) */}
                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${isChecked ? 'bg-gray-900 border-gray-900' : 'border-gray-400 group-hover:border-gray-600'}`}>
                      {isChecked && <div className="w-2.5 h-2.5 bg-white rounded-[1px]"></div>}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={isChecked}
                      onChange={() => toggleLayanan(layanan.idLayanan, layanan.namaLayanan)}
                    />
                    {/* FIX: className dibungkus backtick (`) */}
                    <span className={`text-sm font-medium ${isChecked ? 'text-gray-900' : 'text-gray-600'}`}>
                      {layanan.namaLayanan}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: SPAREPART */}
          <div>
            <div className="border-l-4 border-red-600 pl-3 mb-4">
               <h3 className="font-bold text-gray-700">Sparepart</h3>
            </div>

            <div className="space-y-3">
              {sparepartRows.map((row) => (
                <SparepartRow 
                  key={row.id} 
                  row={row} 
                  masterData={masterSparepart}
                  onUpdate={updateSparepartSelection}
                  onQtyChange={updateQty}
                  onDelete={() => removeRow(row.id)}
                  isOnlyOne={sparepartRows.length === 1}
                />
              ))}
              
              <button 
                onClick={addRow}
                className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-red-600 mt-2 transition-colors"
              >
                <Plus size={16} className="border border-gray-400 rounded bg-white" /> Tambah Baris Sparepart
              </button>
            </div>
          </div>

        </div>

        {/* FOOTER */}
        <div className="p-5 border-t border-gray-200 flex justify-end bg-white">
          <button 
            onClick={handleSave}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-md font-bold flex items-center gap-2 shadow-lg shadow-red-600/20"
          >
            <Save size={18} /> SIMPAN
          </button>
        </div>

      </div>
    </div>
  );
}

// --- SUB-COMPONENT: FIXED SEARCHABLE DROPDOWN ---
function SparepartRow({ row, masterData, onUpdate, onQtyChange, onDelete, isOnlyOne }) {
  const [search, setSearch] = useState(row.name);
  const [showDropdown, setShowDropdown] = useState(false);

  // Sinkronisasi State: Jika parent mereset row, local state juga harus reset
  useEffect(() => {
    setSearch(row.name);
  }, [row.name]);

  const filtered = masterData.filter(item => 
    item.namaSparepart.toLowerCase().includes(search.toLowerCase())
  );

  // PERBAIKAN UTAMA: Reset ID saat mengetik
  const handleType = (e) => {
    const text = e.target.value;
    setSearch(text);
    setShowDropdown(true);
    // PENTING: Set ID jadi kosong saat user mengetik manual
    // Ini memastikan user HARUS mengklik pilihan dropdown agar ID valid tersimpan
    onUpdate(row.id, "", text); 
  };

  const handleSelect = (item) => {
    setSearch(item.namaSparepart);
    onUpdate(row.id, item.idSparepart, item.namaSparepart); // ID terisi di sini
    setShowDropdown(false);
  };

  return (
    <div className="flex items-center gap-3">
      {/* Search Input */}
      <div className="relative flex-1">
        <div className="relative">
           {/* FIX: className dibungkus backtick (`) */}
           <input 
             type="text" 
             className={`w-full pl-3 pr-10 py-2.5 border rounded-md text-sm focus:outline-none font-bold transition-colors ${row.idSparepart ? 'border-green-500 bg-green-50 text-green-800' : 'border-gray-300 text-gray-700 focus:border-red-500'}`}
             placeholder="Cari nama sparepart..."
             value={search}
             onChange={handleType}
             onFocus={() => setShowDropdown(true)}
             // Delay blur agar klik dropdown sempat tereksekusi
             onBlur={() => setTimeout(() => setShowDropdown(false), 200)} 
           />
           <Search className="absolute right-3 top-3 text-gray-400" size={16} />
        </div>

        {/* Dropdown Results */}
        {showDropdown && (
          <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-md shadow-xl max-h-48 overflow-y-auto mt-1">
            {filtered.length === 0 ? (
               <li className="p-3 text-xs text-gray-400 text-center">Tidak ditemukan</li>
            ) : (
               filtered.map(item => (
                 <li 
                   key={item.idSparepart}
                   // GANTI onClick JADI onMouseDown AGAR JALAN SEBELUM onBlur
                   onMouseDown={() => handleSelect(item)} 
                   className="px-4 py-2 text-sm text-gray-700 hover:bg-red-50 cursor-pointer border-b border-gray-50 last:border-0"
                 >
                   <div className="font-bold">{item.namaSparepart}</div>
                   <div className="text-[10px] text-gray-400">Stok: {item.stokSparepart}</div>
                 </li>
               ))
            )}
          </ul>
        )}
      </div>

      {/* Qty Control */}
      <div className="flex items-center bg-gray-100 rounded-md border border-gray-300 h-[42px]">
        <button onClick={() => onQtyChange(row.id, -1)} className="px-3 hover:text-red-600 font-bold text-gray-500">-</button>
        <span className="w-8 text-center text-sm font-bold text-gray-800">{row.qty}</span>
        <button onClick={() => onQtyChange(row.id, 1)} className="px-3 hover:text-red-600 font-bold text-gray-500">+</button>
      </div>

      {/* Delete Button */}
      {!isOnlyOne && (
        <button onClick={onDelete} className="p-2.5 bg-gray-100 rounded-md border border-gray-300 text-gray-400 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors">
           <Minus size={18} />
        </button>
      )}
    </div>
  );
}