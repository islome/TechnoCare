export function timeAgoLocal(timestamp) {
  if (!timestamp) return "";

  const past = new Date(timestamp);

  past.setHours(past.getHours() + 5);

  const now = new Date();
  const diffMs = now - past;

  if (diffMs < 0) return "just now";

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 45) return "just now";
  if (seconds < 90) return "1 minute ago";
  if (minutes < 60) return `${minutes} minutes ago`;
  if (minutes < 120) return "1 hour ago";
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1)
    return `Yesterday at ${past.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  if (days < 7) return `${days} days ago`;

  return past.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
