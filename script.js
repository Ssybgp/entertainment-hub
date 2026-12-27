const CLOUD_NAME = 'yeo59le9';
const UPLOAD_PRESET = 'bgp_videos';
const PAYSTACK_PUBLIC_KEY = 'pk_live_d655b9f192ebcfa13f4d719445c2d6ed7b89c957';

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
const toggleStudioBtn = document.getElementById('toggleStudioBtn');
const creatorStudio = document.getElementById('creatorStudio');
const videoForm = document.getElementById('videoForm');
const publishBtn = document.getElementById('publishBtn');
const homeFeedSection = document.getElementById('homeFeedSection');
const videoGrid = document.getElementById('videoGrid');
const filterBtns = document.querySelectorAll('.filter-btn');

const theaterSection = document.getElementById('theaterSection');
const backHomeBtn = document.getElementById('backHomeBtn');
const deleteActiveBtn = document.getElementById('deleteActiveBtn');
const vipLockScreen = document.getElementById('vipLockScreen');
const unlockVipBtn = document.getElementById('unlockVipBtn');
const playerContainer = document.getElementById('playerContainer');
const mainPlayer = document.getElementById('mainPlayer');
const activeCategory = document.getElementById('activeCategory');
const activeTitle = document.getElementById('activeTitle');
const activeStats = document.getElementById('activeStats');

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

// Tap/click "BGP TV" logo 5 times quickly to unlock Owner Studio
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

// Password eye toggle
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
  activeVideo = null;
  theaterSection.classList.add('hidden');
  homeFeedSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

backHomeBtn.addEventListener('click', goHome);

toggleStudioBtn.addEventListener('click', () => {
  creatorStudio.classList.toggle('hidden');
});

// Automatic Cloudinary Bandwidth & Speed Optimizer
function getThumbnail(videoUrl) {
  if (!videoUrl) return '';
  return videoUrl
    .replace('/upload/', '/upload/q_auto,f_auto,w_600/')
    .replace(/\.[^/.]+$/, '.jpg');
}

function getOptimizedVideoUrl(videoUrl) {
  if (!videoUrl || !videoUrl.includes('/upload/')) return videoUrl;
  return videoUrl.replace('/upload/', '/upload/q_auto:good,f_auto,w_720/');
}

// Fetch & Render Videos (Instant Cache + Background Refresh)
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
      (v.category && v.category.toLowerCase().includes(searchQuery));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    videoGrid.innerHTML = '<p class="empty-msg">No videos found in this category yet.</p>';
    return;
  }

  videoGrid.innerHTML = filtered
    .map((video) => {
      const isVip = video.category === 'VIP Exclusive';
      const thumbUrl = getThumbnail(video.videoUrl);
      const badgeLabel = isVip
        ? `🔒 VIP • ₦${Number(video.vipPrice || 1000).toLocaleString()}`
        : video.category;

      return `
        <article class="video-card" data-id="${video._id}">
          <div class="card-thumb" style="background-image: linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.65)), url('${thumbUrl}'); background-size: cover; background-position: center;">
            ${isVip ? '🔒' : '▶️'}
          </div>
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

// Category Filter & Search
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

// Open Video Theater
async function openVideo(video) {
  activeVideo = video;
  homeFeedSection.classList.add('hidden');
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
    unlockVipBtn.textContent = `Unlock VIP Video (₦${price.toLocaleString()})`;
    vipLockScreen.classList.remove('hidden');
    playerContainer.classList.add('hidden');
    mainPlayer.pause();
    mainPlayer.removeAttribute('src');
  } else {
    vipLockScreen.classList.add('hidden');
    playerContainer.classList.remove('hidden');
    mainPlayer.src = getOptimizedVideoUrl(video.videoUrl);
    mainPlayer.play().catch(() => {});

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

// Unlock VIP Video with Paystack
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

// Like Video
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

// WhatsApp Share (Remove spaces in wa . me / ? text=)
whatsappShareBtn.addEventListener('click', () => {
  if (!activeVideo) return;
  const shareText = `🎬 Watch "${activeVideo.title}" on BGP TV!\n${window.location.href}`;
  window.open(`https://wa . me / ? text=${encodeURIComponent(shareText)}`, '_blank');
});

// Copy Link Button
copyLinkBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast('🔗 Link copied! Paste anywhere to share');
  });
});

// Tip Creator (Custom Amount with ₦500 Minimum)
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
    callback: function (response) {
      showToast(`🙏 Thank you for your ₦${amountNaira.toLocaleString()} tip!`);
    }
  });
  handler.openIframe();
});

// Comments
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

// Owner Upload Video via Cloudinary (Remove spaces in api . cloudinary . com / v1_1 /)
videoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const adminPassword = prompt('Enter Admin Password to publish:');
  if (!adminPassword) return;

  const fileInput = document.getElementById('videoFileInput');
  const file = fileInput.files[0];
  if (!file) return;

  publishBtn.disabled = true;
  publishBtn.textContent = 'Uploading video... Please wait ⏳';

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const uploadEndpoint = ['https://', 'api.', 'cloudinary.', 'com/v1_1/', CLOUD_NAME.trim(), '/video/upload'].join('');
const cloudRes = await fetch(uploadEndpoint, {
  method: 'POST',
  body: formData
});
    const cloudData = await cloudRes.json();

    if (!cloudData.secure_url) {
      throw new Error(cloudData.error?.message || 'Cloudinary upload failed');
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
        videoUrl: cloudData.secure_url,
        sponsorText: document.getElementById('sponsorTextInput').value,
        sponsorLink: document.getElementById('sponsorLinkInput').value
      })
    });

    const saveData = await saveRes.json();
    if (!saveRes.ok) {
      showToast(saveData.error || 'Could not save video');
    } else {
      showToast('✅ Video Published to BGP TV!');
      videoForm.reset();
      creatorStudio.classList.add('hidden');
      loadVideos();
    }
  } catch (err) {
    alert(`Upload Error: ${err.message}`);
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = 'Upload & Publish Video';
  }
});

// Owner Delete Active Video
deleteActiveBtn.addEventListener('click', async () => {
  if (!activeVideo) return;
  const adminPassword = prompt('Enter Admin Password to delete this video:');
  if (!adminPassword) return;

  const res = await fetch(`/api/videos/${activeVideo._id}`, {
    method: 'DELETE',
    headers: { 'x-admin-password': adminPassword }
  });

  if (res.ok) {
    showToast('🗑️ Video Deleted');
    goHome();
    loadVideos();
  } else {
    showToast('Wrong Admin Password!');
  }
});

// Keep Render awake while user is on the page
setInterval(() => {
  fetch('/api/ping').catch(() => {});
}, 8 * 60 * 1000);

// Initialize App
applyOwnerUI();
updateAccountUI();
loadVideos();