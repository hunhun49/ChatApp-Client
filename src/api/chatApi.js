function buildAuthHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

async function providerLogin(apiBaseUrl, payload) {
  return requestJson(`${apiBaseUrl}/api/auth/provider-login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

async function completeSignup(apiBaseUrl, payload) {
  return requestJson(`${apiBaseUrl}/api/auth/complete-signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

async function fetchChannels(apiBaseUrl, token) {
  return requestJson(`${apiBaseUrl}/api/channels`, {
    method: "GET",
    headers: buildAuthHeaders(token),
  });
}

async function fetchChannelMessages(apiBaseUrl, token, channelNo) {
  return requestJson(`${apiBaseUrl}/api/channels/${channelNo}/messages`, {
    method: "GET",
    headers: buildAuthHeaders(token),
  });
}

export { providerLogin, completeSignup, fetchChannels, fetchChannelMessages };
