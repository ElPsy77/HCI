import { Tabs } from 'expo-router/tabs';
import { useLayout } from '../../components/layout';
import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  const { tablet } = useLayout();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, tabBarPosition: tablet ? 'left' : 'bottom' }}
      backBehavior="history"
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="schedule" />
      <Tabs.Screen name="tasks" />
      <Tabs.Screen name="map" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
