import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

const socket = io('http://localhost:4000', { autoConnect: false });

export default function HomePage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [stakes, setStakes] = useState({});

  const loadEvents = async () => {
    const { data } = await api.get('/events');
    setEvents(data);
  };

  useEffect(() => {
    loadEvents();
    socket.connect();
    socket.on('event:updated', loadEvents);
    socket.on('odds:update', loadEvents);
    return () => {
      socket.off('event:updated', loadEvents);
      socket.off('odds:update', loadEvents);
    };
  }, []);

  const placeBet = async (eventId, market) => {
    await api.post('/bets', { eventId, market, stake: Number(stakes[`${eventId}-${market}`] || 0) });
    alert('Aposta registrada');
  };

  return (
    <section>
      <h2>Eventos esportivos</h2>
      <div className="cards">
        {events.map((event) => (
          <article className="card" key={event.id}>
            <h3>{event.home_team} x {event.away_team}</h3>
            <small>Status: {event.status}</small>
            <div className="odds-grid">
              {(event.odds || []).filter(Boolean).map((odd) => (
                <div key={odd.market}>
                  <p>{odd.market} @ {odd.value}</p>
                  <input
                    type="number"
                    min="1"
                    placeholder="Valor"
                    onChange={(e) => setStakes({ ...stakes, [`${event.id}-${odd.market}`]: e.target.value })}
                  />
                  <button disabled={!user || event.status === 'closed'} onClick={() => placeBet(event.id, odd.market)}>
                    Apostar
                  </button>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
