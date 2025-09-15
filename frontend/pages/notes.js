import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const token = localStorage.getItem('token');

  const fetchNotes = async () => {
    const res = await axios.get('http://localhost:3000/notes', { headers: { Authorization: `Bearer ${token}` } });
    setNotes(res.data);
  };

  const createNote = async () => {
    try {
      await axios.post('http://localhost:3000/notes', { title, content }, { headers: { Authorization: `Bearer ${token}` } });
      setTitle(''); setContent('');
      fetchNotes();
    } catch(err) {
      alert(err.response.data.message);
    }
  };

  const deleteNote = async (id) => {
    await axios.delete(`http://localhost:3000/notes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchNotes();
  };

  useEffect(() => { fetchNotes(); }, []);

  return (
    <div>
      <h1>Notes</h1>
      <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <input placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} />
      <button onClick={createNote}>Add Note</button>
      <ul>
        {notes.map(n => <li key={n.id}>{n.title} <button onClick={()=>deleteNote(n.id)}>Delete</button></li>)}
      </ul>
    </div>
  );
}
