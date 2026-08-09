import { API_BASE_URL } from '../constants/api';

export interface HealthProfilePayload {
  user_id: string;
  goal: string;
  height_cm: number;
  weight_kg: number;
  age: number;
  gender: string;
  activity_level: string;
  notification_enabled: boolean;
  reminder_time: string | null;
}

const requestJson = async (url: string, options: RequestInit = {}, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    console.log('[API] Response Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[API] Error Data:', errorData);
      const error = new Error(errorData.detail || errorData.message || `Request failed with status ${response.status}`);
      (error as any).status = response.status;
      throw error;
    }

    return response.json();
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error('The request timed out. Please try again.');
    }
    console.error('[API] Request Error:', error);
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const onboardingApi = {
  async getProfile(userId: string) {
    const url = `${API_BASE_URL}/onboarding/profile/${userId}`;
    console.log('[API] GET Profile:', url);
    try {
      return await requestJson(url, { method: 'GET' });
    } catch (error: any) {
      if (error?.status === 404) {
        return null;
      }
      console.error('[API] GET Profile Error:', error);
      throw error;
    }
  },

  async createProfile(data: HealthProfilePayload) {
    const url = `${API_BASE_URL}/onboarding/profile`;
    console.log('[API] POST Profile:', url, 'Data:', data);
    return requestJson(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  },

  async updateProfile(userId: string, data: Partial<HealthProfilePayload>) {
    const url = `${API_BASE_URL}/onboarding/profile/${userId}`;
    console.log('[API] PUT Profile:', url, 'Data:', data);
    return requestJson(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }
};
