import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  resetSteadfastValidation,
  resetPathaoValidation,
} from '@/store/storeSettingsSlice';
import { validateSteadfastCredentials, validatePathaoCredentials } from '@/app/[locale]/actions/courierActions';
import { toast } from 'sonner';

interface UseCourierValidationReturn {
  // Steadfast validation
  steadfastValidation: {
    isValidating: boolean;
    isValid: boolean | null;
    balance?: number;
    error?: string;
  };
  validateSteadfast: (apiKey: string, secretKey: string) => Promise<boolean>;
  resetSteadfastValidation: () => void;
  
  // Pathao validation
  pathaoValidation: {
    isValidating: boolean;
    isValid: boolean | null;
    error?: string;
  };
  validatePathao: (clientId: string, clientSecret: string, username: string, password: string) => Promise<boolean>;
  resetPathaoValidation: () => void;
}

export const useCourierValidation = (storeId: number): UseCourierValidationReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const courierValidation = useSelector((state: RootState) => state.storeSettings.courierValidation);

  const validateSteadfast = async (apiKey: string, secretKey: string): Promise<boolean> => {
    if (!storeId) {
      toast.error('Store ID is required');
      return false;
    }

    try {
      const result = await dispatch(validateSteadfastCredentials({ storeId, apiKey, secretKey })).unwrap();
      
      if (result.success) {
        toast.success(`Steadfast credentials are valid! Balance: ${result.balance || 'N/A'}`);
        return true;
      } else {
        toast.error(result.error || 'Invalid Steadfast credentials');
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      toast.error(errorMessage);
      return false;
    }
  };

  const validatePathao = async (clientId: string, clientSecret: string, username: string, password: string): Promise<boolean> => {
    if (!storeId) {
      toast.error('Store ID is required');
      return false;
    }

    try {
      const result = await dispatch(validatePathaoCredentials({ 
        storeId, 
        clientId, 
        clientSecret, 
        username, 
        password 
      })).unwrap();
      
      if (result.success) {
        toast.success('Pathao credentials are valid!');
        return true;
      } else {
        toast.error(result.error || 'Invalid Pathao credentials');
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      toast.error(errorMessage);
      return false;
    }
  };

  const resetSteadfastValidationHandler = () => {
    dispatch(resetSteadfastValidation());
  };

  const resetPathaoValidationHandler = () => {
    dispatch(resetPathaoValidation());
  };

  return {
    steadfastValidation: courierValidation.steadfast,
    validateSteadfast,
    resetSteadfastValidation: resetSteadfastValidationHandler,
    pathaoValidation: courierValidation.pathao,
    validatePathao,
    resetPathaoValidation: resetPathaoValidationHandler,
  };
}; 