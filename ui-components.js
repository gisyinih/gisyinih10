// وظائف واجهة المستخدم والمكونات

// تبديل عرض قائمة المستخدمين
function toggleUsersSidebar() {
  usersSidebar.classList.toggle('active');
}

// التمرير إلى الأسفل
function scrollToBottom() {
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  scrollToBottomBtn.classList.remove('visible');
  isScrolledUp = false;
}

// التحقق من موضع التمرير
function checkScrollPosition() {
  const scrollThreshold = 100;
  isScrolledUp = messagesContainer.scrollTop + messagesContainer.clientHeight < messagesContainer.scrollHeight - scrollThreshold;
  
  if (isScrolledUp) {
    scrollToBottomBtn.classList.add('visible');
  } else {
    scrollToBottomBtn.classList.remove('visible');
  }
}

// عرض إعلام
function showNotification(message, type = "info") {
  notification.className = "notification";
  notification.classList.add(type);
  notification.classList.add("show");
  notificationMessage.textContent = message;
  
  // تحديد الأيقونة حسب النوع
  let icon = "fa-info-circle";
  switch(type) {
    case "success":
      icon = "fa-check-circle";
      break;
    case "error":
      icon = "fa-exclamation-circle";
      break;
    case "warning":
      icon = "fa-exclamation-triangle";
      break;
  }
  
  notification.innerHTML = `<i class="fas ${icon}"></i><span id="notificationMessage">${message}</span>`;
  
  // إخفاء الإعلام بعد 5 ثواني
  setTimeout(() => {
    notification.classList.remove("show");
  }, 5000);
}

// فتح نافذة المتجر
function openStoreModal() {
  storeItems.innerHTML = "";
  
  // تحميل العناصر حسب الفئة المحددة (إطارات كبداية)
  loadStoreItems("frames");
  
  // إضافة مستمعين لأزرار الفئات
  document.querySelectorAll(".store-category").forEach(btn => {
    btn.onclick = function() {
      document.querySelector(".store-category.active").classList.remove("active");
      this.classList.add("active");
      loadStoreItems(this.dataset.category);
    };
  });
  
  storeModal.style.display = "flex";
}

// تحميل عناصر المتجر
function loadStoreItems(category) {
  storeItems.innerHTML = "<p style='text-align:center;'>جاري تحميل العناصر...</p>";
  
  // عناصر المتجر مع أسعار تبدأ من 500 نقطة
  const items = {
    frames: [
      { id: "frame1", name: "إطار ذهبي", price: 500, image: "https://via.placeholder.com/150?text=إطار+ذهبي" },
      { id: "frame2", name: "إطار فضي", price: 600, image: "https://via.placeholder.com/150?text=إطار+فضي" },
      { id: "frame3", name: "إطار ماسي", price: 800, image: "https://via.placeholder.com/150?text=إطار+ماسي" },
      { id: "frame4", name: "إطار نيون", price: 700, image: "https://via.placeholder.com/150?text=إطار+نيون" }
    ],
    badges: [
      { id: "badge1", name: "شارة مميز", price: 500, image: "https://via.placeholder.com/150?text=شارة+مميز" },
      { id: "badge2", name: "شارة محارب", price: 600, image: "https://via.placeholder.com/150?text=شارة+محارب" }
    ],
    colors: [
      { id: "color1", name: "لون ذهبي", price: 500, image: "https://via.placeholder.com/150?text=لون+ذهبي" },
      { id: "color2", name: "لون فضي", price: 500, image: "https://via.placeholder.com/150?text=لون+فضي" }
    ],
    titles: [
      { id: "title1", name: "لقب محارب", price: 500, image: "https://via.placeholder.com/150?text=لقب+محارب" },
      { id: "title2", name: "لقب ملك", price: 1000, image: "https://via.placeholder.com/150?text=لقب+ملك" }
    ],
    gifts: [
      { id: "gift1", name: "هدية الصداقة", price: 50, image: "🎁", icon: "fas fa-heart", rarity: "common" },
      { id: "gift2", name: "نجمة التفوق", price: 100, image: "⭐", icon: "fas fa-star", rarity: "rare" },
      { id: "gift3", name: "تاج القيادة", price: 200, image: "👑", icon: "fas fa-crown", rarity: "epic" },
      { id: "gift4", name: "درع الحماية", price: 150, image: "🛡️", icon: "fas fa-shield-alt", rarity: "rare" }
    ]
  };
  
  setTimeout(() => {
    storeItems.innerHTML = "";
    
    // إذا كانت فئة الهدايا، عرض متجر الهدايا الخاص
    if (category === "gifts") {
      renderGiftStore();
      return;
    }
    
    items[category].forEach(item => {
      const itemElement = document.createElement("div");
      itemElement.className = "store-item";
      itemElement.onclick = () => buyItem(item.id, category, item.name, item.price);
      
      itemElement.innerHTML = `
        <img src="${item.image}" class="store-item-img">
        <div class="store-item-name">${item.name}</div>
        <div class="store-item-price">${item.price} نقطة</div>
        <div class="store-item-owned" style="display:none;">تملكه</div>
      `;
      
      // التحقق مما إذا كان المستخدم يملك العنصر بالفعل
      if (userItemsRef && userItemsRef[category] && userItemsRef[category][item.id]) {
        itemElement.querySelector(".store-item-owned").style.display = "block";
        itemElement.onclick = null;
        itemElement.style.opacity = "0.7";
      }
      
      storeItems.appendChild(itemElement);
    });
  }, 500);
}

// عرض متجر الهدايا
function renderGiftStore() {
  storeItems.innerHTML = `
    <div class="gifts-container">
      <h3>🎁 متجر الهدايا</h3>
      <div class="gift-categories">
        <div class="gift-category active" data-category="all">جميع الهدايا</div>
        <div class="gift-category" data-category="common">عادية</div>
        <div class="gift-category" data-category="rare">نادرة</div>
        <div class="gift-category" data-category="epic">أسطورية</div>
      </div>
      <div class="gifts-grid" id="giftsGrid">
        ${renderGiftItems()}
      </div>
    </div>
  `;
  
  setupGiftCategories();
  setupGiftClickHandlers();
}

// عرض عناصر الهدايا
function renderGiftItems(category = "all") {
  const gifts = {
    'gift1': {
      id: 'gift1',
      name: 'هدية الصداقة',
      icon: 'fas fa-heart',
      price: 50,
      rarity: 'common',
      color: '#ff6b6b',
      description: 'هدية رمزية للصداقة'
    },
    'gift2': {
      id: 'gift2',
      name: 'نجمة التفوق',
      icon: 'fas fa-star',
      price: 100,
      rarity: 'rare',
      color: '#f9ca24',
      description: 'للمتميزين في المشاركة'
    },
    'gift3': {
      id: 'gift3',
      name: 'تاج القيادة',
      icon: 'fas fa-crown',
      price: 200,
      rarity: 'epic',
      color: '#eb4d4b',
      description: 'للقادة والمبدعين'
    },
    'gift4': {
      id: 'gift4',
      name: 'درع الحماية',
      icon: 'fas fa-shield-alt',
      price: 150,
      rarity: 'rare',
      color: '#6c5ce7',
      description: 'للأعضاء النشطين'
    },
    'gift5': {
      id: 'gift5',
      name: 'شعلة الإبداع',
      icon: 'fas fa-fire',
      price: 300,
      rarity: 'legendary',
      color: '#e17055',
      description: 'للمبدعين والمبتكرين'
    },
    'gift6': {
      id: 'gift6',
      name: 'كتاب الحكمة',
      icon: 'fas fa-book',
      price: 80,
      rarity: 'common',
      color: '#00b894',
      description: 'للمشاركات القيمة'
    }
  };
  
  const filteredGifts = category === 'all' 
    ? Object.values(gifts)
    : Object.values(gifts).filter(gift => gift.rarity === category);
  
  return filteredGifts.map(gift => `
    <div class="gift-box ${gift.rarity}" data-gift-id="${gift.id}">
      <div class="gift-price">${gift.price} <i class="fas fa-coins"></i></div>
      <div class="gift-icon">
        <i class="${gift.icon}"></i>
      </div>
      <div class="gift-name">${gift.name}</div>
    </div>
  `).join('');
}

// إعداد فئات الهدايا
function setupGiftCategories() {
  const categories = document.querySelectorAll('.gift-category');
  categories.forEach(category => {
    category.addEventListener('click', () => {
      categories.forEach(c => c.classList.remove('active'));
      category.classList.add('active');
      
      const categoryType = category.dataset.category;
      const giftsGrid = document.getElementById('giftsGrid');
      giftsGrid.innerHTML = renderGiftItems(categoryType);
      setupGiftClickHandlers();
    });
  });
}

// إعداد معالجات النقر على الهدايا
function setupGiftClickHandlers() {
  const giftBoxes = document.querySelectorAll('.gift-box');
  giftBoxes.forEach(box => {
    box.addEventListener('click', () => {
      const giftId = box.dataset.giftId;
      showGiftPreview(giftId);
    });
  });
}

// عرض معاينة الهدية
function showGiftPreview(giftId) {
  const gifts = {
    'gift1': {
      id: 'gift1',
      name: 'هدية الصداقة',
      icon: 'fas fa-heart',
      price: 50,
      rarity: 'common',
      color: '#ff6b6b',
      description: 'هدية رمزية للصداقة'
    },
    'gift2': {
      id: 'gift2',
      name: 'نجمة التفوق',
      icon: 'fas fa-star',
      price: 100,
      rarity: 'rare',
      color: '#f9ca24',
      description: 'للمتميزين في المشاركة'
    },
    'gift3': {
      id: 'gift3',
      name: 'تاج القيادة',
      icon: 'fas fa-crown',
      price: 200,
      rarity: 'epic',
      color: '#eb4d4b',
      description: 'للقادة والمبدعين'
    },
    'gift4': {
      id: 'gift4',
      name: 'درع الحماية',
      icon: 'fas fa-shield-alt',
      price: 150,
      rarity: 'rare',
      color: '#6c5ce7',
      description: 'للأعضاء النشطين'
    },
    'gift5': {
      id: 'gift5',
      name: 'شعلة الإبداع',
      icon: 'fas fa-fire',
      price: 300,
      rarity: 'legendary',
      color: '#e17055',
      description: 'للمبدعين والمبتكرين'
    },
    'gift6': {
      id: 'gift6',
      name: 'كتاب الحكمة',
      icon: 'fas fa-book',
      price: 80,
      rarity: 'common',
      color: '#00b894',
      description: 'للمشاركات القيمة'
    }
  };
  
  const gift = gifts[giftId];
  if (!gift) return;
  
  storeItems.innerHTML = `
    <div class="gift-preview">
      <div class="gift-preview-image" style="color: ${gift.color}">
        <i class="${gift.icon}"></i>
      </div>
      <h3>${gift.name}</h3>
      <p>${gift.description}</p>
      
      <div class="gift-stats">
        <div class="gift-stat">
          <div class="gift-stat-value">${gift.price}</div>
          <div class="gift-stat-label">السعر</div>
        </div>
        <div class="gift-stat">
          <div class="gift-stat-value" style="color: ${gift.color}">
            ${getRarityName(gift.rarity)}
          </div>
          <div class="gift-stat-label">النوع</div>
        </div>
      </div>

      <div style="margin: 20px 0;">
        <label>إرسال إلى:</label>
        <select id="giftRecipient" class="message-input" style="width:100%; margin-top:5px;">
          <option value="">اختر مستخدم...</option>
          ${populateRecipients()}
        </select>
      </div>

      <div>
        <button class="send-gift-btn" onclick="sendGift('${giftId}')" id="sendGiftBtn">
          إرسال الهدية (${gift.price} نقطة)
        </button>
        <button class="send-gift-btn" onclick="renderGiftStore()" style="background:var(--border-color);">
          رجوع
        </button>
      </div>
    </div>
  `;
  
  checkGiftAffordability(gift);
}

// الحصول على اسم ندرة الهدية
function getRarityName(rarity) {
  const names = {
    'common': 'عادية',
    'rare': 'نادرة',
    'epic': 'أسطورية',
    'legendary': 'خرافية'
  };
  return names[rarity] || 'عادية';
}

// تعبئة قائمة المستلمين
function populateRecipients() {
  let options = '';
  if (window.userList && Array.isArray(window.userList)) {
    window.userList.forEach(user => {
      if (user.id !== window.currentUser?.uid) {
        options += `<option value="${user.id}">${user.name}</option>`;
      }
    });
  }
  return options;
}

// التحقق من إمكانية شراء الهدية
function checkGiftAffordability(gift) {
  const userPoints = parseInt(document.getElementById('userPointsBadge')?.textContent || '0');
  const sendBtn = document.getElementById('sendGiftBtn');
  const recipient = document.getElementById('giftRecipient');
  
  if (!sendBtn) return;
  
  if (userPoints < gift.price) {
    sendBtn.disabled = true;
    sendBtn.innerHTML = `نقاط غير كافية (${gift.price} نقطة)`;
  } else if (!recipient.value) {
    sendBtn.disabled = true;
    sendBtn.innerHTML = `اختر مستلمًا أولاً`;
  } else {
    sendBtn.disabled = false;
    sendBtn.innerHTML = `إرسال الهدية (${gift.price} نقطة)`;
  }

  // تحديث حالة الزر عند تغيير المستلم
  recipient.addEventListener('change', () => {
    checkGiftAffordability(gift);
  });
}

// إرسال هدية
function sendGift(giftId) {
  const recipientSelect = document.getElementById('giftRecipient');
  const recipientId = recipientSelect.value;
  const recipientName = recipientSelect.selectedOptions[0].textContent;
  
  if (!recipientId) {
    showNotification('يرجى اختيار مستلم للهدية', 'error');
    return;
  }

  const gifts = {
    'gift1': { name: 'هدية الصداقة', price: 50, icon: 'fas fa-heart', color: '#ff6b6b' },
    'gift2': { name: 'نجمة التفوق', price: 100, icon: 'fas fa-star', color: '#f9ca24' },
    'gift3': { name: 'تاج القيادة', price: 200, icon: 'fas fa-crown', color: '#eb4d4b' },
    'gift4': { name: 'درع الحماية', price: 150, icon: 'fas fa-shield-alt', color: '#6c5ce7' },
    'gift5': { name: 'شعلة الإبداع', price: 300, icon: 'fas fa-fire', color: '#e17055' },
    'gift6': { name: 'كتاب الحكمة', price: 80, icon: 'fas fa-book', color: '#00b894' }
  };
  
  const gift = gifts[giftId];
  if (!gift) return;

  const userPoints = parseInt(document.getElementById('userPointsBadge').textContent);
  if (userPoints < gift.price) {
    showNotification('نقاطك غير كافية لشراء هذه الهدية', 'error');
    return;
  }

  // خصم النقاط
  const newPoints = userPoints - gift.price;
  document.getElementById('userPointsBadge').textContent = newPoints;
  
  // تحديث النقاط في Firebase
  if (firebase.auth().currentUser) {
    firebase.database().ref(`users/${firebase.auth().currentUser.uid}/points`).set(newPoints);
  }

  // إرسال الهدية
  deliverGift(recipientId, recipientName, gift);
  showGiftAnimation(gift);
  
  showNotification(`تم إرسال ${gift.name} إلى ${recipientName}`, 'success');
  
  // العودة إلى المتجر بعد ثانية
  setTimeout(() => {
    renderGiftStore();
  }, 1000);
}

// تسليم الهدية للمستلم
function deliverGift(recipientId, recipientName, gift) {
  const giftData = {
    gift: gift,
    sender: firebase.auth().currentUser?.displayName || 'مستخدم',
    senderId: firebase.auth().currentUser?.uid,
    timestamp: Date.now(),
    message: `${firebase.auth().currentUser?.displayName} أرسل لك ${gift.name}`
  };

  // حفظ الهدية في قاعدة البيانات
  if (firebase.auth().currentUser) {
    const giftRef = firebase.database().ref(`userGifts/${recipientId}`).push();
    giftRef.set(giftData);
  }
  
  // إظهار رسالة في الدردشة
  if (window.sendMessage) {
    window.sendMessage(`🎁 أرسلت هدية ${gift.name} إلى ${recipientName}`);
  }
}

// عرض رسوم متحركة للهدية
function showGiftAnimation(gift) {
  const animation = document.createElement('div');
  animation.className = 'gift-animation';
  animation.innerHTML = `<i class="${gift.icon}" style="color:${gift.color}"></i>`;
  document.body.appendChild(animation);

  setTimeout(() => {
    animation.remove();
  }, 1000);
}

// فتح صندوق الهدايا
function openGiftBox() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.display = 'flex';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">
          <i class="fas fa-times"></i>
        </button>
        <h3>🎁 صندوق الهدايا</h3>
      </div>
      <div class="modal-body">
        <div class="gifts-container">
          <p>الهدايا التي استلمتها:</p>
          <div id="userGiftsList" style="max-height: 400px; overflow-y: auto;">
            ${renderUserGifts()}
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  
  loadUserGifts();
}

// تحميل هدايا المستخدم
function loadUserGifts() {
  if (!firebase.auth().currentUser) return;
  
  const userId = firebase.auth().currentUser.uid;
  firebase.database().ref(`userGifts/${userId}`).on('value', (snapshot) => {
    const gifts = snapshot.val();
    const giftsList = document.getElementById('userGiftsList');
    
    if (!gifts) {
      giftsList.innerHTML = '<p style="text-align:center; color:var(--text-secondary);">لا توجد هدايا</p>';
      return;
    }
    
    let giftsHTML = '';
    Object.values(gifts).forEach((gift, index) => {
      giftsHTML += `
        <div class="gift-message">
          <div style="display:flex; align-items:center; margin-bottom:5px;">
            <i class="${gift.gift.icon}" style="color:${gift.gift.color}; margin-left:10px;"></i>
            <strong>${gift.gift.name}</strong>
          </div>
          <div style="font-size:12px; color:var(--text-secondary);">
            من: ${gift.sender} - ${new Date(gift.timestamp).toLocaleString('ar-SA')}
          </div>
          <button onclick="useGift(${index}, '${gift.gift.name}')" 
                  style="margin-top:5px; padding:5px 10px; background:var(--accent-color); color:white; border:none; border-radius:3px; cursor:pointer; font-size:12px;">
            استخدام الهدية
          </button>
        </div>
      `;
    });
    
    giftsList.innerHTML = giftsHTML;
  });
}

// عرض هدايا المستخدم
function renderUserGifts() {
  return '<p style="text-align:center;">جاري تحميل الهدايا...</p>';
}

// استخدام هدية
function useGift(giftIndex, giftName) {
  // إظهار تأثير الهدية في الدردشة
  if (window.sendMessage) {
    window.sendMessage(`🎁 ${firebase.auth().currentUser?.displayName} يستخدم هدية ${giftName}!`);
  }
  
  showNotification(`تم استخدام ${giftName}`, 'success');
}

// إضافة زر صندوق الهدايا في شريط التحكم
function addGiftBoxButton() {
  const controlIcons = document.querySelector('.control-icons');
  
  const giftBoxIcon = document.createElement('div');
  giftBoxIcon.className = 'control-icon gift-box';
  giftBoxIcon.onclick = openGiftBox;
  giftBoxIcon.innerHTML = `
    <i class="fas fa-gift"></i>
    <span>صندوق الهدايا</span>
    <span class="notification-badge" id="giftCountBadge" style="display:none;">0</span>
  `;
  
  // إدراج الزر قبل زر الإدارة
  const adminBtn = document.getElementById('adminPanelBtn');
  if (adminBtn) {
    controlIcons.insertBefore(giftBoxIcon, adminBtn);
  } else {
    controlIcons.appendChild(giftBoxIcon);
  }
}

// تحديث عداد الهدايا
function updateGiftCountBadge() {
  const badge = document.getElementById('giftCountBadge');
  if (!badge || !firebase.auth().currentUser) return;
  
  const userId = firebase.auth().currentUser.uid;
  firebase.database().ref(`userGifts/${userId}`).once('value').then(snapshot => {
    const gifts = snapshot.val();
    const count = gifts ? Object.keys(gifts).length : 0;
    
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  });
}

// شراء عنصر من المتجر
function buyItem(itemId, category, itemName, itemPrice) {
  if (currentUserPoints < itemPrice) {
    showNotification("نقاطك غير كافية لشراء هذا العنصر", "error");
    return;
  }

  if (confirm(`هل تريد شراء ${itemName} مقابل ${itemPrice} نقطة؟`)) {
    const newPoints = currentUserPoints - itemPrice;
    
    const updates = {};
    updates[`userItems/${currentUser.uid}/${category}/${itemId}`] = {
      name: itemName,
      price: itemPrice,
      purchasedAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    updates[`users/${currentUser.uid}/points`] = newPoints;
    
    firebase.database().ref().update(updates)
      .then(() => {
        showNotification(`تم شراء ${itemName} بنجاح`, "success");
        loadStoreItems(category);
        loadUserItems();
      })
      .catch(error => {
        console.error("خطأ في شراء العنصر:", error);
        showNotification("خطأ في شراء العنصر", "error");
      });
  }
}

// تحميل العناصر المشتراة من المتجر
function loadUserItems() {
  firebase.database().ref(`userItems/${currentUser.uid}`).once("value").then(snapshot => {
    userItemsRef = snapshot.val() || {};
    
    // يمكنك هنا تطبيق العناصر المشتراة على حساب المستخدم
    // مثل تغيير إطار الصورة أو لون الاسم حسب ما تم شراؤه
  });
}

// إغلاق نافذة المتجر
function closeStoreModal() {
  storeModal.style.display = "none";
}

// تسجيل الخروج
function logout() {
  firebase.auth().signOut().then(() => {
    localStorage.removeItem('username');
    localStorage.removeItem('avatar');
    localStorage.removeItem('status');
    localStorage.removeItem('points');
    window.location.href = 'login.html';
  }).catch(error => {
    console.error("خطأ في تسجيل الخروج:", error);
    showNotification("خطأ في تسجيل الخروج", "error");
  });
}

// تهيئة نظام الهدايا عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
  addGiftBoxButton();
  
  // تحديث عداد الهدايا كل 10 ثواني
  setInterval(updateGiftCountBadge, 10000);
  
  // تحديث عداد الهدايا فوراً بعد تحميل المستخدم
  setTimeout(updateGiftCountBadge, 2000);
});