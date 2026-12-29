import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);

  const userId = user?._id || user?.id;

  const getNotes = async (id) => {
    if (!id) return;
    try {
      const res = await axios.get(`https://notes-app-dnnz.onrender.com/api/notes/${id}`);
      setNotes(res.data);
    } catch (err) { console.log(err); }
  };

  useEffect(() => { if (userId) getNotes(userId); }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isLogin ? 'https://notes-app-dnnz.onrender.com/api/auth/login' : 'https://notes-app-dnnz.onrender.com/api/auth/register';
      const data = isLogin ? { email, password } : { name, email, password };
      const res = await axios.post(url, data);
      setMsg(res.data.message);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      } else { setIsLogin(true); setMsg('Register success, ab Login karo'); }
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const addNote = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`https://notes-app-dnnz.onrender.com/api/notes/${editId}`, { title, text });
        setEditId(null);
        alert('Note Update Ho Gaya ✅');
      } else {
        await axios.post('https://notes-app-dnnz.onrender.com/api/notes', { title, text, userId });
        alert('Note Save Ho Gaya ✅');
      }
      setTitle(''); setText('');
      getNotes(userId);
    } catch (err) { alert('Error: ' + (err.response?.data?.message || err.message)); }
  };

  const startEdit = (n) => {
    setEditId(n._id);
    setTitle(n.title);
    setText(n.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteNote = async (id) => {
    await axios.delete(`https://notes-app-dnnz.onrender.com/api/notes/${id}`);
    getNotes(userId);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null); setNotes([]);
  };

  const inputStyle = { padding: '12px', borderRadius: '10px', border: '1px solid #ddd', outline: 'none', fontSize: '15px', width: '100%', boxSizing: 'border-box' };
  const btnStyle = { padding: '12px', borderRadius: '10px', border: 'none', background: '#6C5CE7', color: 'white', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' };

  if (user) {
    return (
      <div style={{ minHeight: '100vh', background: '#F0EEFF', padding: '20px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: '#2D3436' }}>Welcome, {user.name} 👋</h2>
            <button onClick={logout} style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', background: '#FF7675', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
          </div>

          <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginTop: '10px' }}>
            <h3 style={{ marginTop: 0 }}>{editId ? 'Note Edit Karo ✏️' : 'Naya Note Likho ✍️'}</h3>
            <form onSubmit={addNote} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input style={inputStyle} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <input style={inputStyle} placeholder="Note likho..." value={text} onChange={(e) => setText(e.target.value)} required />
              <button type="submit" style={btnStyle}>{editId ? 'Update Karo' : 'Add Note'}</button>
              {editId && <button type="button" onClick={() => { setEditId(null); setTitle(''); setText(''); }} style={{ ...btnStyle, background: '#636E72' }}>Cancel</button>}
            </form>
          </div>

          <h3 style={{ marginTop: '25px' }}>Mere Notes ({notes.length}) 📝</h3>
          {notes.length === 0 && <p style={{ color: '#636E72' }}>Abhi koi note nahi hai, upar se likho.</p>}
          {notes.map((n) => (
            <div key={n._id} style={{ background: 'white', padding: '16px', borderRadius: '14px', margin: '12px 0', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><b style={{ fontSize: '17px' }}>{n.title}</b><p style={{ margin: '5px 0 0', color: '#636E72' }}>{n.text}</p></div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => startEdit(n)} style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', background: '#00B894', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Edit</button>
                <button onClick={() => deleteNote(n._id)} style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', background: '#FF7675', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F0EEFF', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', padding: '20px' }}>
      <div style={{ background: 'white', padding: '30px', borderRadius: '20px', width: '100%', maxWidth: '350px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', color: '#2D3436' }}>{isLogin ? 'Welcome Back 👋' : 'Naya Account 🚀'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          {!isLogin && <input style={inputStyle} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />}
          <input style={inputStyle} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" style={btnStyle}>{isLogin ? 'Login' : 'Register'}</button>
        </form>
        <p style={{ color: 'green', textAlign: 'center' }}>{msg}</p>
        <button onClick={() => setIsLogin(!isLogin)} style={{ width: '100%', background: 'none', border: 'none', color: '#6C5CE7', cursor: 'pointer', fontWeight: 'bold' }}>
          {isLogin ? 'Naya account banana hai? Register karo' : 'Pehle se account hai? Login karo'}
        </button>
      </div>
    </div>
  );
}
export default App;