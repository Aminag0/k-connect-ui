export function formatDate(dateString: string | Date): string {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  return date.toLocaleDateString('en-PK', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  });
}