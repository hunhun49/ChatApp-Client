import {
  providerLogin,
  completeSignup,
  fetchChannels,
  fetchChannelMessages,
} from "./api/chatApi.js";
import { createChatSocket } from "./socket/chatSocket.js";

const config = window.__APP_CONFIG__;

const providerLabels = {
  google: "구글",
  apple: "애플",
  kakaotalk: "카카오톡",
};

const state = {
  token: "",
  user: null,
  channels: [],
  selectedChannelNo: null,
  socket: null,
  pendingProvider: "",
  pendingSnsSub: "",
};

const loginView = document.getElementById("login-view");
const chatView = document.getElementById("chat-view");
const providerButtonGroup = document.getElementById("provider-button-group");
const nicknameInput = document.getElementById("nickname-input");
const providerLoginButtons = document.querySelectorAll(".provider-login-button");
const credentialPanel = document.getElementById("credential-panel");
const credentialTitle = document.getElementById("credential-title");
const credentialForm = document.getElementById("credential-form");
const emailInput = document.getElementById("email-input");
const passwordInput = document.getElementById("password-input");
const credentialCancelButton = document.getElementById("credential-cancel-button");
const nicknamePanel = document.getElementById("nickname-panel");
const nicknameForm = document.getElementById("nickname-form");
const userInfo = document.getElementById("user-info");

const loadChannelsButton = document.getElementById("load-channels-button");
const channelSelect = document.getElementById("channel-select");
const joinChannelButton = document.getElementById("join-channel-button");

const chatList = document.getElementById("chat-list");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");

function appendChat(message) {
  const li = document.createElement("li");
  li.className = "chat-item";
  li.innerHTML = `<div>${message.message}</div><div class="meta">${message.nickname} · ${new Date(
    message.createdAt
  ).toLocaleString()}</div>`;
  chatList.appendChild(li);
  chatList.scrollTop = chatList.scrollHeight;
}

function setChat(messages) {
  chatList.innerHTML = "";
  for (const message of messages) {
    appendChat(message);
  }
}

function resetLoginFlowState() {
  state.pendingProvider = "";
  state.pendingSnsSub = "";
  credentialPanel.classList.add("hidden");
  nicknamePanel.classList.add("hidden");
  providerButtonGroup.classList.remove("hidden");
  credentialForm.reset();
  nicknameForm.reset();
}

function updateLoginUi() {
  if (!state.user) {
    loginView.classList.remove("hidden");
    chatView.classList.add("hidden");
    resetLoginFlowState();
    loadChannelsButton.disabled = true;
    channelSelect.disabled = true;
    joinChannelButton.disabled = true;
    messageInput.disabled = true;
    sendButton.disabled = true;
    return;
  }

  loginView.classList.add("hidden");
  chatView.classList.remove("hidden");
  userInfo.textContent = `로그인됨: ${state.user.nickname} (USER_NO: ${state.user.userNo})`;
  loadChannelsButton.disabled = false;
}

function finishLogin(loginResponse) {
  state.token = loginResponse.token;
  state.user = loginResponse.user;
  updateLoginUi();
  connectSocket();
}

function showCredentialPanel(provider) {
  state.pendingProvider = provider;
  state.pendingSnsSub = "";
  providerButtonGroup.classList.add("hidden");
  nicknamePanel.classList.add("hidden");
  credentialPanel.classList.remove("hidden");
  credentialTitle.textContent = `${providerLabels[provider]} 계정 이메일/비밀번호를 입력해 주세요.`;
  credentialForm.reset();
  emailInput.focus();
}

function showNicknamePanel(provider, snsSub) {
  state.pendingProvider = provider;
  state.pendingSnsSub = snsSub;
  credentialPanel.classList.add("hidden");
  nicknamePanel.classList.remove("hidden");
  nicknameForm.reset();
  nicknameInput.focus();
}

function updateChannelUi() {
  channelSelect.innerHTML = "";
  for (const channel of state.channels) {
    const option = document.createElement("option");
    option.value = String(channel.channelNo);
    option.textContent = `${channel.channelNo} - ${channel.channelName}`;
    channelSelect.appendChild(option);
  }
  channelSelect.disabled = state.channels.length === 0;
  joinChannelButton.disabled = state.channels.length === 0;
}

function connectSocket() {
  if (state.socket) {
    state.socket.disconnect();
  }

  state.socket = createChatSocket({
    socketUrl: config.socketUrl,
    token: state.token,
    onConnectError: (error) => {
      alert(`Socket connect failed: ${error.message}`);
    },
    onHistory: ({ channelNo, messages }) => {
      if (Number(channelNo) === state.selectedChannelNo) {
        setChat(messages);
      }
    },
    onMessage: (message) => {
      if (Number(message.channelNo) === state.selectedChannelNo) {
        appendChat(message);
      }
    },
  });
}

credentialForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.pendingProvider) {
    alert("로그인 제공자를 다시 선택해 주세요.");
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  if (!email || !password) {
    alert("email과 password를 입력해 주세요.");
    return;
  }

  try {
    const response = await providerLogin(config.apiBaseUrl, {
      provider: state.pendingProvider,
      email,
      password,
    });

    if (response.requiresNickname) {
      showNicknamePanel(response.provider, response.snsSub);
      return;
    }

    finishLogin(response);
  } catch (error) {
    alert(error.message);
  }
});

credentialCancelButton.addEventListener("click", () => {
  resetLoginFlowState();
});

nicknameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.pendingProvider || !state.pendingSnsSub) {
    alert("로그인 절차를 다시 시작해 주세요.");
    resetLoginFlowState();
    return;
  }

  const nickname = nicknameInput.value.trim();
  if (!nickname) {
    alert("nickname을 입력해 주세요.");
    return;
  }

  try {
    const response = await completeSignup(config.apiBaseUrl, {
      provider: state.pendingProvider,
      snsSub: state.pendingSnsSub,
      nickname,
    });
    finishLogin(response);
  } catch (error) {
    alert(error.message);
  }
});

for (const button of providerLoginButtons) {
  button.addEventListener("click", () => {
    showCredentialPanel(button.dataset.provider);
  });
}

loadChannelsButton.addEventListener("click", async () => {
  try {
    const response = await fetchChannels(config.apiBaseUrl, state.token);
    state.channels = response.channels;
    updateChannelUi();
  } catch (error) {
    alert(error.message);
  }
});

joinChannelButton.addEventListener("click", async () => {
  const channelNo = Number(channelSelect.value);
  if (!Number.isInteger(channelNo) || channelNo <= 0) {
    return;
  }

  state.selectedChannelNo = channelNo;

  try {
    const response = await fetchChannelMessages(
      config.apiBaseUrl,
      state.token,
      channelNo
    );
    setChat(response.messages);

    if (!state.socket) {
      throw new Error("Socket is not connected");
    }

    await state.socket.joinChannel(channelNo);
    messageInput.disabled = false;
    sendButton.disabled = false;
  } catch (error) {
    alert(error.message);
  }
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.socket) {
    return;
  }

  try {
    await state.socket.sendMessage(state.selectedChannelNo, messageInput.value);
    messageInput.value = "";
  } catch (error) {
    alert(error.message);
  }
});

updateLoginUi();
