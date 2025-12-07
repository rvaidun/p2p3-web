import { cookies } from 'next/headers';
import PageInit from './page-init';

export default async function Home() {
  const cookieStore = await cookies();
  const playerNameCookie = cookieStore.get('p2p3-poker-player-name');
  const initialPlayerName = playerNameCookie?.value || '';

  return <PageInit initialPlayerName={initialPlayerName} />;
}

