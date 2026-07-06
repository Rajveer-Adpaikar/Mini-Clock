const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const dateEl = document.getElementById('date');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

let timeOffset = 0;
let localTime = new Date();

function pad(num) {
  return num.toString().padStart(2, '0');
}

function formatDate(date) {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-IN', options);
}

function updateDisplay() {
  const now = new Date(localTime.getTime() + timeOffset);

  hoursEl.textContent = pad(now.getHours());
  minutesEl.textContent = pad(now.getMinutes());
  secondsEl.textContent = pad(now.getSeconds());
  dateEl.textContent = formatDate(now);
}

function updateTime() {
  localTime = new Date();
  updateDisplay();
}

function setStatus(status, text) {
  statusDot.className = 'status-dot ' + status;
  statusText.textContent = text;
}

async function syncTime() {
  const apis = [
    'https://worldtimeapi.org/api/timezone/Asia/Kolkata',
    'https://time.google.com'
  ];

  for (const apiUrl of apis) {
    try {
      setStatus('syncing', 'Syncing with internet...');

      if (apiUrl.includes('worldtimeapi')) {
        const response = await fetch(apiUrl, {
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000)
        });
        if (response.ok) {
          const data = await response.json();
          const serverTime = new Date(data.datetime);
          timeOffset = serverTime.getTime() - localTime.getTime();
          setStatus('synced', 'Time synced via WorldTimeAPI');
          updateDisplay();
          return;
        }
      } else if (apiUrl.includes('time.google.com')) {
        const response = await fetch(apiUrl, {
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000)
        });
        const serverTime = new Date(response.headers.get('date'));
        if (!isNaN(serverTime.getTime())) {
          timeOffset = serverTime.getTime() - localTime.getTime();
          setStatus('synced', 'Time synced via Google');
          updateDisplay();
          return;
        }
      }
    } catch (e) {
      console.log(`Failed to sync with ${apiUrl}:`, e.message);
      continue;
    }
  }

  // Fallback: use browser's local time with IST offset
  const localOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const now = new Date();
  const utcTime = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
  timeOffset = (utcTime + localOffset) - now.getTime();
  setStatus('synced', 'Using local time (timezone: Asia/Kolkata)');
  updateDisplay();
}

// Initial sync
syncTime();

// Update every second
setInterval(updateTime, 1000);

// Re-sync every 5 minutes
setInterval(syncTime, 5 * 60 * 1000);
