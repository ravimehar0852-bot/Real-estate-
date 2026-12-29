// web3forms.com se free access key lekar yahan likhein
const KEY = '';
export function notify(data) {
  if (!KEY) return;
  fetch('https://api.web3forms.com/submit', {
    method: 'POST', keepalive: true,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: KEY, subject: 'Nayi enquiry: ' + data.name, from_name: 'FDR Website',
      Name: data.name, Phone: data.phone, Details: data.message, Source: data.source })
  }).catch(console.error);
}
