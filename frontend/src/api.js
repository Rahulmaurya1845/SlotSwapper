const BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

function authHeaders(token){
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };
}

export async function signup(name,email,password){
  const res = await fetch(BASE + '/api/auth/signup', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ name,email,password })});
  return res.json();
}

export async function login(email,password){
  const res = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ email,password })});
  return res.json();
}

export async function createEvent(token, event){
  const res = await fetch(BASE + '/api/events', { method: 'POST', headers: authHeaders(token), body: JSON.stringify(event) });
  return res.json();
}

export async function getMyEvents(token){
  const res = await fetch(BASE + '/api/events/me', { headers: authHeaders(token) });
  return res.json();
}

export async function updateEvent(token,id,body){
  const res = await fetch(BASE + '/api/events/' + id, { method: 'PUT', headers: authHeaders(token), body: JSON.stringify(body) });
  return res.json();
}

export async function getSwappableSlots(token){
  const res = await fetch(BASE + '/api/swaps/swappable-slots', { headers: authHeaders(token) });
  return res.json();
}

export async function createSwapRequest(token, mySlotId, theirSlotId){
  const res = await fetch(BASE + '/api/swaps/request', { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ mySlotId, theirSlotId }) });
  return res.json();
}

export async function getMyRequests(token){
  const res = await fetch(BASE + '/api/swaps/my-requests', { headers: authHeaders(token) });
  return res.json();
}

export async function respondSwap(token, requestId, accept){
  const res = await fetch(BASE + '/api/swaps/response/' + requestId, { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ accept }) });
  return res.json();
}
