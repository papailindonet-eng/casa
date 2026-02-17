import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api/client';

const socket = io('http://localhost:4000', {
  autoConnect: false,
  auth: { token: localStorage.getItem('token') },
});

export default function DashboardPage() {
  const [wallet, setWallet] = useState({ balance: 0 });
  const [bets, setBets] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const refresh = async () => {
    const [{ data: walletData }, { data: betsData }] = await Promise.all([api.get('/wallet'), api.get('/bets')]);
    setWallet(walletData);
    setBets(betsData);
  };

  useEffect(() => {
    refresh();
    socket.connect();
    socket.on('wallet:update', ({ balance }) => setWallet((p) => ({ ...p, balance })));
    socket.on('wallet:refresh', refresh);
    socket.on('bet:settled', (payload) => {
      setNotifications((n) => [...n, `Aposta ${payload.status === 'won' ? 'ganha' : 'perdida'}!`]);
      refresh();
    });
    socket.on('bet:created', refresh);
    return () => {
      socket.off('wallet:update');
      socket.off('wallet:refresh');
      socket.off('bet:settled');
      socket.off('bet:created');
    };
  }, []);

  const [active, settled] = useMemo(
    () => [bets.filter((b) => b.status === 'active'), bets.filter((b) => b.status !== 'active')],
    [bets]
  );

  return (
    <section className="panel">
      <h2>Painel do usuário</h2>
      <p>Saldo atual: R$ {wallet.balance}</p>
      <h3>Apostas ativas</h3>
      {active.map((bet) => <p key={bet.id}>{bet.home_team} x {bet.away_team} | {bet.market} | R$ {bet.stake}</p>)}
      <h3>Apostas encerradas</h3>
      {settled.map((bet) => <p key={bet.id}>{bet.home_team} x {bet.away_team} | {bet.status} | payout: {bet.payout}</p>)}
      <h3>Notificações</h3>
      {notifications.slice(-5).map((n, idx) => <p key={`${n}-${idx}`}>{n}</p>)}
    </section>
  );
}
