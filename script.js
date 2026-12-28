const CLOUD_NAME = 'yeo59le9'.trim();
const UPLOAD_PRESET = 'bgp_videos';
const PAYSTACK_PUBLIC_KEY = 'pk_live_d655b9f192ebcfa13f4d719445c2d6ed7b89c957'.trim();

const toastBox = document.getElementById('toastBox');
const authNavBtn = document.getElementById('authNavBtn');
const authModal = document.getElementById('authModal');
const closeAuthModalBtn = document.getElementById('closeAuthModalBtn');
const authModalTitle = document.getElementById('authModalTitle');
const authForm = document.getElementById('authForm');
const authUsernameInput = document.getElementById('authUsernameInput');
const authEmailInput = document.getElementById('authEmailInput');
const authPasswordInput = document.getElementById('authPasswordInput');
const togglePasswordEyeBtn = document.getElementById('togglePasswordEyeBtn');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authSwitchText = document.getElementById('authSwitchText');
const toggleAuthModeBtn = document.getElementById('toggleAuthModeBtn');

const homeLogoBtn = document.getElementById('homeLogoBtn');
const searchInput = document.getElementById('searchInput');
const openCallNavBtn = document.getElementById('openCallNavBtn');
const toggleStudioBtn = document.getElementById('toggleStudioBtn');
const creatorStudio = document.getElementById('creatorStudio');
const videoForm = document.getElementById('videoForm');
const publishBtn = document.getElementById('publishBtn');
const homeFeedSection = document.getElementById('homeFeedSection');
const videoGrid = document.getElementById('videoGrid');
const filterBtns = document.querySelectorAll('.filter-btn');

const callSection = document.getElementById('callSection');
const closeCallBtn = document.getElementById('closeCallBtn');
const joinPublicCallBtn = document.getElementById('joinPublicCallBtn');
const unlockVipCallBtn = document.getElementById('unlockVipCallBtn');
const callFrameWrapper = document.getElementById('callFrameWrapper');
const jitsiCallFrame = document.getElementById('jitsiCallFrame');

const theaterSection = document.getElementById('theaterSection');
const backHomeBtn = document.getElementById('backHomeBtn');
const deleteActiveBtn = document.getElementById('deleteActiveBtn');
const vipLockScreen = document.getElementById('vipLockScreen');
const unlockVipBtn = document.getElementById('unlockVipBtn');
const playerContainer = document.getElementById('playerContainer');
const mainPlayer = document.getElementById('mainPlayer');
const imageViewerContainer = document.getElementById('imageViewerContainer');
const mainImageViewer = document.getElementById('mainImageViewer');
const activeCategory = document.getElementById('activeCategory');
const activeTitle = document.getElementById('activeTitle');
const activeStats = document.getElementById('activeStats');
const activeStoryBody = document.getElementById('activeStoryBody');

const likeBtn = document.getElementById('likeBtn');
const likeCount = document.getElementById('likeCount');
const whatsappShareBtn = document.getElementById('whatsappShareBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const tipCreatorBtn = document.getElementById('tipCreatorBtn');
const sponsorBanner = document.getElementById('sponsorBanner');
const sponsorBannerText = document.getElementById('sponsorBannerText');

const commentForm = document.getElementById('commentForm');
const commentTextInput = document.getElementById('commentTextInput');
const commentCount = document.getElementById('commentCount');
const commentsList = document.getElementById('commentsList');

let allVideos = JSON.parse(localStorage.getItem('bgp_cached_videos') || '[]');
let currentCategory = 'All';
let searchQuery = '';
let activeVideo = null;
let isRegisterMode = false;
let logoTapCount = 0;
let logoTapTimer = null;
let toastTimer = null;

let isOwnerMode = localStorage.getItem('bgp_owner') === 'true';
let currentUser = JSON.parse(localStorage.getItem('bgp_user') || 'null');

function showToast(msg) {
  toastBox.textContent = msg;
  toastBox.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBox.classList.add('hidden');
  }, 3200);
}

function applyOwnerUI() {
  if (isOwnerMode) {
    toggleStudioBtn.classList.remove('hidden');
    deleteActiveBtn.classList.remove('hidden');
  } else {
    toggleStudioBtn.classList.add('hidden');
    deleteActiveBtn.classList.add('hidden');
  }
}

homeLogoBtn.addEventListener('click', () => {
  logoTapCount += 1;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 1500);

  if (logoTapCount === 5) {
    logoTapCount = 0;
    isOwnerMode = !isOwnerMode;
    localStorage.setItem('bgp_owner', isOwnerMode ? 'true' : 'false');
    applyOwnerUI();
    showToast(isOwnerMode ? '🎬 Owner Studio Unlocked!' : 'Owner Studio Hidden');
    return;
  }

  goHome();
});

togglePasswordEyeBtn.addEventListener('click', () => {
  if (authPasswordInput.type === 'password') {
    authPasswordInput.type = 'text';
    togglePasswordEyeBtn.textContent = '🙈';
  } else {
    authPasswordInput.type = 'password';
    togglePasswordEyeBtn.textContent = '👁️';
  }
});

function updateAccountUI() {
  if (currentUser) {
    authNavBtn.textContent = `🎬 @${currentUser.username}`;
    authNavBtn.classList.add('logged-in');
  } else {
    authNavBtn.textContent = '👤 Sign In';
    authNavBtn.classList.remove('logged-in');
  }
}

authNavBtn.addEventListener('click', () => {
  if (currentUser) {
    if (confirm(`Logged in as @${currentUser.username}. Click OK to Sign Out.`)) {
      currentUser = null;
      localStorage.removeItem('bgp_user');
      updateAccountUI();
      showToast('Signed out');
      if (activeVideo) openVideo(activeVideo);
    }
  } else {
    authModal.classList.remove('hidden');
  }
});

closeAuthModalBtn.addEventListener('click', () => {
  authModal.classList.add('hidden');
});

toggleAuthModeBtn.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  if (isRegisterMode) {
    authModalTitle.textContent = 'Create BGP TV Account';
    authUsernameInput.classList.remove('hidden');
    authUsernameInput.required = true;
    authSubmitBtn.textContent = 'Create Account';
    authSwitchText.textContent = 'Already have an account?';
    toggleAuthModeBtn.textContent = 'Sign In';
  } else {
    authModalTitle.textContent = 'Sign In to BGP TV';
    authUsernameInput.classList.add('hidden');
    authUsernameInput.required = false;
    authSubmitBtn.textContent = 'Sign In';
    authSwitchText.textContent = 'New to BGP TV?';
    toggleAuthModeBtn.textContent = 'Create an Account';
  }
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const endpoint = isRegisterMode ? '/api/register' : '/api/login';
  const body = {
    email: authEmailInput.value,
    password: authPasswordInput.value
  };
  if (isRegisterMode) {
    body.username = authUsernameInput.value;
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    if (res.ok) {
      currentUser = data;
      localStorage.setItem('bgp_user', JSON.stringify(currentUser));
      authForm.reset();
      authModal.classList.add('hidden');
      updateAccountUI();
      showToast(`Welcome @${currentUser.username}!`);
      if (activeVideo) openVideo(activeVideo);
    } else {
      showToast(data.error || 'Authentication failed');
    }
  } catch (err) {
    showToast('Network error. Please try again.');
  }
});

function goHome() {
  mainPlayer.pause();
  mainPlayer.removeAttribute('src');
  mainPlayer.load();
  jitsiCallFrame.src = '';
  callFrameWrapper.classList.add('hidden');
  activeVideo = null;
  theaterSection.classList.add('hidden');
  callSection.classList.add('hidden');
  homeFeedSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

backHomeBtn.addEventListener('click', goHome);
closeCallBtn.addEventListener('click', goHome);

toggleStudioBtn.addEventListener('click', () => {
  creatorStudio.classList.toggle('hidden');
});

// Live Video & Voice Call Controls
function launchCallRoom(roomName) {
  const callUrl = ['https://', 'vdo.', 'ninja/?room=', roomName, '&cleanoutput'].join('');
  jitsiCallFrame.src = callUrl;
  callFrameWrapper.classList.remove('hidden');
  showToast('📞 Joining BGP TV Live Call Room...');
}

openCallNavBtn.addEventListener('click', () => {
  mainPlayer.pause();
  homeFeedSection.classList.add('hidden');
  theaterSection.classList.add('hidden');
  callSection.classList.remove('hidden');
  if (isOwnerMode) {
    launchCallRoom('BGPTV-Creator-VIP-Room');
  }
});

joinPublicCallBtn.addEventListener('click', () => {
  launchCallRoom('BGPTV-Public-Fan-Lounge');
});

unlockVipCallBtn.addEventListener('click', () => {
  if (isOwnerMode) {
    launchCallRoom('BGPTV-Creator-VIP-Room');
    return;
  }

  const email = currentUser
    ? currentUser.email
    : prompt('Enter your email for your VIP Call receipt:');

  if (!email || !email.includes('@')) {
    showToast('⚠️ Please enter a valid email address');
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: email.trim(),
    amount: 2000 * 100,
    currency: 'NGN',
    callback: function () {
      showToast('💎 VIP Call Unlocked! Joining private room...');
      launchCallRoom('BGPTV-Creator-VIP-Room');
    }
  });
  handler.openIframe();
});

// Media Type Helpers (Video, Audio, Image, Text)
function isAudioFile(url) {
  return /\.(mp3|wav|m4a|ogg|aac)(\?|\$)/i.test(url || '');
}

function isImageFile(url) {
  return /\.(jpg|jpeg|png|gif|webp|avif)(\?|\$)/i.test(url || '');
}

function getThumbnail(mediaUrl) {
  if (!mediaUrl || isAudioFile(mediaUrl)) return '';
  if (isImageFile(mediaUrl)) {
    return mediaUrl.replace('/upload/', '/upload/q_auto,f_auto,w_600/');
  }
  return mediaUrl
    .replace('/upload/', '/upload/q_auto,f_auto,w_600/')
    .replace(/\.[^/.]+\$/, '.jpg');
}

function getOptimizedMediaUrl(mediaUrl) {
  if (!mediaUrl || !mediaUrl.includes('/upload/') || isAudioFile(mediaUrl)) return mediaUrl;
  return mediaUrl.replace('/upload/', '/upload/q_auto:good,f_auto,w_720/');
}

async function loadVideos() {
  if (allVideos.length > 0) {
    renderVideoGrid();
  }

  try {
    const res = await fetch('/api/videos');
    const freshVideos = await res.json();
    if (Array.isArray(freshVideos)) {
      allVideos = freshVideos;
      localStorage.setItem('bgp_cached_videos', JSON.stringify(allVideos));
      renderVideoGrid();
    }
  } catch (err) {
    if (allVideos.length === 0) {
      videoGrid.innerHTML = '<p class="empty-msg">Waking up server... Refresh in a few seconds.</p>';
    }
  }
}

function renderVideoGrid() {
  const filtered = allVideos.filter((v) => {
    const matchesCat = currentCategory === 'All' || v.category === currentCategory;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery) ||
      (v.category && v.category.toLowerCase().includes(searchQuery)) ||
      (v.storyText && v.storyText.toLowerCase().includes(searchQuery));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    videoGrid.innerHTML = '<p class="empty-msg">No posts in this category yet.</p>';
    return;
  }

  videoGrid.innerHTML = filtered
    .map((video) => {
      const isVip = video.category === 'VIP Exclusive';
      const isAudio = isAudioFile(video.videoUrl);
      const isImage = isImageFile(video.videoUrl);
      const isTextOnly = !video.videoUrl;
      const thumbUrl = getThumbnail(video.videoUrl);

      const badgeLabel = isVip
        ? `🔒 VIP • ₦${Number(video.vipPrice || 1000).toLocaleString()}`
        : video.category;

      let thumbHtml = '';
      if (isTextOnly) {
        const snippet = (video.storyText || video.title).slice(0, 110);
        thumbHtml = `<div class="card-thumb text-preview">${isVip ? '🔒 VIP Story' : `📰 "\${snippet}..."`}</div>`;
      } else if (thumbUrl) {
        const icon = isVip ? '🔒' : (isImage ? '🖼️' : '▶️');
        thumbHtml = `<div class="card-thumb" style="background-image: linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.65)), url('${thumbUrl}'); background-size: cover; background-position: center;">${icon}</div>`;
      } else {
        thumbHtml = `<div class="card-thumb">${isVip ? '🔒' : (isAudio ? '🎵' : '▶️')}</div>`;
      }

      return `
        <article class="video-card" data-id="${video._id}">
          ${thumbHtml}
          <div class="card-body">
            <span class="badge">${badgeLabel}</span>
            <h3>${video.title}</h3>
            <p class="views-text">${video.views || 0} views • ${video.likes || 0} likes</p>
          </div>
        </article>
      `;
    })
    .join('');

  document.querySelectorAll('.video-card').forEach((card) => {
    card.addEventListener('click', () => {
      const found = allVideos.find((v) => v._id === card.dataset.id);
      if (found) openVideo(found);
    });
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.cat;
    renderVideoGrid();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderVideoGrid();
});

async function openVideo(video) {
  activeVideo = video;
  homeFeedSection.classList.add('hidden');
  callSection.classList.add('hidden');
  theaterSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  activeCategory.textContent = video.category;
  activeTitle.textContent = video.title;
  likeCount.textContent = video.likes || 0;
  activeStats.textContent = `${video.views || 0} views • ${video.likes || 0} likes`;

  if (video.sponsorText && video.sponsorLink) {
    sponsorBannerText.textContent = video.sponsorText;
    sponsorBanner.href = video.sponsorLink;
    sponsorBanner.classList.remove('hidden');
  } else {
    sponsorBanner.classList.add('hidden');
  }

  const isVip = video.category === 'VIP Exclusive';
  const hasUnlocked =
    isOwnerMode ||
    (currentUser && Array.isArray(currentUser.unlockedVideos) && currentUser.unlockedVideos.includes(video._id));

  if (isVip && !hasUnlocked) {
    const price = Number(video.vipPrice || 1000);
    unlockVipBtn.textContent = `Unlock VIP (₦${price.toLocaleString()})`;
    vipLockScreen.classList.remove('hidden');
    playerContainer.classList.add('hidden');
    imageViewerContainer.classList.add('hidden');
    activeStoryBody.classList.add('hidden');
    mainPlayer.pause();
    mainPlayer.removeAttribute('src');
  } else {
    vipLockScreen.classList.add('hidden');

    if (video.storyText) {
      activeStoryBody.textContent = video.storyText;
      activeStoryBody.classList.remove('hidden');
    } else {
      activeStoryBody.classList.add('hidden');
    }

    if (!video.videoUrl) {
      playerContainer.classList.add('hidden');
      imageViewerContainer.classList.add('hidden');
      mainPlayer.pause();
    } else if (isImageFile(video.videoUrl)) {
      playerContainer.classList.add('hidden');
      mainPlayer.pause();
      mainImageViewer.src = getOptimizedMediaUrl(video.videoUrl);
      imageViewerContainer.classList.remove('hidden');
    } else {
      imageViewerContainer.classList.add('hidden');
      playerContainer.classList.remove('hidden');
      mainPlayer.src = getOptimizedMediaUrl(video.videoUrl);
      mainPlayer.play().catch(() => {});
    }

    fetch(`/api/videos/${video._id}/view`, { method: 'POST' })
      .then((res) => res.json())
      .then((updated) => {
        if (updated && updated._id) {
          activeVideo = updated;
          activeStats.textContent = `${updated.views} views • ${updated.likes} likes`;
          const idx = allVideos.findIndex((v) => v._id === updated._id);
          if (idx !== -1) allVideos[idx] = updated;
        }
      })
      .catch(() => {});
  }

  renderComments(video.comments || []);
}

unlockVipBtn.addEventListener('click', () => {
  if (!activeVideo) return;
  if (!currentUser) {
    showToast('Sign in first so your VIP unlock saves forever!');
    authModal.classList.remove('hidden');
    return;
  }

  const price = Number(activeVideo.vipPrice || 1000);
  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: currentUser.email,
    amount: Math.round(price * 100),
    currency: 'NGN',
    callback: async function () {
      const res = await fetch(`/api/users/${currentUser.id}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: activeVideo._id })
      });
      const data = await res.json();
      if (res.ok) {
        currentUser.unlockedVideos = data.unlockedVideos;
        localStorage.setItem('bgp_user', JSON.stringify(currentUser));
        showToast('🎉 VIP Unlocked & Saved Forever!');
        openVideo(activeVideo);
      }
    }
  });
  handler.openIframe();
});

likeBtn.addEventListener('click', async () => {
  if (!activeVideo) return;
  const res = await fetch(`/api/videos/${activeVideo._id}/like`, { method: 'POST' });
  const updated = await res.json();
  if (updated && updated._id) {
    activeVideo = updated;
    likeCount.textContent = updated.likes;
    activeStats.textContent = `${updated.views} views • ${updated.likes} likes`;
    showToast('❤️ Liked!');
    const idx = allVideos.findIndex((v) => v._id === updated._id);
    if (idx !== -1) allVideos[idx] = updated;
  }
});

whatsappShareBtn.addEventListener('click', () => {
  if (!activeVideo) return;
  const shareText = `🎬 Check out "${activeVideo.title}" on BGP TV!\n${window.location.href}`;
  const waUrl = ['https://', 'wa.', 'me/?text='].join('') + encodeURIComponent(shareText);
  window.open(waUrl, '_blank');
});

copyLinkBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast('🔗 Link copied! Paste anywhere to share');
  });
});

tipCreatorBtn.addEventListener('click', () => {
  const rawAmount = prompt('Enter tip amount in Naira (Minimum ₦500):', '500');
  if (rawAmount === null) return;

  const amountNaira = Number(rawAmount.replace(/,/g, '').trim());
  if (isNaN(amountNaira) || amountNaira < 500) {
    showToast('⚠️ Minimum tip amount is ₦500');
    return;
  }

  const email = currentUser
    ? currentUser.email
    : prompt('Enter your email for the payment receipt:');

  if (!email || !email.includes('@')) {
    showToast('⚠️ Please enter a valid email address');
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: email.trim(),
    amount: Math.round(amountNaira * 100),
    currency: 'NGN',
    callback: function () {
      showToast(`🙏 Thank you for your ₦${amountNaira.toLocaleString()} tip!`);
    }
  });
  handler.openIframe();
});

function renderComments(comments) {
  commentCount.textContent = comments.length;
  if (comments.length === 0) {
    commentsList.innerHTML = '<p class="empty-msg">No comments yet. Be the first to comment!</p>';
    return;
  }

  commentsList.innerHTML = comments
    .map(
      (c) => `
      <div class="comment-item">
        <div class="comment-meta">
          <span class="verified-badge-logo">🎬 @${c.username}</span> • ${c.time || 'Just now'}
        </div>
        <div>${c.text}</div>
      </div>
    `
    )
    .join('');
}

commentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeVideo) return;

  if (!currentUser) {
    showToast('Sign in to comment with your verified badge!');
    authModal.classList.remove('hidden');
    return;
  }

  const text = commentTextInput.value.trim();
  if (!text) return;

  const res = await fetch(`/api/videos/${activeVideo._id}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: currentUser.username, text })
  });

  const updated = await res.json();
  if (res.ok) {
    activeVideo = updated;
    commentTextInput.value = '';
    renderComments(updated.comments || []);
    showToast('💬 Comment posted!');
    const idx = allVideos.findIndex((v) => v._id === updated._id);
    if (idx !== -1) allVideos[idx] = updated;
  }
});

videoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('videoFileInput');
  const file = fileInput.files[0];
  const storyText = document.getElementById('storyTextInput').value.trim();

  if (!file && !storyText) {
    showToast('⚠️ Select a file OR write some text/gist first!');
    return;
  }

  const adminPassword = prompt('Enter Admin Password to publish:');
  if (!adminPassword) return;

  publishBtn.disabled = true;
  publishBtn.textContent = 'Publishing... Please wait ⏳';

  try {
    let uploadedUrl = '';

    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);

      const uploadEndpoint = ['https://', 'api.', 'cloudinary.', 'com/v1_1/', CLOUD_NAME, '/auto/upload'].join('');
      const cloudRes = await fetch(uploadEndpoint, {
        method: 'POST',
        body: formData
      });
      const cloudData = await cloudRes.json();

      if (!cloudData.secure_url) {
        throw new Error(cloudData.error?.message || 'Cloudinary upload failed');
      }
      uploadedUrl = cloudData.secure_url;
    }

    const saveRes = await fetch('/api/videos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPassword
      },
      body: JSON.stringify({
        title: document.getElementById('titleInput').value,
        category: document.getElementById('categoryInput').value,
        vipPrice: document.getElementById('vipPriceInput').value,
        videoUrl: uploadedUrl,
        storyText: storyText,
        sponsorText: document.getElementById('sponsorTextInput').value,
        sponsorLink: document.getElementById('sponsorLinkInput').value
      })
    });

    const saveData = await saveRes.json();
    if (!saveRes.ok) {
      showToast(saveData.error || 'Could not save post');
    } else {
      showToast('✅ Published to BGP TV!');
      videoForm.reset();
      creatorStudio.classList.add('hidden');
      loadVideos();
    }
  } catch (err) {
    alert(`Upload Error: ${err.message}`);
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = 'Publish to BGP TV';
  }
});

deleteActiveBtn.addEventListener('click', async () => {
  if (!activeVideo) return;
  const adminPassword = prompt('Enter Admin Password to delete:');
  if (!adminPassword) return;

  const res = await fetch(`/api/videos/${activeVideo._id}`, {
    method: 'DELETE',
    headers: { 'x-admin-password': adminPassword }
  });

  if (res.ok) {
    showToast('🗑️ Deleted');
    goHome();
    loadVideos();
  } else {
    showToast('Wrong Admin Password!');
  }
});

setInterval(() => {
  fetch('/api/ping').catch(() => {});
}, 8 * 60 * 1000);

applyOwnerUI();
updateAccountUI();
loadVideos();