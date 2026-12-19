function time_string(unix_time) {
  const now = Date.now() / 1000; // Current time in Unix timestamp (seconds)
  const diff = now - unix_time; // Time difference in seconds
  // If the time difference is less than a minute
  if (diff < 60) {
    return 'şimdi';
  }
  
  // If the time difference is less than an hour
  if (diff < 3600) {
    const minutes = Math.floor(diff / 60);
    return minutes === 1 ? '1 dakika önce' : `${minutes} dakika önce`;
  }
  
  // If the time difference is less than a day
  if (diff < 86400) { // 24 hours in seconds
    const hours = Math.floor(diff / 3600);
    return hours === 1 ? '1 saat önce' : `${hours} saat önce`;
  }
  
  // If the time difference is less than a week
  if (diff < 604800) { // 7 days in seconds
    const days = Math.floor(diff / 86400);
    return days === 1 ? '1 gün önce' : `${days} gün önce`;
  }
  
  // If the time difference is less than a month
  if (diff < 2592000) { // 30 days in seconds
    const weeks = Math.floor(diff / 604800);
    return weeks === 1 ? '1 hafta önce' : `${weeks} hafta önce`;
  }
  
  // If the time difference is less than a year
  if (diff < 31536000) { // 365 days in seconds
    const months = Math.floor(diff / 2592000);
    return months === 1 ? '1 ay önce' : `${months} ay önce`;
  }
  
  // Otherwise return the specific date
  const date = new Date(unix_time * 1000); // Convert to milliseconds
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return date.toLocaleString('tr-TR', options); // Format for Turkish
}