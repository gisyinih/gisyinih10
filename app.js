
// العناصر الأساسية في الصفحة
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const userList = document.getElementById('userList');
const onlineCount = document.getElementById('onlineCount');
const onlineCountBadge = document.getElementById('onlineCountBadge');
const roomTitle = document.getElementById('roomTitle');
const roomStatus = document.getElementById('roomStatus');
const roomPermissions = document.getElementById('roomPermissions');
const chatPermission = document.getElementById('chatPermission');
const invitePermission = document.getElementById('invitePermission');
const usersSidebar = document.getElementById('usersSidebar');
const toggleUsersBtn = document.getElementById('toggleUsersBtn');
const scrollToBottomBtn = document.getElementById('scrollToBottomBtn');
const adminPanelBtn = document.getElementById('adminPanelBtn');
const adminPanel = document.getElementById('adminPanel');
const transferOwnerBtn = document.getElementById('transferOwnerBtn');
const userOptionsModal = document.getElementById('userOptionsModal');
const selectedUserName = document.getElementById('selectedUserName');
const selectedUserAvatar = document.getElementById('selectedUserAvatar');
const selectedUserRole = document.getElementById('selectedUserRole');
const selectedUserStatus = document.getElementById('selectedUserStatus');
const selectedUserBio = document.getElementById('selectedUserBio');
const selectedUserPoints = document.getElementById('selectedUserPoints');
const kickOption = document.getElementById('kickOption');
const adminOption = document.getElementById('adminOption');
const moderatorOption = document.getElementById('moderatorOption');
const vipOption = document.getElementById('vipOption');
const transferOwnerOption = document.getElementById('transferOwnerOption');
const adminToggleText = document.getElementById('adminToggleText');
const moderatorToggleText = document.getElementById('moderatorToggleText');
const vipToggleText = document.getElementById('vipToggleText');
const controlMessageModal = document.getElementById('controlMessageModal');
const controlMessageText = document.getElementById('controlMessageText');
const controlMessageTarget = document.getElementById('controlMessageTarget');
const controlMessageSpecificUser = document.getElementById('controlMessageSpecificUser');
const permissionDenied = document.getElementById('permissionDenied');
const permissionMessage = document.getElementById('permissionMessage');
const editMessageModal = document.getElementById('editMessageModal');
const editMessageText = document.getElementById('editMessageText');
const typingIndicator = document.getElementById('typingIndicator');
const notification = document.getElementById('notification');
const notificationMessage = document.getElementById('notificationMessage');
const importantMessageBtn = document.getElementById('importantMessageBtn');
const loadingMessages = document.getElementById('loadingMessages');
const userSearchInput = document.getElementById('userSearchInput');
const storeModal = document.getElementById('storeModal');
const storeItems = document.getElementById('storeItems');
const friendsModal = document.getElementById('friendsModal');
const friendsRequestsList = document.getElementById('friendsRequestsList');
const friendRequestsBadge = document.getElementById('friendRequestsBadge');
const messagesModal = document.getElementById('messagesModal');
const privateMessagesList = document.getElementById('privateMessagesList');
const unreadMessagesBadge = document.getElementById('unreadMessagesBadge');
const userPointsBadge = document.getElementById('userPointsBadge');

// الحصول على معرف الغرفة من الرابط
const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('roomId');

// متغيرات الحالة
let currentUser = null;
let currentUsername = localStorage.getItem('username') || "مستخدم";
let currentUserAvatar = localStorage.getItem('avatar') || "https://via.placeholder.com/50";
let currentUserStatus = localStorage.getItem('status') || "online";
let currentUserPoints = parseInt(localStorage.getItem('points')) || 150; // نقاط ترحيبية 150
let selectedUserId = null;
let selectedUserData = null;
let isAdmin = false;
let isModerator = false;
let isVIP = false;
let isRoomOwner = false;
let roomAdmins = {};
let roomModerators = {};
let roomVIPs = {};
let roomData = {};
let bannedUsers = {};
let onlineUsers = {};
let isScrolledUp = false;
let userPermissions = {};
let typingTimeout = null;
let isTyping = false;
let messagesLimit = 50;
let oldestMessageTimestamp = null;
let editingMessageId = null;
let userPresenceRef = null;
let messagesRef = null;
let typingRef = null;
let friendRequestsRef = null;
let privateMessagesRef = null;
let userItemsRef = null;
let unreadMessagesCount = 0;
let friendRequestsCount = 0;

// ===== دالة initializeUserData =====
function initializeUserData() {
    try {
        const currentUser = firebase.auth().currentUser;
        if (!currentUser) {
            console.log('No user logged in for data initialization');
            return Promise.resolve();
        }

        const userRef = firebase.database().ref('users/' + currentUser.uid);
        
        return userRef.once('value').then((snapshot) => {
            if (!snapshot.exists()) {
                // إنشاء بيانات المستخدم إذا لم تكن موجودة
                const userData = {
                    username: currentUser.displayName || currentUser.email?.split('@')[0] || 'مستخدم',
                    email: currentUser.email,
                    avatar: currentUser.photoURL || 'https://via.placeholder.com/120?text=USER',
                    joinDate: new Date().toISOString(),
                    lastActive: new Date().toISOString(),
                    isOnline: true,
                    stats: {
                        totalMessages: 0,
                        totalRooms: 0,
                        onlineHours: 0,
                        achievementCount: 0
                    },
                    rank: 'member',
                    points: currentUserPoints,
                    provider: currentUser.providerData && currentUser.providerData[0] ? currentUser.providerData[0].providerId : 'anonymous'
                };

                return userRef.set(userData);
            } else {
                // تحديث البيانات الموجودة
                const updates = {
                    lastActive: new Date().toISOString(),
                    isOnline: true
                };
                return userRef.update(updates);
            }
        }).then(() => {
            console.log('User data initialized/verified successfully');
        }).catch(error => {
            console.error('Error initializing user data:', error);
        });

    } catch (error) {
        console.error('Error in initializeUserData:', error);
        return Promise.resolve();
    }
}

// ===== التهيئة الرئيسية للتطبيق =====
function initializeApp() {
    console.log('🚀 Starting application initialization...');
    
    // تعيين roomId عالمي
    window.roomId = roomId;
    
    // تهيئة نظام الهدايا إذا كان موجوداً
    if (typeof giftSystem !== 'undefined') {
        giftSystem.init();
    }
    
    // تهيئة نظام المقاعد الصوتية إذا كان موجوداً
    if (typeof initializeVoiceSeatsManager !== 'undefined') {
        setTimeout(initializeVoiceSeatsManager, 3000);
    }
}

// ===== استجابة لتغير حالة المصادقة =====
firebase.auth().onAuthStateChanged(async user => {
  if (user) {
    currentUser = user;
    window.currentUser = user;
    
    console.log('👤 User authenticated:', user.uid, 'Provider:', user.providerData && user.providerData[0] ? user.providerData[0].providerId : 'anonymous');
    
    // تهيئة بيانات المستخدم أولاً
    await initializeUserData();
    
    // تحديد نوع المستخدم وضبط البيانات المناسبة
    const isGoogleUser = user.providerData.some(provider => provider.providerId === 'google.com');
    const isAnonymous = user.isAnonymous;
    
    if (isGoogleUser) {
      // مستخدم جوجل - استخدام بيانات جوجل
      currentUsername = user.displayName || "مستخدم";
      currentUserAvatar = user.photoURL || "https://via.placeholder.com/50";
    } else if (isAnonymous) {
      // مستخدم مجهول - استخدام البيانات المحفوظة أو الافتراضية
      if (!localStorage.getItem('username')) {
        currentUsername = "ضيف_" + Math.random().toString(36).substr(2, 5);
        localStorage.setItem('username', currentUsername);
      }
    } else {
      // أي نوع آخر من المستخدمين
      if (!localStorage.getItem('username')) {
        currentUsername = user.displayName || user.email?.split('@')[0] || "مستخدم";
        localStorage.setItem('username', currentUsername);
      }
      currentUserAvatar = user.photoURL || currentUserAvatar;
    }
    
    // حفظ بيانات المستخدم
    localStorage.setItem('username', currentUsername);
    localStorage.setItem('avatar', currentUserAvatar);
    
    // تحديث نقاط المستخدم في الواجهة
    userPointsBadge.textContent = currentUserPoints;
    
    // تحميل بيانات الغرفة والتحقق من الصلاحيات
    await loadRoomData();
    
    // تحميل صلاحيات المستخدم
    const permissionsSnapshot = await firebase.database().ref(`roomPermissions/${roomId}/${user.uid}`).once('value');
    userPermissions = permissionsSnapshot.val() || {
      allowed: true,
      canChat: true,
      canInvite: false,
      canManageMessages: false,
      canManageUsers: false,
      canManageRoom: false
    };
    
    // تحديث عرض الصلاحيات
    updatePermissionsDisplay();
    
    // إذا كان المستخدم غير مصرح له، لا نكمل تحميل الصفحة
    if (!userPermissions.allowed) {
      permissionDenied.style.display = "flex";
      permissionMessage.textContent = userPermissions.message || "ليس لديك الصلاحية للدخول إلى هذه الغرفة";
      return;
    }
    
    // تحديث حالة المستخدم في الغرفة
    updateUserPresence();
    
    // الاستماع لتحديثات المديرين
    firebase.database().ref(`rooms/${roomId}/admins`).on("value", snapshot => {
      roomAdmins = snapshot.val() || {};
      isAdmin = roomAdmins.hasOwnProperty(user.uid);
      isRoomOwner = roomData.owner === user.uid;
      updateUIForAdminStatus();
    });
    
    // الاستماع لتحديثات المساعدين
    firebase.database().ref(`rooms/${roomId}/moderators`).on("value", snapshot => {
      roomModerators = snapshot.val() || {};
      isModerator = roomModerators.hasOwnProperty(user.uid);
      updateUIForAdminStatus();
    });
    
    // الاستماع لتحديثات الأعضاء المميزين
    firebase.database().ref(`rooms/${roomId}/vips`).on("value", snapshot => {
      roomVIPs = snapshot.val() || {};
      isVIP = roomVIPs.hasOwnProperty(user.uid);
      updateUIForAdminStatus();
    });
    
    // الاستماع للأعضاء المتواجدين
    firebase.database().ref(`roomUsers/${roomId}`).on("value", snapshot => {
      onlineUsers = snapshot.val() || {};
      updateOnlineUsersList();
      const onlineCountValue = Object.keys(onlineUsers).length;
      onlineCount.textContent = onlineCountValue;
      onlineCountBadge.textContent = onlineCountValue;
      
      // تحديث قائمة المستخدمين لرسائل التحكم
      updateControlMessageUsers();
    });
    
    // الاستماع للرسائل
    listenForMessages();
    
    // الاستماع لمؤشرات الكتابة
    listenForTyping();
    
    // الاستماع لطلبات الصداقة
    listenForFriendRequests();
    
    // الاستماع للرسائل الخاصة
    listenForPrivateMessages();
    
    // تحميل العناصر المشتراة من المتجر
    loadUserItems();
    
    // الاستماع لتحديثات نقاط المستخدم
    listenForUserPoints();
    
    // التحقق من التمرير
    messagesContainer.addEventListener('scroll', checkScrollPosition);
    
    // تحميل المزيد من الرسائل عند التمرير لأعلى
    messagesContainer.addEventListener('scroll', loadMoreMessages);
    
    // تهيئة التطبيق
    initializeApp();
    
    console.log('✅ Application loaded successfully');
    
  } else {
    // إذا لم يكن المستخدم مسجلاً دخولاً، تسجيل الدخول تلقائياً كمستخدم مجهول
    console.log('🔐 No user found, signing in anonymously...');
    
    firebase.auth().signInAnonymously()
      .then(() => {
        console.log("✅ تم تسجيل الدخول تلقائياً");
      })
      .catch(error => {
        console.error("❌ خطأ في تسجيل الدخول التلقائي:", error);
        showNotification("حدث خطأ في التسجيل التلقائي", "error");
        
        // محاولة مرة أخرى بعد 3 ثواني
        setTimeout(() => {
          firebase.auth().signInAnonymously();
        }, 3000);
      });
  }
});

// ===== دوال إضافية تحتاج للاستكمال =====

// الاستماع لتحديثات نقاط المستخدم
function listenForUserPoints() {
  if (!currentUser) return;
  
  firebase.database().ref(`users/${currentUser.uid}/points`).on("value", snapshot => {
    const points = snapshot.val() || 0;
    currentUserPoints = points;
    localStorage.setItem('points', points);
    if (userPointsBadge) {
      userPointsBadge.textContent = points;
    }
  });
}

// تحميل بيانات الغرفة
async function loadRoomData() {
  try {
    const snapshot = await firebase.database().ref(`rooms/${roomId}`).once('value');
    roomData = snapshot.val();
    
    if (!roomData) {
      // إذا لم تكن الغرفة موجودة، قم بإنشائها
      roomData = {
        name: "غرفة جديدة",
        isPrivate: false,
        owner: currentUser.uid,
        createdAt: firebase.database.ServerValue.TIMESTAMP
      };
      
      await firebase.database().ref(`rooms/${roomId}`).set(roomData);
      
      // جعل المستخدم مديراً ومشرفاً وVIP
      const updates = {};
      updates[`rooms/${roomId}/admins/${currentUser.uid}`] = {
        role: "admin",
        assignedBy: currentUser.uid,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      };
      
      updates[`rooms/${roomId}/moderators/${currentUser.uid}`] = {
        role: "moderator",
        assignedBy: currentUser.uid,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      };
      
      updates[`rooms/${roomId}/vips/${currentUser.uid}`] = {
        assignedBy: currentUser.uid,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      };
      
      await firebase.database().ref().update(updates);
    }
    
    if (roomTitle) {
      roomTitle.textContent = roomData.name || "غرفة الدردشة";
    }
    if (roomStatus) {
      roomStatus.textContent = roomData.isPrivate ? "خاصة" : "عامة";
      roomStatus.style.backgroundColor = roomData.isPrivate ? "var(--owner-color)" : "var(--primary-color)";
    }
    isRoomOwner = roomData.owner === currentUser?.uid;
    
    // تحميل أدوار المستخدمين
    const adminsSnapshot = await firebase.database().ref(`rooms/${roomId}/admins`).once('value');
    roomAdmins = adminsSnapshot.val() || {};
    isAdmin = roomAdmins.hasOwnProperty(currentUser?.uid);
    
    const moderatorsSnapshot = await firebase.database().ref(`rooms/${roomId}/moderators`).once('value');
    roomModerators = moderatorsSnapshot.val() || {};
    isModerator = roomModerators.hasOwnProperty(currentUser?.uid);
    
    const vipsSnapshot = await firebase.database().ref(`rooms/${roomId}/vips`).once('value');
    roomVIPs = vipsSnapshot.val() || {};
    isVIP = roomVIPs.hasOwnProperty(currentUser?.uid);
    
    updateUIForAdminStatus();
    
  } catch (error) {
    console.error("❌ خطأ في تحميل بيانات الغرفة:", error);
    showNotification("خطأ في تحميل بيانات الغرفة", "error");
  }
}

// تحديث عرض الصلاحيات
function updatePermissionsDisplay() {
  if (chatPermission) {
    chatPermission.style.display = userPermissions.canChat ? 'inline-block' : 'none';
  }
  if (invitePermission) {
    invitePermission.style.display = userPermissions.canInvite ? 'inline-block' : 'none';
  }
}

// تحديث حالة المستخدم في الغرفة
function updateUserPresence() {
  try {
    if (!currentUser || !roomId) return;
    
    userPresenceRef = firebase.database().ref(`roomUsers/${roomId}/${currentUser.uid}`);
    
    // تحديث حالة المستخدم في الغرفة
    userPresenceRef.set({
      username: currentUsername,
      avatar: currentUserAvatar,
      status: currentUserStatus,
      points: currentUserPoints,
      isAdmin: isAdmin,
      isModerator: isModerator,
      isVIP: isVIP,
      isOwner: isRoomOwner,
      lastActive: firebase.database.ServerValue.TIMESTAMP
    });
    
    // تحديث النشاط عند الخروج
    window.addEventListener('beforeunload', () => {
      if (userPresenceRef) {
        userPresenceRef.remove();
      }
    });
    
    // تحديث حالة الكتابة
    typingRef = firebase.database().ref(`typing/${roomId}/${currentUser.uid}`);
  } catch (error) {
    console.error("❌ خطأ في تحديث حالة المستخدم:", error);
  }
}

// تحديث واجهة المستخدم بناءً على صلاحيات المدير
function updateUIForAdminStatus() {
  try {
    if (adminPanelBtn) {
      adminPanelBtn.style.display = (isAdmin || isModerator) ? "block" : "none";
    }
    if (transferOwnerBtn) {
      transferOwnerBtn.style.display = isRoomOwner ? "block" : "none";
    }
    if (importantMessageBtn) {
      importantMessageBtn.style.display = (isAdmin || isModerator) ? "block" : "none";
    }
    
    // تحديث خيارات الإدارة في نافذة خيارات المستخدم
    if (kickOption) kickOption.style.display = (isAdmin || isModerator) ? 'flex' : 'none';
    if (adminOption) adminOption.style.display = isRoomOwner ? 'flex' : 'none';
    if (moderatorOption) moderatorOption.style.display = isAdmin ? 'flex' : 'none';
    if (vipOption) vipOption.style.display = isAdmin ? 'flex' : 'none';
    if (transferOwnerOption) transferOwnerOption.style.display = isRoomOwner ? 'flex' : 'none';
    
  } catch (error) {
    console.error("❌ خطأ في تحديث واجهة المدير:", error);
  }
}

// ===== دوال مساعدة أساسية =====

function updateOnlineUsersList() {
  if (!userList) return;
  
  userList.innerHTML = '';
  
  Object.entries(onlineUsers).forEach(([userId, userData]) => {
    const userElement = document.createElement('div');
    userElement.className = 'user-item';
    userElement.innerHTML = `
      <img src="${userData.avatar}" class="user-avatar" onerror="this.src='https://via.placeholder.com/40'">
      <div class="user-info">
        <div class="user-name">${userData.username}</div>
        <div class="user-status">${userData.status || 'online'}</div>
      </div>
      <div class="user-role">
        ${userData.isOwner ? '👑' : userData.isAdmin ? '⚡' : userData.isModerator ? '🛡️' : userData.isVIP ? '⭐' : '👤'}
      </div>
    `;
    
    userElement.addEventListener('click', () => {
      showUserOptions(userId, userData.username);
    });
    
    userList.appendChild(userElement);
  });
}

function showNotification(message, type = 'info') {
  if (!notification || !notificationMessage) return;
  
  notificationMessage.textContent = message;
  notification.className = `notification ${type}`;
  notification.style.display = 'block';
  
  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

// ===== دوال تحتاج للاستكمال (Placeholders) =====

function listenForMessages() {
  console.log('📨 Listening for messages...');
  // سيتم تنفيذها في chat-functions.js
}

function listenForTyping() {
  console.log('⌨️ Listening for typing...');
  // سيتم تنفيذها في chat-functions.js
}

function listenForFriendRequests() {
  console.log('👥 Listening for friend requests...');
  // سيتم تنفيذها في user-management.js
}

function listenForPrivateMessages() {
  console.log('📩 Listening for private messages...');
  // سيتم تنفيذها في user-management.js
}

function loadUserItems() {
  console.log('🛍️ Loading user items...');
  // سيتم تنفيذها في ui-components.js
}

function checkScrollPosition() {
  // سيتم تنفيذها في chat-functions.js
}

function updateControlMessageUsers() {
  if (!controlMessageSpecificUser) return;
  // سيتم تنفيذها في admin-functions.js
}

// ===== تهيئة عند تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', function() {
  console.log('📄 DOM loaded, initializing application...');
  
  // محاولة تسجيل الدخول التلقائي فور تحميل الصفحة
  setTimeout(() => {
    if (!firebase.auth().currentUser) {
      console.log('🔄 Attempting automatic login...');
      firebase.auth().signInAnonymously().catch(error => {
        console.log('⏳ Waiting for auth system...');
      });
    }
  }, 1000);
  
  initializeApp();
});

console.log('🎯 Application core loaded');