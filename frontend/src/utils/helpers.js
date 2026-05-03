import { format, isPast, formatDistanceToNow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return 'No due date';
  return format(new Date(date), 'MMM dd, yyyy h:mm a');
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'Done') return false;
  return isPast(new Date(dueDate));
};

export const timeAgo = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'Todo': return { bg: '#1e3a5f', text: '#60a5fa', border: '#2563eb' };
    case 'In Progress': return { bg: '#3b2200', text: '#fb923c', border: '#ea580c' };
    case 'Done': return { bg: '#052e16', text: '#4ade80', border: '#16a34a' };
    default: return { bg: '#1f2937', text: '#9ca3af', border: '#4b5563' };
  }
};

export const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.msg ||
    error?.message ||
    'Something went wrong'
  );
};
