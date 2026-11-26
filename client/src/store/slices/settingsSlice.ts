import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Settings } from '@/types';
import { fetchPublicSettings } from '@/services/api';

export interface SettingsState {
  data: Settings | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: SettingsState = {
  data: null,
  status: 'idle',
  error: null,
};

export const fetchSettings = createAsyncThunk<Settings, void, { state: { settings: SettingsState } }>(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchPublicSettings();
      return data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to fetch business settings'
      );
    }
  },
  {
    // Avoid duplicate requests if already loading or already succeeded
    condition: (_, { getState }) => {
      const { settings } = getState();
      if (settings.status === 'loading') {
        return false;
      }
      return true;
    },
  }
);

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action: PayloadAction<Settings>) => {
        state.status = 'succeeded';
        state.data = action.payload;
        state.error = null;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || action.error.message || 'Failed to fetch settings';
        // Note: state.data is preserved if it already had valid settings
      });
  },
});

// Selectors
export const selectSettingsState = (state: { settings: SettingsState }) => state.settings;
export const selectBusiness = (state: { settings: SettingsState }) => state.settings.data;
export const selectSettingsStatus = (state: { settings: SettingsState }) => state.settings.status;
export const selectSettingsError = (state: { settings: SettingsState }) => state.settings.error;

// Helper utilities for telephone & WhatsApp formatting
export const formatPhoneLink = (phone?: string): string => {
  if (!phone) return '';
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
};

export const formatWhatsAppLink = (whatsapp?: string, message?: string): string => {
  if (!whatsapp) return '';
  const digitsOnly = whatsapp.replace(/\D/g, '');
  const baseUrl = `https://wa.me/${digitsOnly}`;
  if (message) {
    return `${baseUrl}?text=${encodeURIComponent(message)}`;
  }
  return baseUrl;
};

export default settingsSlice.reducer;
