import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/plants";

export default function App() {
  const [plants, setPlants] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [form, setForm] = useState({
    name: "",
    scientificName: "",
    localNames: "",
    category: "",
    description: "",
    medicinalUses: "",
    precautions: "",
    imageUrl: "",
    modelUrl: ""
  });

  useEffect(() => {
    fetchPlants();
  }, [search, category]);

  async function fetchPlants() {
    const res = await axios.get(API_URL, { params: { search, category } });
    setPlants(res.data);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (form._id) {
      await axios.put(API_URL + "/" + form._id, { ...form, localNames: form.localNames.split(",") });
    } else {
      await axios.post(API_URL, { ...form, localNames: form.localNames.split(",") });
    }
    setForm({ name: "", scientificName: "", localNames: "", category: "", description: "", medicinalUses: "", precautions: "", imageUrl: "", modelUrl: "" });
    fetchPlants();
  }

  async function handleDelete(id) {
    await axios.delete(API_URL + "/" + id);
    fetchPlants();
  }

  return (
    <div className="p-6 font-sans">
      <h1 className="text-3xl font-bold mb-4">🌿 Virtual Herbal Garden</h1>
      
      <div className="mb-4 flex gap-2">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search plants..." className="border p-2 flex-1" />
        <select value={category} onChange={e => setCategory(e.target.value)} className="border p-2">
          <option value="">All Categories</option>
          <option value="Immunity">Immunity</option>
          <option value="Digestion">Digestion</option>
          <option value="Skin Care">Skin Care</option>
        </select>
      </div>

      {selectedPlant ? (
        <div className="p-4 border rounded">
          <button onClick={() => setSelectedPlant(null)} className="mb-2 underline">← Back</button>
          <h2 className="text-xl font-bold">{selectedPlant.name}</h2>
          <img src={selectedPlant.imageUrl} alt={selectedPlant.name} className="w-64 h-64 object-cover" />
          <p><b>Scientific:</b> {selectedPlant.scientificName}</p>
          <p><b>Local Names:</b> {selectedPlant.localNames?.join(", ")}</p>
          <p><b>Category:</b> {selectedPlant.category}</p>
          <p><b>Uses:</b> {selectedPlant.medicinalUses}</p>
          <p><b>Precautions:</b> {selectedPlant.precautions}</p>
          {selectedPlant.modelUrl && (
            <model-viewer src={selectedPlant.modelUrl} alt="3D Plant Model" auto-rotate camera-controls style={{ width: "400px", height: "400px" }}></model-viewer>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {plants.map(p => (
            <div key={p._id} className="border p-2 rounded shadow" onClick={() => setSelectedPlant(p)}>
              <img src={p.imageUrl} alt={p.name} className="w-full h-40 object-cover" />
              <h2 className="font-bold">{p.name}</h2>
              <p>{p.description?.slice(0, 50)}...</p>
              <button onClick={(e) => { e.stopPropagation(); handleDelete(p._id); }} className="text-red-500 text-sm">Delete</button>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-2xl font-bold mt-6 mb-2">Admin Dashboard</h2>
      <form onSubmit={handleSave} className="grid gap-2 max-w-md">
        {["name","scientificName","localNames","category","description","medicinalUses","precautions","imageUrl","modelUrl"].map(field => (
          <input key={field} value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} placeholder={field} className="border p-2" />
        ))}
        <button className="bg-green-500 text-white p-2">Save Plant</button>
      </form>
    </div>
  );
}
