import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { AuthContextType, User } from '@/types/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

WebBrowser.maybeCompleteAuthSession();

const STORAGE_KEYS = {
  USER: 'auth_user',
  ACCESS_TOKEN: 'auth_access_token',
};

const GOOGLE_CLIENT_ID = Platform.select({
  web: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB,
  default: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
});

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const discovery = AuthSession.useAutoDiscovery('https://accounts.google.com');

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID || '',
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri({
        scheme: 'com.goaltracker.app',
      }),
      responseType: AuthSession.ResponseType.Code,
      extraParams: {
        access_type: 'offline',
      },
    },
    discovery
  );

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const [storedUser, storedToken] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
      ]);

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserInfo = async (accessToken: string): Promise<User> => {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user info');
    }

    const data = await response.json();
    
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      picture: data.picture,
      createdAt: new Date().toISOString(),
    };
  };

  const storeAuthData = async (userData: User, accessToken: string) => {
    if (!userData?.id?.trim() || userData.id.length > 100) return;
    if (!accessToken?.trim() || accessToken.length > 2000) return;
    
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData)),
      AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
    ]);
  };

  const handleAuthResponseCallback = useCallback(async (authResponse: AuthSession.AuthSessionResult) => {
    if (authResponse.type !== 'success' || !discovery) return;

    try {
      setIsLoading(true);
      
      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          clientId: GOOGLE_CLIENT_ID || '',
          code: authResponse.params.code,
          extraParams: {
            code_verifier: request?.codeVerifier || '',
          },
          redirectUri: AuthSession.makeRedirectUri({
            scheme: 'com.goaltracker.app',
          }),
        },
        discovery
      );

      if (tokenResponse.accessToken) {
        const userInfo = await fetchUserInfo(tokenResponse.accessToken);
        await storeAuthData(userInfo, tokenResponse.accessToken);
        setUser(userInfo);
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [request?.codeVerifier, discovery]);

  useEffect(() => {
    if (response?.type === 'success') {
      handleAuthResponseCallback(response);
    }
  }, [response, handleAuthResponseCallback]);

  const signIn = useCallback(async () => {
    try {
      setIsLoading(true);
      await promptAsync();
    } catch (error) {
      console.error('Sign in error:', error);
      setIsLoading(false);
    }
  }, [promptAsync]);

  const signOut = useCallback(async () => {
    try {
      setIsLoading(true);
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
        AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
      ]);
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    await loadStoredAuth();
  }, []);

  return useMemo((): AuthContextType => ({
    user,
    isAuthenticated: !!user,
    isLoading,
    signIn,
    signOut,
    refreshAuth,
  }), [user, isLoading, signIn, signOut, refreshAuth]);
});