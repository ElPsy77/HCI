import { router, useNavigation, usePathname } from 'expo-router';

/**
 * «Назад» внутри вкладки. Если экран открыт с другой вкладки (например, задача
 * из напоминания на главной), под ним в стеке нет предыдущего экрана — тогда
 * возвращаемся к первому экрану текущей вкладки, а не «прыгаем» по истории вкладок.
 */
export function useGoBack() {
  const navigation = useNavigation();
  const pathname = usePathname();
  return () => {
    const state = navigation.getState();
    if (state && state.index > 0) {
      navigation.goBack();
      return;
    }
    const tab = pathname.split('/')[1] || 'home';
    router.replace(`/${tab}`);
  };
}
