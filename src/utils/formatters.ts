/**
 * Formatting utilities for Sentry UI and logs.
 */

/**
 * Format token count into human-readable string.
 * @example formatTokens(1500) => "1.5K"
 */
export function formatTokens(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  }
  return count.toString();
}

/**
 * Format cost in USD.
 * @example formatCost(1.50) => "$1.50"
 */
export function formatCost(usd: number): string {
  return `$${usd.toFixed(2)}`;
}

/**
 * Format duration in seconds to human-readable string.
 * @example formatDuration(125) => "2m 5s"
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

/**
 * Format percentage for display.
 * @example formatPercent(45.6789) => "45.68%"
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Format memory in bytes to human-readable string.
 * @example formatMemory(1073741824) => "1.00 GB"
 */
export function formatMemory(bytes: number): string {
  const gb = bytes / 1_073_741_824;
  if (gb >= 1) return `${gb.toFixed(2)} GB`;

  const mb = bytes / 1_048_576;
  if (mb >= 1) return `${mb.toFixed(2)} MB`;

  const kb = bytes / 1024;
  if (kb >= 1) return `${kb.toFixed(2)} KB`;

  return `${bytes} B`;
}

/**
 * Format ISO timestamp to readable date string.
 * @example formatDate("2024-04-16T14:53:48Z") => "Apr 16, 2:53 PM"
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
