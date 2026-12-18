import { Slot } from 'expo-router';
import { AdminShell } from '../../components/admin/Shell';

export default function AdminLayout() {
  return (
    <AdminShell>
      <Slot />
    </AdminShell>
  );
}
