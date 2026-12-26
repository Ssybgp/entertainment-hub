const CLOUD_NAME = 'yeo59le9';
const UPLOAD_PRESET = 'bgp_videos';
const PAYSTACK_PUBLIC_KEY = 'pk_test_2d537b2288302080c13e8dfe778802ef5aaa7335';


// Account & Modal Elements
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

// Main Navigation & Owner Studio Elements
const homeLogoBtn = document.getElementById('homeLogoBtn');
const searchInput = document.getElementById('searchInput');
const toggleStudioBtn = document.getElementById('toggleStudioBtn');
const creatorStudio = document.getElementById('creatorStudio');
const videoForm = document.getElementById('videoForm');
const publishBtn = document.getElementById('publishBtn');
const videoGrid = document.getElementById('videoGrid');
const filterBtns = document.querySelectorAll('.filter-btn');

// Theater Elements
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

// Engagement & Money-Maker Elements
const likeBtn = document.getElementById('likeBtn');
const likeCount = document.getElementById('likeCount');
const whatsappShareBtn = document.getElementById('whatsappShareBtn');
const tipCreatorBtn = document.getElementById('tipCreatorBtn');
const sponsorBanner = document.getElementById('sponsorBanner');
const sponsorBannerText = document.getElementById('sponsorBannerText');

// Comments Elements
const commentForm = document.getElementById('commentForm');
const commentCount = document.getElementById('commentCount');
const commentsList = document.getElementById('commentsList');

let allVideos = [];
let currentCategory = 'All';
let searchQuery = '';
let activeVideo = null;
let isRegisterMode = false;
let logoTapCount = 0;
let logoTapTimer = null;

// Check if Owner Mode is unlocked on this device
let isOwnerMode = localStorage.getItem('bgp_owner') === 'true';
let currentUser = JSON.parse(localStorage.getItem('bgp_user') || 'null');

function applyOwnerUI() {
  if (isOwnerMode) {
    toggleStudioBtn.classList.remove('hidden');
    deleteActiveBtn.classList.remove('hidden');
  } else {
    toggleStudioBtn.classList.add('hidden');
    deleteActiveBtn.classList.add('hidden');
  }
}

// Secret Owner Unlock: Tap/Click "BGP TV" Logo 5 Times Quickly
homeLogoBtn.addEventListener('click', () => {
  logoTapCount += 1;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 1500);

  if (logoTapCount === 5) {
    logoTapCount = 0;
    isOwnerMode = !isOwnerMode;
    localStorage.setItem('bgp_owner', isOwnerMode ? 'true' : 'false');
    applyOwnerUI();
    alert(isOwnerMode ? 'Owner Studio Unlocked on this device!' : 'Owner Studio Hidden.');
    return;
  }

  goHome();
});

// Show / Hide Password Eye Toggle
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
    const confirmLogout = confirm(`Logged in as @${currentUser.username}. Click OK to Sign Out.`);
    if (confirmLogout) {
      currentUser = null;
      localStorage.removeItem('bgp_user');
      updateAccountUI();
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
    if (activeVideo) openVideo(activeVideo);
  } else {
    alert(data.error || 'Authentication failed.');
  }
});

function goHome() {
  mainPlayer.pause();
  mainPlayer.removeAttribute('src');
  mainPlayer.load();
  activeVideo = null;
  theaterSection.classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

backHomeBtn.addEventListener('click', goHome);

toggleStudioBtn.addEventListener('click', () => {
  creatorStudio.classList.toggle('hidden');
});

function getThumbnail(videoUrl) {
  return videoUrl.replace(/\.[^/.]+$/, '.jpg');
}

async function loadVideos() {
  const response = await fetch('/api/videos');
  allVideos = await response.json();
  renderVideos();
}

function renderVideos() {
  videoGrid.innerHTML = '';

  const filtered = allVideos.filter((v) => {
    const matchesCat = currentCategory === 'All' || v.category === currentCategory;
    const matchesSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    videoGrid.innerHTML = '<p style="color:#888;">No videos found.</p>';
    return;
  }

  filtered.forEach((video) => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.onclick = () => openVideo(video);

    const thumbUrl = getThumbnail(video.videoUrl);
    const isVip = video.category === 'VIP Exclusive';

    card.innerHTML = `
      <div class="card-thumb" style="background-image: url('${thumbUrl}'); background-size: cover; background-position: center;">
        ${isVip ? '🔒' : '▶'}
      </div>
      <div class="card-body">
        <span class="badge">${isVip ? `🔒 VIP • ₦${video.vipPrice || 1000}` : video.category}</span>
        <h3>${video.title}</h3>
        <p class="views-text">${video.views} views • ❤️ ${video.likes || 0}</p>
      </div>
    `;

    videoGrid.appendChild(card);
  });
}

async function openVideo(video) {
  activeVideo = video;
  theaterSection.classList.remove('hidden');

  activeCategory.textContent = video.category;
  activeTitle.textContent = video.title;
  activeStats.textContent = `${video.views} views • ${video.likes || 0} likes`;
  likeCount.textContent = video.likes || 0;

  if (video.sponsorText && video.sponsorLink) {
    sponsorBannerText.textContent = video.sponsorText;
    sponsorBanner.href = video.sponsorLink;
    sponsorBanner.classList.remove('hidden');
  } else {
    sponsorBanner.classList.add('hidden');
  }

  renderComments(video.comments || []);

  const isVip = video.category === 'VIP Exclusive';
  const isUnlocked = currentUser && currentUser.unlockedVideos.includes(video._id);

  if (isVip && !isUnlocked) {
    mainPlayer.pause();
    mainPlayer.removeAttribute('src');
    playerContainer.classList.add('hidden');
    vipLockScreen.classList.remove('hidden');
    unlockVipBtn.textContent = `Unlock VIP Video (₦${video.vipPrice || 1000})`;
  } else {
    vipLockScreen.classList.add('hidden');
    playerContainer.classList.remove('hidden');
    mainPlayer.pause();
    mainPlayer.src = video.videoUrl;
    mainPlayer.load();

    const res = await fetch(`/api/videos/${video._id}/view`, { method: 'POST' });
    const updated = await res.json();
    video.views = updated.views;
    activeStats.textContent = `${updated.views} views • ${video.likes || 0} likes`;
    renderVideos();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function launchPaystack(amountNaira, purpose, onSuccessCallback) {
  if (PAYSTACK_PUBLIC_KEY.includes('PASTE_YOUR')) {
    const demoConfirm = confirm(
      `Paystack Key not added yet! Click OK to simulate a successful ₦${amountNaira} payment.`
    );
    if (demoConfirm) onSuccessCallback();
    return;
  }

  const email = currentUser ? currentUser.email : prompt('Enter your email for your payment receipt:');
  if (!email) return;

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: email.trim(),
    amount: amountNaira * 100,
    currency: 'NGN',
    metadata: { purpose },
    callback: function () {
      onSuccessCallback();
    }
  });
  handler.openIframe();
}

unlockVipBtn.addEventListener('click', () => {
  if (!activeVideo) return;
  if (!currentUser) {
    alert('Please Sign In or Create a Free Account first so your VIP purchase is saved permanently!');
    authModal.classList.remove('hidden');
    return;
  }

  const price = activeVideo.vipPrice || 1000;
  launchPaystack(price, `Unlock VIP: ${activeVideo.title}`, async () => {
    const res = await fetch(`/api/users/${currentUser.id}/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId: activeVideo._id })
    });
    const data = await res.json();
    currentUser.unlockedVideos = data.unlockedVideos;
    localStorage.setItem('bgp_user', JSON.stringify(currentUser));
    alert('Payment successful! This VIP video is now saved permanently to your account.');
    openVideo(activeVideo);
  });
});

tipCreatorBtn.addEventListener('click', () => {
  launchPaystack(500, 'Creator Tip on BGP TV', () => {
    alert('Thank you for supporting BGP TV with ₦500!');
  });
});

likeBtn.addEventListener('click', async () => {
  if (!activeVideo) return;
  const res = await fetch(`/api/videos/${activeVideo._id}/like`, { method: 'POST' });
  const updated = await res.json();
  activeVideo.likes = updated.likes;
  likeCount.textContent = updated.likes;
  activeStats.textContent = `${activeVideo.views} views • ${updated.likes} likes`;
  renderVideos();
});

whatsappShareBtn.addEventListener('click', () => {
  if (!activeVideo) return;
  const shareText = `Watch "${activeVideo.title}" on BGP TV! ${window.location.href}`;
  const waUrl = ['https://', 'wa.me/?text=', encodeURIComponent(shareText)].join('');
  window.open(waUrl, '_blank');
});

// Verified Fan Comments with BGP TV Logo Badge
function renderComments(comments) {
  commentCount.textContent = comments.length;
  commentsList.innerHTML = '';

  if (comments.length === 0) {
    commentsList.innerHTML = '<p style="color:#777; font-size:13px;">Be the first verified member to comment!</p>';
    return;
  }

  comments.forEach((c) => {
    const item = document.createElement('div');
    item.className = 'comment-item';
    item.innerHTML = `
      <div class="comment-meta">
        <span class="verified-badge-logo">
          <img src="logo.png" onerror="this.style.display='none'" alt="">
          🎬 @${c.username || c.name}
        </span> • ${c.time}
      </div>
      <div>${c.text}</div>
    `;
    commentsList.appendChild(item);
  });
}

commentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeVideo) return;

  if (!currentUser) {
    alert('Please Sign In or Create a Free Account to comment with your verified BGP TV badge!');
    authModal.classList.remove('hidden');
    return;
  }

  const text = document.getElementById('commentTextInput').value;

  const res = await fetch(`/api/videos/${activeVideo._id}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: currentUser.username, text })
  });

  const updated = await res.json();
  activeVideo.comments = updated.comments;
  renderComments(updated.comments);
  document.getElementById('commentTextInput').value = '';
});

videoForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const password = prompt('Enter Admin Password to upload:');
  if (!password) return;

  const file = document.getElementById('videoFileInput').files[0];
  if (!file) return;

  publishBtn.disabled = true;
  publishBtn.textContent = 'Uploading video... Please wait';

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const uploadUrl = ['https://', 'api.', 'cloudinary.com', '/v1_1/', CLOUD_NAME, '/video/upload'].join('');
    const cloudRes = await fetch(uploadUrl, { method: 'POST', body: formData });
    const cloudData = await cloudRes.json();

    if (!cloudData.secure_url) {
      throw new Error(cloudData.error ? cloudData.error.message : 'Cloudinary upload failed');
    }

    const response = await fetch('/api/videos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password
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

    if (response.ok) {
      videoForm.reset();
      creatorStudio.classList.add('hidden');
      loadVideos();
    } else {
      alert('Access Denied: Wrong Admin Password!');
    }
  } catch (err) {
    alert('Upload error: ' + err.message);
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = 'Upload & Publish Video';
  }
});

deleteActiveBtn.addEventListener('click', async () => {
  if (!activeVideo) return;
  const password = prompt('Enter Admin Password to delete:');
  if (!password) return;

  const response = await fetch(`/api/videos/${activeVideo._id}`, {
    method: 'DELETE',
    headers: { 'x-admin-password': password }
  });

  if (response.ok) {
    goHome();
    loadVideos();
  } else {
    alert('Access Denied: Wrong Admin Password!');
  }
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderVideos();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.cat;
    renderVideos();
  });
});

applyOwnerUI();
updateAccountUI();
loadVideos();