const AUTH_URL = 'http://localhost:8081/api/v1/auth';
const WALLET_URL = 'http://localhost:8082/api/v1/wallets';

export async function login(email, password) {
  const response = await fetch(`${AUTH_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Wrong email or password');
  }

  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);

  const name = email.split('@')[0];
  localStorage.setItem('displayName', name.charAt(0).toUpperCase() + name.slice(1));

  return data;
}

export async function register(email, password) {
  const response = await fetch(`${AUTH_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    let message = 'Could not create your account';
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // no readable message from the server, keep the default
    }
    throw new Error(message);
  }

  return response.json();
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
  };
}

export async function getMyWallets() {
  const response = await fetch(WALLET_URL, { headers: authHeaders() });
  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    throw new Error('Could not load your wallets');
  }
  return response.json();
}

export async function createWallet(currency) {
  const response = await fetch(WALLET_URL, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ currency }),
  });
  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    throw new Error('Could not create the wallet');
  }
  return response.json();
}

export async function deposit(walletId, amount, idempotencyKey) {
  const response = await fetch(`${WALLET_URL}/deposit`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ walletId, amount, idempotencyKey }),
  });

  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    let message = 'Deposit failed';
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // no readable message from the server, keep the default
    }
    throw new Error(message);
  }
  return response.json();
}

export async function withdraw(walletId, amount, idempotencyKey) {
  const response = await fetch(`${WALLET_URL}/withdraw`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ walletId, amount, idempotencyKey }),
  });

  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    let message = 'Withdrawal failed';
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // no readable message from the server, keep the default
    }
    throw new Error(message);
  }
  return response.json();
}

export async function transfer(sourceWalletId, destinationWalletId, amount, idempotencyKey) {
  const response = await fetch(`${WALLET_URL}/transfer`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ sourceWalletId, destinationWalletId, amount, idempotencyKey }),
  });

  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    let message = 'Transfer failed';
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // no readable message from the server, keep the default
    }
    throw new Error(message);
  }
  return response.json();
}

export async function getTransactions(walletId, { type, from, to, page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page, size });
  if (type) params.set('type', type);
  if (from) params.set('from', from);
  if (to) params.set('to', to);

  const response = await fetch(`${WALLET_URL}/${walletId}/transactions?${params}`, {
    headers: authHeaders(),
  });

  if (response.status === 401) {
    throw new Error('SESSION_EXPIRED');
  }
  if (!response.ok) {
    throw new Error('Could not load your activity');
  }
  return response.json();
}

export function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('displayName');
}