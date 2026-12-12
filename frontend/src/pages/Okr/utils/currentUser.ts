import { getUserLocalStorage } from '@/services/localStorage';
import { getUserIdEmployee } from '@/utils/getUserIdEmployee';
import { OkrOwner } from '../models';

/**
 * Identidade do usuário logado. Não há (nem haverá) endpoint: na API ela sai
 * das claims do token (IdEmployee); no front, da sessão em localStorage.
 */
export const getCurrentOkrUser = (): OkrOwner => {
  const user = getUserLocalStorage();
  return {
    idEmployee: getUserIdEmployee() ?? '',
    name: user?.fullName ?? '',
  };
};
