import { Redirect } from 'expo-router';

export default function Index() {
  // Redirige la ruta inicial '/' hacia la que armaste internamente en 'menu/page'
  return <Redirect href="/menu/page" />;
}
