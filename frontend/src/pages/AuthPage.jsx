import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  if (user) return <Navigate to="/dashboard" />;

  const submit = async (e) => {
    e.preventDefault();
    if (isRegister) await register(form);
    else await login(form);
  };

  return (
    <section className="panel">
      <h2>{isRegister ? 'Cadastro' : 'Login'}</h2>
      <form onSubmit={submit}>
        {isRegister && <input placeholder="Nome" onChange={(e) => setForm({ ...form, name: e.target.value })} />}
        <input type="email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Senha" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Continuar</button>
      </form>
      <button onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Já tenho conta' : 'Criar conta'}
      </button>
    </section>
  );
}
