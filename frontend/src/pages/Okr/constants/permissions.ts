import {
  ROLE_CUSTOMER_EMPLOYEE,
  ROLE_CUSTOMER_EMPLOYEE_LEADER,
  ROLE_CUSTOMER_HR_ANALYST,
  ROLE_CUSTOMER_HR_LEADER,
  ROLE_CUSTOMER_HR_MANAGER,
  ROLE_CUSTOMER_MANAGER,
  ROLE_PLATFORM_MANAGER_ADMIN,
} from '@/constants/permissionBase';

/**
 * Papéis que enxergam o módulo de OKR — os mesmos aceitos pelos endpoints de
 * leitura da API (GET /Okr/cycles, GET /Okr, GET /Okr/{id}).
 */
export const okrReadPermission = [
  ROLE_PLATFORM_MANAGER_ADMIN,
  ROLE_CUSTOMER_MANAGER,
  ROLE_CUSTOMER_HR_MANAGER,
  ROLE_CUSTOMER_HR_LEADER,
  ROLE_CUSTOMER_HR_ANALYST,
  ROLE_CUSTOMER_EMPLOYEE_LEADER,
  ROLE_CUSTOMER_EMPLOYEE,
];

/**
 * Criar ciclo de metas é mais restrito que ler: `customer_employee_leader` e
 * `customer_employee` recebem 403 no POST /Okr/cycles, então a ação nem é
 * oferecida a eles.
 */
export const okrCycleWritePermission = [
  ROLE_PLATFORM_MANAGER_ADMIN,
  ROLE_CUSTOMER_MANAGER,
  ROLE_CUSTOMER_HR_MANAGER,
  ROLE_CUSTOMER_HR_LEADER,
  ROLE_CUSTOMER_HR_ANALYST,
];
