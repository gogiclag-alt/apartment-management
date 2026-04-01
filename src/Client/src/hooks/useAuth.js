import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
} from '../store/api/authApi';
import { setCredentials, clearCredentials } from '../store/slices/authSlice';
import { storage } from '../utils/storage';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [loginMutation] = useLoginMutation();
  const [registerMutation] = useRegisterMutation();
  const [logoutMutation] = useLogoutMutation();
  const { refetch: fetchCurrentUser } = useGetCurrentUserQuery(undefined, {
    skip: !isAuthenticated,
  });

  const login = useCallback(async (credentials) => {
    try {
      const result = await loginMutation(credentials).unwrap();
      dispatch(setCredentials(result));
      navigate('/dashboard');
      return { success: true };
    } catch (error) {
      dispatch(clearCredentials());
      return { success: false, error: error?.data?.message || 'Login failed' };
    }
  }, [loginMutation, dispatch, navigate]);

  const register = useCallback(async (userData) => {
    try {
      const result = await registerMutation(userData).unwrap();
      dispatch(setCredentials(result));
      navigate('/dashboard');
      return { success: true };
    } catch (error) {
      dispatch(clearCredentials());
      return { success: false, error: error?.data?.message || 'Registration failed' };
    }
  }, [registerMutation, dispatch, navigate]);

  const logout = useCallback(async () => {
    try {
      await logoutMutation().unwrap();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch(clearCredentials());
      storage.clear();
      navigate('/login');
    }
  }, [logoutMutation, dispatch, navigate]);

  const checkAuth = useCallback(async () => {
    if (!isAuthenticated) return false;
    try {
      await fetchCurrentUser();
      return true;
    } catch {
      dispatch(clearCredentials());
      storage.clear();
      navigate('/login');
      return false;
    }
  }, [isAuthenticated, fetchCurrentUser, dispatch, navigate]);

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    checkAuth,
  };
};