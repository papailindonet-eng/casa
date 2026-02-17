import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function AdminPage() {
  const [stats, setStats] = useState({ users: 0, bets: 0, volume: 0, houseProfit: 0 });
  const [eventForm, setEventForm] = useState({
    sport: 'futebol',
    homeTeam: '',
    awayTeam: '',
    startsAt: '',
    odds: [
      { market: 'home', value: 1.8 },
      { market: 'draw', value: 3.2 },
      { market: 'away', value: 2.4 },
    ],
  });
  const [settleForm, setSettleForm] = useState({ eventId: '', result: 'home' });

  const loadStats = async () => {
    const { data } = await api.get('/admin/stats');
    setStats(data);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const createEvent = async (e) => {
    e.preventDefault();
    await api.post('/admin/events', eventForm);
    alert('Evento criado');
    loadStats();
  };

  const settle = async (e) => {
    e.preventDefault();
    await api.post('/admin/settle', settleForm);
    alert('Evento encerrado');
  };

  return (
    <section className="panel">
      <h2>Admin Dashboard</h2>
      <p>Usuários: {stats.users} | Apostas: {stats.bets}</p>
      <p>Volume: {stats.volume} | Lucro da casa: {stats.houseProfit}</p>

      <h3>Criar evento</h3>
      <form onSubmit={createEvent}>
        <input placeholder="Time casa" onChange={(e) => setEventForm({ ...eventForm, homeTeam: e.target.value })} />
        <input placeholder="Time fora" onChange={(e) => setEventForm({ ...eventForm, awayTeam: e.target.value })} />
        <input type="datetime-local" onChange={(e) => setEventForm({ ...eventForm, startsAt: e.target.value })} />
        <button type="submit">Criar</button>
      </form>

      <h3>Encerrar evento</h3>
      <form onSubmit={settle}>
        <input placeholder="Event ID" onChange={(e) => setSettleForm({ ...settleForm, eventId: e.target.value })} />
        <select onChange={(e) => setSettleForm({ ...settleForm, result: e.target.value })}>
          <option value="home">Casa</option>
          <option value="draw">Empate</option>
          <option value="away">Fora</option>
        </select>
        <button type="submit">Encerrar</button>
      </form>
    </section>
  );
}
