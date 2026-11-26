import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
import { selectBusiness, selectSettingsState } from './slices/settingsSlice';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useBusinessSettings = () => {
  const settingsState = useAppSelector(selectSettingsState);
  const business = useAppSelector(selectBusiness);

  return {
    business,
    status: settingsState.status,
    loading: settingsState.status === 'loading',
    error: settingsState.error,
  };
};
