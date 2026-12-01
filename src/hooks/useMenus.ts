
import { useState, useEffect } from 'react';
import { fetchData } from '@/services/api';
import defaultMenus from '../../backend/content/menus.json';

export interface MenuItem {
  title: string;
  path: string;
  children?: MenuItem[];
}

export interface MenusState {
  primaryMenuItems: MenuItem[];
  footerMenuItems: MenuItem[];
  isLoading: boolean;
  error: Error | null;
}

export const useMenus = () => {
  const [state, setState] = useState<MenusState>({
    ...defaultMenus,
    isLoading: false,
    error: null,
  });

  const loadMenus = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const menus = await fetchData<Pick<MenusState, 'primaryMenuItems' | 'footerMenuItems'>>('/content/menus');
      setState({ ...menus, isLoading: false, error: null });

    } catch (error) {
      console.error('Erreur lors du chargement des menus:', error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: error instanceof Error ? error : new Error('Erreur lors du chargement des menus')
      }));
    }
  };

  useEffect(() => {
    loadMenus();
  }, []);

  return {
    ...state,
    refetch: loadMenus,
    reloadMenus: loadMenus
  };
};
