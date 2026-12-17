import { Redirect } from 'expo-router';
import { useStore } from '../state/store';

export default function Index() {
  const { loggedIn } = useStore();
  return <Redirect href={loggedIn ? '/home' : '/login'} />;
}
