import { colors } from '../../theme';
import type {
  TransactionStatus,
  TransactionType,
} from '../../types/transactions';
import type { HttpMethod } from './endpoints';

export const methodColors: Record<HttpMethod, string> = {
  GET: colors.comment,
  POST: colors.accent,
};

export const transactionTypeColors: Record<TransactionType, string> = {
  DEPOSIT: colors.comment,
  WITHDRAWAL: colors.string,
  TRANSFER: colors.accent,
};

export const transactionStatusColors: Record<TransactionStatus, string> = {
  COMPLETED: colors.comment,
  PENDING: colors.number,
  FAILED: colors.string,
};

export function statusColor(status: number | null): string {
  if (status === null) return colors.muted;
  if (status < 300) return colors.comment;
  if (status < 500) return colors.number;
  return colors.string;
}

// fundos de badges/itens selecionados (~12% da cor)
export { tint } from '../../theme';

export const inputStyle = {
  backgroundColor: colors.bg,
  border: `1px solid ${colors.border}`,
  color: colors.text,
};
