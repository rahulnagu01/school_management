'use client';
import { useEffect, useState } from "react";
import ShowDescription from "../../components/showDescription"; 
import { generateDescription } from "./utils/generateDescription"; 
import styles from './ShowSchools.module.css';

export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [formData, setFormData] = useState({
    name: '', address: '', city: '', state: '', contact: '', email_id: '', image: '', description: ''
  });
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = () => {
    setLoading(true);
    fetch('/api/schools')
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch schools");
        return res.json();
      })
      .then(data => setSchools(data))
      .catch(err => {
        console.error("Error fetching schools:", err);
        setError("Unable to load schools. Please try again later.");
      })
      .finally(() => setLoading(false));
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this school?")) return;
    try {
      const res = await fetch(`/api/schools?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete school");
      setSchools(prev => prev.filter(school => school.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete school. Please try again.");
    }
  };

  const handleEdit = (school) => {
    setEditingId(school.id);
    setFormData({
      name: school.name || '',
      address: school.address || '',
      city: school.city || '',
      state: school.state || '',
      contact: school.contact || '',
      email_id: school.email_id || '',
      image: school.image || '',
      description: school.description || ''
    });
    setPreview(school.image || null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result }));
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/schools', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...formData })
      });
      if (!res.ok) throw new Error("Failed to update school");

      setSchools(prev =>
        prev.map(s =>
          s.id === editingId ? { ...s, ...formData, image: preview } : s
        )
      );
      setEditingId(null);
      setPreview(null);
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update school. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ✅ New: Generate description for one school
  const handleAutoGenerate = async (school) => {
    setGenerating(true);
    try {
      const desc = await generateDescription({
        name: school.name,
        city: school.city,
        state: school.state,
        type: "school",
        principal: "Principal",
        students: "many"
      });

      // update description only for this school
      setSchools(prev =>
        prev.map(s =>
          s.id === school.id ? { ...s, description: desc } : s
        )
      );
    } catch (err) {
      console.error("Auto-generate error:", err);
      alert("Failed to auto-generate description.");
    } finally {
      setGenerating(false);
    }
  };

  const filtered = schools.filter(sch =>
    sch.name.toLowerCase().includes(query.toLowerCase()) ||
    sch.city.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className={styles.listContainer}>
      <div className={styles.headingRow}>
        <h2>Schools</h2>
        <input
          className={styles.search}
          type="text"
          placeholder="Search schools by name or city"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {loading && <p>Loading schools...</p>}
      {error && <p className={styles.error}>{error}</p>}

      {!loading && !error && (
        <div className={styles.grid}>
          {filtered.length === 0 && <p>No schools found.</p>}
          {filtered.map(school => (
            <div key={school.id} className={styles.card}>
              {school.image && <img src={school.image} alt={school.name} className={styles.img} />}
              <div className={styles.info}>
                <div className={styles.schoolName}>{school.name}</div>
                <div className={styles.address}>{school.address}, {school.city}, {school.state}</div>
                <div>📞 {school.contact}</div>
                <div>📧 {school.email_id}</div>
                <div>{school.description}</div>
                <button className={styles.editBtn} onClick={() => handleEdit(school)}>Edit</button>
                <button className={styles.deleteBtn} onClick={() => handleDelete(school.id)}>Delete</button>
                {/* ✅ Auto Generate Button */}
                <button 
                  className={styles.editBtn} 
                  onClick={() => handleAutoGenerate(school)}
                  disabled={generating}
                >
                  {generating ? "Generating..." : "Auto Generate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Edit School</h3>
            <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Name" />
            <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Address" />
            <input type="text" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} placeholder="City" />
            <input type="text" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} placeholder="State" />
            <input type="text" value={formData.contact} onChange={e => setFormData({ ...formData, contact: e.target.value })} placeholder="Contact" />
            <input type="email" value={formData.email_id} onChange={e => setFormData({ ...formData, email_id: e.target.value })} placeholder="Email" />

            <input type="file" accept="image/*" onChange={handleFileChange} />
            {preview && <img src={preview} alt="Preview" className={styles.img} />}

            {/* AI Description Component */}
            {/* <ShowDescription formData={formData} setFormData={setFormData} /> */}

            <div style={{ marginTop: '12px' }}>
              <button className={styles.editBtn} onClick={handleUpdate} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                className={styles.deleteBtn}
                onClick={() => { setEditingId(null); setPreview(null); }}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



// 'use client';
// import { useEffect, useState } from "react";
// import styles from './ShowSchools.module.css';

// export default function ShowSchools() {
//   const [schools, setSchools] = useState([]);
//   const [query, setQuery] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [editingId, setEditingId] = useState(null);
//   const [saving, setSaving] = useState(false);
//   const [formData, setFormData] = useState({
//     name: '', address: '', city: '', state: '', contact: '', email_id: '', image: ''
//   });
//   const [preview, setPreview] = useState(null); // image preview

//   useEffect(() => {
//     fetchSchools();
//   }, []);

//   const fetchSchools = () => {
//     setLoading(true);
//     fetch('/api/schools')
//       .then(res => {
//         if (!res.ok) throw new Error("Failed to fetch schools");
//         return res.json();
//       })
//       .then(data => setSchools(data))
//       .catch(err => {
//         console.error("Error fetching schools:", err);
//         setError("Unable to load schools. Please try again later.");
//       })
//       .finally(() => setLoading(false));
//   };

//   const handleDelete = async (id) => {
//     if (!confirm("Are you sure you want to delete this school?")) return;
//     try {
//       const res = await fetch(`/api/schools?id=${id}`, { method: 'DELETE' });
//       if (!res.ok) throw new Error("Failed to delete school");
//       setSchools(prev => prev.filter(school => school.id !== id));
//     } catch (err) {
//       console.error("Delete error:", err);
//       alert("Failed to delete school. Please try again.");
//     }
//   };

//   const handleEdit = (school) => {
//     setEditingId(school.id);
//     setFormData({
//       name: school.name || '',
//       address: school.address || '',
//       city: school.city || '',
//       state: school.state || '',
//       contact: school.contact || '',
//       email_id: school.email_id || '',
//       image: school.image || ''
//     });
//     setPreview(school.image || null);
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setFormData(prev => ({ ...prev, image: reader.result })); // store base64
//         setPreview(reader.result); // preview image
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleUpdate = async () => {
//     // Validation
//     if (!formData.name.trim() || !formData.address.trim() || !formData.city.trim() || !formData.state.trim()) {
//       alert("Please fill all required fields.");
//       return;
//     }
//     if (!/^\d{10}$/.test(formData.contact)) {
//       alert("Contact must be a 10-digit number.");
//       return;
//     }
//     if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email_id)) {
//       alert("Please enter a valid email address.");
//       return;
//     }

//     setSaving(true);
//     try {
//       const res = await fetch('/api/schools', {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ id: editingId, ...formData })
//       });
//       if (!res.ok) throw new Error("Failed to update school");

//       // Update UI without reload
//       setSchools(prev =>
//         prev.map(s =>
//           s.id === editingId ? { ...s, ...formData, image: preview } : s
//         )
//       );
//       setEditingId(null);
//       setPreview(null);
//     } catch (err) {
//       console.error("Update error:", err);
//       alert("Failed to update school. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const filtered = schools.filter(sch =>
//     sch.name.toLowerCase().includes(query.toLowerCase()) ||
//     sch.city.toLowerCase().includes(query.toLowerCase())
//   );

//   return (
//     <div className={styles.listContainer}>
//       <div className={styles.headingRow}>
//         <h2>Schools</h2>
//         <input
//           className={styles.search}
//           type="text"
//           placeholder="Search schools by name or city"
//           value={query}
//           onChange={e => setQuery(e.target.value)}
//         />
//       </div>

//       {loading && <p>Loading schools...</p>}
//       {error && <p className={styles.error}>{error}</p>}

//       {!loading && !error && (
//         <div className={styles.grid}>
//           {filtered.length === 0 && <p>No schools found.</p>}
//           {filtered.map(school => (
//             <div key={school.id} className={styles.card}>
//               {school.image && <img src={school.image} alt={school.name} className={styles.img} />}
//               <div className={styles.info}>
//                 <div className={styles.schoolName}>{school.name}</div>
//                 <div className={styles.address}>{school.address}, {school.city}, {school.state}</div>
//                 <div>📞 {school.contact}</div>
//                 <div>📧 {school.email_id}</div>
//                 <button className={styles.editBtn} onClick={() => handleEdit(school)}>Edit</button>
//                 <button className={styles.deleteBtn} onClick={() => handleDelete(school.id)}>Delete</button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Popup Modal for Edit */}
//       {editingId && (
//         <div className={styles.modalOverlay}>
//           <div className={styles.modalContent}>
//             <h3>Edit School</h3>
//             <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Name" />
//             <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Address" />
//             <input type="text" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} placeholder="City" />
//             <input type="text" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} placeholder="State" />
//             <input type="text" value={formData.contact} onChange={e => setFormData({ ...formData, contact: e.target.value })} placeholder="Contact" />
//             <input type="email" value={formData.email_id} onChange={e => setFormData({ ...formData, email_id: e.target.value })} placeholder="Email" />

//             {/* Image upload */}
//             <input type="file" accept="image/*" onChange={handleFileChange} />
//             {preview && <img src={preview} alt="Preview" className={styles.img} />}

//             <div style={{ marginTop: '12px' }}>
//               <button className={styles.editBtn} onClick={handleUpdate} disabled={saving}>
//                 {saving ? "Saving..." : "Save"}
//               </button>
//               <button className={styles.deleteBtn} onClick={() => { setEditingId(null); setPreview(null); }} disabled={saving}>
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }





// 'use client';
// import { useEffect, useState } from "react";
// import styles from './ShowSchools.module.css';

// export default function ShowSchools() {
//   const [schools, setSchools] = useState([]);
//   const [query, setQuery] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     fetch('/api/schools')
//       .then(res => {
//         if (!res.ok) throw new Error("Failed to fetch schools");
//         return res.json();
//       })
//       .then(data => setSchools(data))
//       .catch(err => {
//         console.error("Error fetching schools:", err);
//         setError("Unable to load schools. Please try again later.");
//       })
//       .finally(() => setLoading(false));
//   }, []);

//   const filtered = schools.filter(sch =>
//     sch.name.toLowerCase().includes(query.toLowerCase()) ||
//     sch.city.toLowerCase().includes(query.toLowerCase())
//   );

//   return (
//     <div className={styles.listContainer}>
//       <div className={styles.headingRow}>
//         <h2>Schools</h2>
//         <input
//           className={styles.search}
//           type="text"
//           placeholder="Search schools by name or city"
//           value={query}
//           onChange={e => setQuery(e.target.value)}
//         />
//       </div>

//       {loading && <p>Loading schools...</p>}
//       {error && <p className={styles.error}>{error}</p>}

//       {!loading && !error && (
//         <div className={styles.grid}>
//           {filtered.length === 0 && <p>No schools found.</p>}
//           {filtered.map(school => (
//             <div key={school.id} className={styles.card}>
//               <img src={school.image} alt={school.name} className={styles.img} />
//               <div className={styles.info}>
//                 <div className={styles.schoolName}>{school.name}</div>
//                 <div className={styles.address}>{school.address}, {school.city}</div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
