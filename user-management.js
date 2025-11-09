// وظائف إدارة المستخدمين والصلاحيات

// تحديث قائمة المستخدمين المتواجدين
function updateOnlineUsersList() {
  try {
    userList.innerHTML = '';
    
    Object.entries(onlineUsers).forEach(([userId, userData]) => {
      const userItem = document.createElement('div');
      userItem.className = 'user-item';
      
      // إضافة فئات حسب الرتبة
      if (roomData.owner === userId) {
        userItem.classList.add('owner');
      } else if (userData.isAdmin) {
        userItem.classList.add('admin');
      } else if (userData.isModerator) {
        userItem.classList.add('moderator');
      } else if (userData.isVIP) {
        userItem.classList.add('vip');
      }
      
      userItem.onclick = () => showUserOptions(userId, userData.username, userData);
      
      // تحديد حالة المستخدم
      let statusClass = '';
      let statusText = '';
      switch(userData.status) {
        case 'online':
          statusClass = 'online';
          statusText = 'متصل الآن';
          break;
        case 'away':
          statusClass = 'away';
          statusText = 'غير متصل';
          break;
        case 'busy':
          statusClass = 'busy';
          statusText = 'مشغول';
          break;
        default:
          statusClass = '';
          statusText = 'غير متصل';
      }
      
      // تحديد رتبة المستخدم
      let rankClass = 'rank-member';
      let rankText = 'عضو';
      
      if (roomData.owner === userId) {
        rankClass = 'rank-owner';
        rankText = 'مالك دردشات';
      } else if (userData.isAdmin) {
        rankClass = 'rank-admin';
        rankText = 'مالك الغرفه';
      } else if (userData.isModerator) {
        rankClass = 'rank-moderator';
        rankText = 'مساعد';
      } else if (userData.isVIP) {
        rankClass = 'rank-vip';
        rankText = 'VIP';
      }
      
      userItem.innerHTML = `
        <div class="user-status ${statusClass}"></div>
        <img src="${userData.avatar || 'https://via.placeholder.com/42'}" class="user-avatar" onerror="this.src='https://via.placeholder.com/42'}">
        <span class="user-name">${userData.username}</span>
        <span class="user-rank ${rankClass}">${rankText}</span>
      `;
      
      userList.appendChild(userItem);
    });
  } catch (error) {
    console.error("خطأ في تحديث قائمة المستخدمين:", error);
  }
}

// عرض خيارات المستخدم
function showUserOptions(userId, username, userData) {
  selectedUserId = userId;
  selectedUserData = { 
    username, 
    isAdmin: userData?.isAdmin || false,
    isModerator: userData?.isModerator || false,
    isVIP: userData?.isVIP || false,
    isOwner: roomData.owner === userId,
    status: userData?.status || "offline",
    bio: userData?.bio || "لا يوجد وصف",
    points: userData?.points || 0
  };
  selectedUserName.textContent = username;
  
  // تحديد دور المستخدم
  let roleText = "عضو عادي";
  let roleColor = "";
  if (selectedUserData.isOwner) {
    roleText = "مالك الغرفة";
    roleColor = "var(--owner-color)";
  } else if (selectedUserData.isAdmin) {
    roleText = "مدير";
    roleColor = "var(--admin-color)";
  } else if (selectedUserData.isModerator) {
    roleText = "مساعد";
    roleColor = "var(--moderator-color)";
  } else if (selectedUserData.isVIP) {
    roleText = "عضو مميز";
    roleColor = "var(--vip-color)";
  }
  selectedUserRole.textContent = roleText;
  selectedUserRole.style.backgroundColor = roleColor;
  
  // تحديد حالة المستخدم
  let statusText = "";
  switch(selectedUserData.status) {
    case 'online':
      statusText = 'متصل الآن';
      break;
    case 'away':
      statusText = 'غير متصل';
      break;
    case 'busy':
      statusText = 'مشغول';
      break;
    default:
      statusText = 'غير متصل';
  }
  selectedUserStatus.textContent = statusText;
  
  // تعيين الوصف
  selectedUserBio.textContent = selectedUserData.bio;
  
  // تعيين النقاط
  selectedUserPoints.textContent = `النقاط: ${selectedUserData.points}`;
  
  const userAvatar = onlineUsers[userId]?.avatar || "https://via.placeholder.com/100";
  selectedUserAvatar.src = userAvatar;
  
  if (adminToggleText) {
    adminToggleText.textContent = selectedUserData.isAdmin ? "إزالة صلاحيات المدير" : "تعيين كمدير";
  }
  
  if (moderatorToggleText) {
    moderatorToggleText.textContent = selectedUserData.isModerator ? "إزالة صلاحيات المساعد" : "تعيين كمساعد";
  }
  
  if (vipToggleText) {
    vipToggleText.textContent = selectedUserData.isVIP ? "إزالة صلاحيات VIP" : "تعيين كـ VIP";
  }
  
  kickOption.style.display = (isAdmin || isModerator) ? 'flex' : 'none';
  adminOption.style.display = isRoomOwner ? 'flex' : 'none';
  moderatorOption.style.display = isAdmin ? 'flex' : 'none';
  vipOption.style.display = isAdmin ? 'flex' : 'none';
  transferOwnerOption.style.display = isRoomOwner ? 'flex' : 'none';
  
  // إخفاء خيارات الإدارة للذات
  if (userId === currentUser.uid) {
    kickOption.style.display = 'none';
    adminOption.style.display = 'none';
    moderatorOption.style.display = 'none';
    vipOption.style.display = 'none';
    transferOwnerOption.style.display = 'none';
  }
  
  // إخفاء خيار نقل الملكية إذا كان المستخدم المحدد هو المالك الحالي
  if (selectedUserData.isOwner) {
    transferOwnerOption.style.display = 'none';
  }
  
  userOptionsModal.style.display = "flex";
}

// إغلاق نافذة خيارات المستخدم
function closeUserOptions() {
  userOptionsModal.style.display = "none";
}

// عرض ملف المستخدم المحدد
function viewSelectedUserProfile() {
  if (selectedUserId) {
    window.open(`profile.html?userId=${selectedUserId}`, 'userProfile', 'width=600,height=800');
  }
  closeUserOptions();
}

// عرض ملف المستخدم الحالي
function viewProfile() {
  window.open(`profile.html?userId=${currentUser.uid}`, 'userProfile', 'width=600,height=800');
}

// إرسال رسالة خاصة
function sendPrivateMessage() {
  if (selectedUserId) {
    const message = prompt(`أدخل رسالتك الخاصة إلى ${selectedUserData.username}:`);
    if (message && message.trim() !== "") {
      const messageData = {
        senderId: currentUser.uid,
        senderName: currentUsername,
        senderAvatar: currentUserAvatar,
        recipientId: selectedUserId,
        recipientName: selectedUserData.username,
        content: message.trim(),
        isPrivate: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      };

      if (isAdmin || isModerator) {
        messageData.isAdmin = isAdmin;
        messageData.isModerator = isModerator;
      }

      firebase.database().ref(`messages/${roomId}`).push().set(messageData)
        .then(() => {
          showNotification(`تم إرسال الرسالة الخاصة إلى ${selectedUserData.username}`, "success");
        })
        .catch(error => {
          console.error("خطأ في إرسال الرسالة الخاصة:", error);
          showNotification("خطأ في إرسال الرسالة الخاصة", "error");
        });
    }
  }
  closeUserOptions();
}

// إرسال طلب صداقة
function sendFriendRequest() {
  if (!selectedUserId) return;
  
  if (selectedUserId === currentUser.uid) {
    showNotification("لا يمكنك إرسال طلب صداقة لنفسك", "error");
    return;
  }
  
  firebase.database().ref(`friendRequests/${selectedUserId}/${currentUser.uid}`).set({
    senderId: currentUser.uid,
    senderName: currentUsername,
    senderAvatar: currentUserAvatar,
    timestamp: firebase.database.ServerValue.TIMESTAMP,
    status: "pending"
  })
  .then(() => {
    showNotification(`تم إرسال طلب صداقة إلى ${selectedUserData.username}`, "success");
    closeUserOptions();
  })
  .catch(error => {
    console.error("خطأ في إرسال طلب الصداقة:", error);
    showNotification("خطأ في إرسال طلب الصداقة", "error");
  });
}

// الاستماع لطلبات الصداقة
function listenForFriendRequests() {
  friendRequestsRef = firebase.database().ref(`friendRequests/${currentUser.uid}`);
  
  friendRequestsRef.on("value", snapshot => {
    const requests = snapshot.val() || {};
    friendRequestsCount = Object.values(requests).filter(req => req.status === "pending").length;
    
    if (friendRequestsCount > 0) {
      friendRequestsBadge.textContent = friendRequestsCount;
      friendRequestsBadge.style.display = "block";
    } else {
      friendRequestsBadge.style.display = "none";
    }
  });
}

// الرد على طلب صداقة
function respondToFriendRequest(requestId, accept) {
  const updates = {};
  updates[`friendRequests/${currentUser.uid}/${requestId}/status`] = accept ? "accepted" : "rejected";
  
  if (accept) {
    // إضافة كصديق في كلا الجانبين
    const senderId = requestId; // لأن requestId هو senderId في هيكل البيانات
    updates[`friends/${currentUser.uid}/${senderId}`] = {
      since: firebase.database.ServerValue.TIMESTAMP
    };
    updates[`friends/${senderId}/${currentUser.uid}`] = {
      since: firebase.database.ServerValue.TIMESTAMP
    };
  }
  
  firebase.database().ref().update(updates)
    .then(() => {
      showNotification(accept ? "تم قبول طلب الصداقة" : "تم رفض طلب الصداقة", "success");
    })
    .catch(error => {
      console.error("خطأ في معالجة طلب الصداقة:", error);
      showNotification("خطأ في معالجة طلب الصداقة", "error");
    });
}

// الاستماع للرسائل الخاصة
function listenForPrivateMessages() {
  privateMessagesRef = firebase.database().ref(`privateMessages/${currentUser.uid}`);
  
  privateMessagesRef.on("value", snapshot => {
    const messages = snapshot.val() || {};
    unreadMessagesCount = Object.values(messages).filter(msg => !msg.read).length;
    
    if (unreadMessagesCount > 0) {
      unreadMessagesBadge.textContent = unreadMessagesCount;
      unreadMessagesBadge.style.display = "block";
    } else {
      unreadMessagesBadge.style.display = "none";
    }
  });
}

// فتح نافذة الرسائل الخاصة
function openMessagesModal() {
  privateMessagesList.innerHTML = "";
  
  firebase.database().ref(`privateMessages/${currentUser.uid}`).orderByChild("timestamp").once("value").then(snapshot => {
    const messages = [];
    
    snapshot.forEach(childSnapshot => {
      const msg = childSnapshot.val();
      msg.id = childSnapshot.key;
      messages.push(msg);
    });
    
    // عرض الرسائل من الأحدث إلى الأقدم
    messages.reverse().forEach(msg => {
      const messageItem = document.createElement("div");
      messageItem.className = `private-message-item ${msg.read ? '' : 'unread'}`;
      messageItem.onclick = () => viewPrivateMessage(msg.id);
      
      messageItem.innerHTML = `
        <div class="private-message-header">
          <img src="${msg.senderAvatar || 'https://via.placeholder.com/40'}" class="private-message-avatar">
          <div class="private-message-sender">${msg.senderName}</div>
          <div class="private-message-time">${formatTime(msg.timestamp)}</div>
        </div>
        <div class="private-message-preview">${msg.content.substring(0, 50)}...</div>
      `;
      
      privateMessagesList.appendChild(messageItem);
    });
    
    if (messages.length === 0) {
      privateMessagesList.innerHTML = "<p style='text-align:center;'>لا توجد رسائل خاصة</p>";
    }
  });
  
  messagesModal.style.display = "flex";
}

// عرض رسالة خاصة
function viewPrivateMessage(messageId) {
  firebase.database().ref(`privateMessages/${currentUser.uid}/${messageId}`).update({
    read: true
  });
  
  // يمكنك هنا فتح نافذة لعرض الرسالة كاملة
  // أو توجيه المستخدم إلى صفحة المحادثة الخاصة
}

// إغلاق نافذة الرسائل الخاصة
function closeMessagesModal() {
  messagesModal.style.display = "none";
}

// فتح نافذة طلبات الصداقة
function openFriendsModal() {
  friendsRequestsList.innerHTML = "";
  
  firebase.database().ref(`friendRequests/${currentUser.uid}`).orderByChild("timestamp").once("value").then(snapshot => {
    const requests = [];
    
    snapshot.forEach(childSnapshot => {
      const req = childSnapshot.val();
      req.id = childSnapshot.key;
      requests.push(req);
    });
    
    // عرض الطلبات من الأحدث إلى الأقدم
    requests.reverse().forEach(req => {
      if (req.status !== "pending") return;
      
      const requestItem = document.createElement("div");
      requestItem.className = "friend-request";
      
      requestItem.innerHTML = `
        <img src="${req.senderAvatar || 'https://via.placeholder.com/50'}" class="friend-avatar">
        <div class="friend-info">
          <div class="friend-name">${req.senderName}</div>
          <div class="friend-actions">
            <button class="friend-action friend-accept" onclick="respondToFriendRequest('${req.id}', true)">قبول</button>
            <button class="friend-action friend-reject" onclick="respondToFriendRequest('${req.id}', false)">رفض</button>
          </div>
        </div>
      `;
      
      friendsRequestsList.appendChild(requestItem);
    });
    
    if (requests.filter(req => req.status === "pending").length === 0) {
      friendsRequestsList.innerHTML = "<p style='text-align:center;'>لا توجد طلبات صداقة جديدة</p>";
    }
  });
  
  friendsModal.style.display = "flex";
}

// إغلاق نافذة طلبات الصداقة
function closeFriendsModal() {
  friendsModal.style.display = "none";
}

// تصفية قائمة المستخدمين
function filterUsers() {
  const searchTerm = userSearchInput.value.toLowerCase();
  const userItems = document.querySelectorAll('.user-item');
  
  userItems.forEach(item => {
    const userName = item.querySelector('.user-name').textContent.toLowerCase();
    if (userName.includes(searchTerm)) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

// تحديث حالة المستخدم
function updateUserStatus(status) {
  if (!currentUser) return;
  
  currentUserStatus = status;
  localStorage.setItem('status', status);
  
  if (userPresenceRef) {
    userPresenceRef.update({ status: status });
  }
  
  showNotification(`تم تحديث حالتك إلى ${getStatusText(status)}`, "success");
}

// الحصول على نص الحالة
function getStatusText(status) {
  switch(status) {
    case 'online': return 'متصل';
    case 'away': return 'غير متصل';
    case 'busy': return 'مشغول';
    default: return 'غير متصل';
  }
}