// نظام الهدايا بالصور المتحركة والمختلفة
class GiftSystem {
    constructor() {
        this.gifts = {};
        this.currentUser = null;
        this.selectedGift = null;
        this.imageTypes = ['gif', 'png', 'jpg', 'jpeg', 'webp', 'svg'];
        this.init();
    }

    init() {
        this.loadGifts();
        this.setupEventListeners();
        this.loadCustomGifts();
    }

    // تحميل الهدايا مع دعم جميع أنواع الصور
    loadGifts() {
        this.gifts = {
            'gift1': { 
                id: 'gift1', 
                name: 'قلوب متحركة', 
                type: 'gif',
                imageUrl: 'https://gifer.com/en/We7l',
                duration: 4000,
                rarity: 'common', 
                description: 'قلوب جميلة تتحرك',
                fileType: 'gif'
            },
            'gift2': { 
                id: 'gift2', 
                name: 'نجوم ساطعة', 
                type: 'gif',
                imageUrl: 'https://media.giphy.com/media/26uf759LlDftqZNVm/giphy.gif',
                duration: 5000,
                rarity: 'rare', 
                description: 'نجوم تلمع في السماء',
                fileType: 'gif'
            },
            'gift3': { 
                id: 'gift3', 
                name: 'ألعاب نارية', 
                type: 'gif',
                imageUrl: 'https://media.giphy.com/media/26AHPxxnSw1L9T1rW/giphy.gif',
                duration: 6000,
                rarity: 'epic', 
                description: 'عرض ألعاب نارية رائع',
                fileType: 'gif'
            },
            'gift4': { 
                id: 'gift4', 
                name: 'مطر ذهبي', 
                type: 'gif',
                imageUrl: 'https://media.giphy.com/media/xT5LMGupUKOcWlTzI4/giphy.gif',
                duration: 4500,
                rarity: 'rare', 
                description: 'مطر من العملات الذهبية',
                fileType: 'gif'
            },
            'gift5': { 
                id: 'gift5', 
                name: 'سحر وشعوذة', 
                type: 'gif',
                imageUrl: 'https://media.giphy.com/media/l0HU7JI1m1eEwz7XW/giphy.gif',
                duration: 5500,
                rarity: 'legendary', 
                description: 'تأثيرات سحرية مبهرة',
                fileType: 'gif'
            },
            'gift6': { 
                id: 'gift6', 
                name: 'بالونات طائرة', 
                type: 'gif',
                imageUrl: 'https://media.giphy.com/media/3o7aD2sN2TbcyxM5I4/giphy.gif',
                duration: 4000,
                rarity: 'common', 
                description: 'بالونات ملونة تطير',
                fileType: 'gif'
            }
        };
    }

    // تحميل الهدايا المخصصة من localStorage
    loadCustomGifts() {
        try {
            const customGifts = JSON.parse(localStorage.getItem('customGifts') || '{}');
            Object.assign(this.gifts, customGifts);
        } catch (error) {
            console.error('خطأ في تحميل الهدايا المخصصة:', error);
        }
    }

    // حفظ الهدايا المخصصة في localStorage
    saveCustomGifts() {
        try {
            const customGifts = {};
            Object.keys(this.gifts).forEach(key => {
                if (key.startsWith('custom_')) {
                    customGifts[key] = this.gifts[key];
                }
            });
            localStorage.setItem('customGifts', JSON.stringify(customGifts));
        } catch (error) {
            console.error('خطأ في حفظ الهدايا المخصصة:', error);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupCategoryFilters();
            this.initializeCurrentUser();
            this.addGiftStyles();
            this.setupImageUpload();
        });
    }

    // إعداد رفع الصور
    setupImageUpload() {
        const uploadInput = document.getElementById('giftImageUpload');
        const uploadBtn = document.getElementById('uploadGiftBtn');
        
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
                if (uploadInput) {
                    uploadInput.click();
                } else {
                    this.openCustomGiftModal();
                }
            });
        }

        if (uploadInput) {
            uploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files[0]);
            });
        }
    }

    // معالجة رفع الصورة
    handleImageUpload(file) {
        if (!file) return;

        const fileType = file.type.split('/')[1].toLowerCase();
        if (!this.imageTypes.includes(fileType)) {
            this.showNotification('نوع الملف غير مدعوم. الرجاء اختيار صورة (GIF, PNG, JPG, WebP)', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            this.showNotification('حجم الملف كبير جداً. الحد الأقصى 5MB', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.openCustomGiftModal(e.target.result, fileType);
        };
        reader.readAsDataURL(file);
    }

    // فتح نافذة إضافة هدية مخصصة
    openCustomGiftModal(imageData = null, fileType = null) {
        const modal = document.getElementById('customGiftModal') || this.createCustomGiftModal();
        
        if (imageData) {
            const preview = modal.querySelector('#giftPreview');
            if (preview) {
                preview.innerHTML = `<img src="${imageData}" alt="معاينة الهدية" style="max-width: 200px; max-height: 200px; border-radius: 10px;">`;
                modal.dataset.imageData = imageData;
                modal.dataset.fileType = fileType;
            }
        }
        
        modal.style.display = 'flex';
    }

    // إنشاء نافذة إضافة هدية مخصصة
    createCustomGiftModal() {
        const modal = document.createElement('div');
        modal.id = 'customGiftModal';
        modal.className = 'gift-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>إضافة هدية مخصصة</h3>
                    <button class="close-btn" onclick="this.closest('.gift-modal').style.display='none'">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>رابط الصورة:</label>
                        <input type="text" id="customGiftUrl" placeholder="https://example.com/image.gif" class="form-input">
                        <small>يدعم جميع أنواع الصور (GIF, PNG, JPG, WebP)</small>
                    </div>
                    <div class="form-group">
                        <label>أو رفع صورة:</label>
                        <input type="file" id="giftImageUpload" accept="image/*" class="form-input">
                    </div>
                    <div id="giftPreview" class="gift-preview"></div>
                    <div class="form-group">
                        <label>اسم الهدية:</label>
                        <input type="text" id="customGiftName" placeholder="اسم الهدية" class="form-input">
                    </div>
                    <div class="form-group">
                        <label>وصف الهدية:</label>
                        <textarea id="customGiftDesc" placeholder="وصف الهدية" class="form-input"></textarea>
                    </div>
                    <div class="form-group">
                        <label>نوع الهدية:</label>
                        <select id="customGiftRarity" class="form-input">
                            <option value="common">عادية</option>
                            <option value="rare">نادرة</option>
                            <option value="epic">ملحمية</option>
                            <option value="legendary">أسطورية</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>المدة (بالثواني):</label>
                        <input type="number" id="customGiftDuration" value="4" min="1" max="10" class="form-input">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="this.closest('.gift-modal').style.display='none'">إلغاء</button>
                    <button class="btn btn-primary" onclick="giftSystem.saveCustomGift()">حفظ الهدية</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // إعداد مستمعي الأحداث للنافذة الجديدة
        const urlInput = modal.querySelector('#customGiftUrl');
        const uploadInput = modal.querySelector('#giftImageUpload');
        
        if (urlInput) {
            urlInput.addEventListener('input', (e) => {
                this.validateImageUrl(e.target.value);
            });
        }

        if (uploadInput) {
            uploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files[0]);
            });
        }

        return modal;
    }

    // التحقق من صحة رابط الصورة
    validateImageUrl(url) {
        if (!url) return;

        try {
            const urlObj = new URL(url);
            const extension = urlObj.pathname.split('.').pop().toLowerCase();
            
            if (!this.imageTypes.includes(extension)) {
                this.showNotification('رابط الصورة غير مدعوم. الرجاء استخدام صورة (GIF, PNG, JPG, WebP)', 'warning');
                return false;
            }

            // عرض معاينة الصورة
            const preview = document.getElementById('giftPreview');
            if (preview) {
                preview.innerHTML = `
                    <div class="preview-loading">جاري تحميل المعاينة...</div>
                    <img src="${url}" alt="معاينة الهدية" 
                         style="max-width: 200px; max-height: 200px; border-radius: 10px; display: none;"
                         onload="this.style.display='block'; this.previousElementSibling.style.display='none';"
                         onerror="this.previousElementSibling.innerHTML='فشل في تحميل الصورة'; this.previousElementSibling.className='preview-error'">
                `;
            }

            return true;
        } catch (error) {
            this.showNotification('رابط غير صالح', 'error');
            return false;
        }
    }

    // حفظ الهدية المخصصة
    saveCustomGift() {
        const modal = document.getElementById('customGiftModal');
        if (!modal) return;

        const urlInput = modal.querySelector('#customGiftUrl');
        const nameInput = modal.querySelector('#customGiftName');
        const descInput = modal.querySelector('#customGiftDesc');
        const rarityInput = modal.querySelector('#customGiftRarity');
        const durationInput = modal.querySelector('#customGiftDuration');

        const imageUrl = urlInput?.value || modal.dataset.imageData;
        const name = nameInput?.value;
        const description = descInput?.value;
        const rarity = rarityInput?.value;
        const duration = (durationInput?.value || 4) * 1000;

        if (!imageUrl || !name) {
            this.showNotification('الرجاء إدخال رابط الصورة واسم الهدية', 'error');
            return;
        }

        // إذا كان رابط خارجي، التحقق من صحته
        if (imageUrl.startsWith('http') && !this.validateImageUrl(imageUrl)) {
            return;
        }

        const giftData = {
            imageUrl: imageUrl,
            name: name,
            description: description || 'هدية مخصصة',
            rarity: rarity || 'common',
            duration: duration,
            type: this.getImageType(imageUrl),
            fileType: this.getFileExtension(imageUrl)
        };

        this.addCustomGift(giftData);
        modal.style.display = 'none';
        
        // تنظيف الحقول
        if (urlInput) urlInput.value = '';
        if (nameInput) nameInput.value = '';
        if (descInput) descInput.value = '';
        if (modal.dataset.imageData) delete modal.dataset.imageData;
        
        this.showNotification('تم إضافة الهدية المخصصة بنجاح', 'success');
    }

    // الحصول على نوع الصورة من الرابط
    getImageType(url) {
        if (url.includes('.gif')) return 'gif';
        if (url.includes('.png')) return 'image';
        if (url.includes('.jpg') || url.includes('.jpeg')) return 'image';
        if (url.includes('.webp')) return 'image';
        if (url.includes('.svg')) return 'image';
        return 'image';
    }

    // الحصول على امتداد الملف
    getFileExtension(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.pathname.split('.').pop().toLowerCase();
        } catch {
            return url.split('.').pop().toLowerCase();
        }
    }

    // تهيئة المستخدم الحالي
    initializeCurrentUser() {
        if (window.currentUser) {
            this.currentUser = window.currentUser;
        } else {
            this.currentUser = {
                uid: 'user_' + Date.now(),
                displayName: 'مستخدم',
                email: 'user@example.com'
            };
        }
    }

    // فتح صندوق الهدايا
    openGiftBox() {
        const modal = document.getElementById('giftBoxModal');
        if (modal) {
            modal.style.display = 'flex';
            this.renderGiftsGrid();
        } else {
            this.createGiftBoxModal();
        }
    }

    // إنشاء نافذة الهدايا
    createGiftBoxModal() {
        const modal = document.createElement('div');
        modal.id = 'giftBoxModal';
        modal.className = 'gift-modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h2>🎁 صندوق الهدايا</h2>
                    <button class="close-btn" onclick="giftSystem.closeGiftBox()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="gift-controls">
                        <div class="gift-search">
                            <input type="text" id="giftSearchInput" placeholder="بحث في الهدايا..." class="form-input">
                        </div>
                        <div class="gift-categories">
                            <button class="gift-category-btn active" data-category="all">الكل</button>
                            <button class="gift-category-btn" data-category="common">عادية</button>
                            <button class="gift-category-btn" data-category="rare">نادرة</button>
                            <button class="gift-category-btn" data-category="epic">ملحمية</button>
                            <button class="gift-category-btn" data-category="legendary">أسطورية</button>
                        </div>
                        <button class="btn btn-primary" onclick="giftSystem.openCustomGiftModal()">
                            <i class="fas fa-plus"></i> إضافة هدية
                        </button>
                    </div>
                    <div id="giftsGrid" class="gifts-grid"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.setupCategoryFilters();
        this.renderGiftsGrid();
    }

    // إغلاق صندوق الهدايا
    closeGiftBox() {
        const modal = document.getElementById('giftBoxModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // عرض شبكة الهدايا
    renderGiftsGrid() {
        const grid = document.getElementById('giftsGrid');
        if (!grid) return;

        grid.innerHTML = Object.values(this.gifts).map(gift => `
            <div class="gift-item ${gift.rarity}" onclick="giftSystem.selectGift('${gift.id}')">
                <div class="gift-icon">
                    <img src="${gift.imageUrl}" alt="${gift.name}" 
                         class="gift-image ${gift.type === 'gif' ? 'animated' : ''}"
                         onerror="t'">
                    <div class="gift-overlay">
                        <i class="fas fa-play"></i>
                    </div>
                    ${gift.fileType ? `<div class="file-type-badge">${gift.fileType}</div>` : ''}
                </div>
                <div class="gift-name">${gift.name}</div>
                <div class="gift-free">🎁 إرسال للجميع</div>
                <div class="gift-duration">${gift.duration/1000}ثانية</div>
            </div>
        `).join('');
    }

    // إعداد مرشحات الفئات
    setupCategoryFilters() {
        const categories = document.querySelectorAll('.gift-category-btn');
        categories.forEach(category => {
            category.addEventListener('click', () => {
                categories.forEach(c => c.classList.remove('active'));
                category.classList.add('active');
                this.filterGifts();
            });
        });

        const searchInput = document.getElementById('giftSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterGifts());
        }
    }

    // تصفية الهدايا
    filterGifts() {
        const searchInput = document.getElementById('giftSearchInput');
        const categoryBtns = document.querySelectorAll('.gift-category-btn');
        let activeCategory = 'all';
        
        categoryBtns.forEach(btn => {
            if (btn.classList.contains('active')) {
                activeCategory = btn.dataset.category;
            }
        });

        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const filteredGifts = Object.values(this.gifts).filter(gift => {
            const matchesSearch = gift.name.toLowerCase().includes(searchTerm) || 
                                gift.description.toLowerCase().includes(searchTerm);
            const matchesCategory = activeCategory === 'all' || gift.rarity === activeCategory;
            return matchesSearch && matchesCategory;
        });

        const grid = document.getElementById('giftsGrid');
        if (grid) {
            grid.innerHTML = filteredGifts.map(gift => `
                <div class="gift-item ${gift.rarity}" onclick="giftSystem.selectGift('${gift.id}')">
                    <div class="gift-icon">
                        <img src="${gift.imageUrl}" alt="${gift.name}" 
                             class="gift-image ${gift.type === 'gif' ? 'animated' : ''}"
                             onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjRjBGMEYwIiByeD0iMTIiLz4KPHBhdGggZD0iTTQwIDI2VjU0TTI2IDQwSDU0IiBzdHJva2U9IiM5OTk5OTkiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+Cjwvc3ZnPg=='">
                        <div class="gift-overlay">
                            <i class="fas fa-play"></i>
                        </div>
                        ${gift.fileType ? `<div class="file-type-badge">${gift.fileType}</div>` : ''}
                    </div>
                    <div class="gift-name">${gift.name}</div>
                    <div class="gift-free">🎁 إرسال للجميع</div>
                    <div class="gift-duration">${gift.duration/1000}ثانية</div>
                </div>
            `).join('');
        }
    }

    // اختيار هدية
    selectGift(giftId) {
        this.selectedGift = this.gifts[giftId];
        if (this.selectedGift) {
            this.showGiftToAll();
        }
    }

    // عرض الهدية للجميع في الغرفة
    showGiftToAll() {
        if (!this.selectedGift) return;

        const senderName = this.currentUser?.displayName || 'مستخدم';
        
        // عرض تأثير الهدية للجميع
        this.showImageAnimation(this.selectedGift, senderName);
        
        // إرسال رسالة في الدردشة
        if (window.sendMessage) {
            window.sendMessage(`🎁 ${senderName} عرض هدية ${this.selectedGift.name} للجميع!`);
        }
        
        // حفظ في السجل
        this.saveGiftToHistory(senderName);
        
        this.showNotification(`تم عرض ${this.selectedGift.name} للجميع في الغرفة`, 'success');
        
        // إغلاق نافذة الهدايا
        this.closeGiftBox();
    }

    // عرض تأثير الهدية للجميع
    showImageAnimation(gift, senderName) {
        const animationContainer = document.createElement('div');
        animationContainer.className = 'gift-fullscreen-animation';
        animationContainer.innerHTML = `
            <div class="gift-sender-message">
                <div class="sender-name">${senderName}</div>
                <div class="gift-name">${gift.name}</div>
            </div>
            <img src="${gift.imageUrl}" alt="${gift.name}" class="gift-fullscreen-image">
        `;
        
        document.body.appendChild(animationContainer);
        
        // إزالة الرسوم المتحركة بعد انتهائها
        setTimeout(() => {
            if (animationContainer.parentNode) {
                animationContainer.parentNode.removeChild(animationContainer);
            }
        }, gift.duration);
    }

    // حفظ الهدية في السجل
    saveGiftToHistory(senderName) {
        const giftHistory = JSON.parse(localStorage.getItem('giftHistory') || '[]');
        giftHistory.push({
            gift: this.selectedGift,
            sender: senderName,
            timestamp: new Date().toLocaleString('ar-SA'),
            type: this.selectedGift.type
        });
        localStorage.setItem('giftHistory', JSON.stringify(giftHistory));
    }

    // عرض إشعار
    showNotification(message, type = 'info') {
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            const notification = document.createElement('div');
            notification.className = `gift-notification ${type}`;
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 3000);
        }
    }

    // إضافة تنسيقات CSS
    addGiftStyles() {
        if (document.getElementById('gift-system-styles')) return;

        const style = document.createElement('style');
        style.id = 'gift-system-styles';
        style.textContent = this.getGiftStyles();
        document.head.appendChild(style);
    }

    // تنسيقات الهدايا
    getGiftStyles() {
        return `
            /* تنسيقات عامة للهدايا */
            .gift-item {
                background: var(--card-bg, #ffffff);
                border-radius: 15px;
                padding: 15px;
                text-align: center;
                cursor: pointer;
                transition: all 0.3s ease;
                border: 2px solid transparent;
                position: relative;
                overflow: hidden;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }

            .gift-item:hover {
                transform: translateY(-5px);
                border-color: var(--primary-color, #667eea);
                box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            }

            .gift-item.common { border-color: #bdc3c7; }
            .gift-item.rare { border-color: #3498db; }
            .gift-item.epic { border-color: #9b59b6; }
            .gift-item.legendary { border-color: #f1c40f; }

            .gift-icon {
                width: 80px;
                height: 80px;
                margin: 0 auto 10px;
                border-radius: 12px;
                overflow: hidden;
                position: relative;
                background: #f8f9fa;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .gift-image {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 12px;
            }

            .gift-image.animated {
                image-rendering: high-quality;
            }

            .file-type-badge {
                position: absolute;
                top: 5px;
                left: 5px;
                background: rgba(0,0,0,0.7);
                color: white;
                padding: 2px 6px;
                border-radius: 8px;
                font-size: 10px;
                font-weight: bold;
            }

            .gift-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s ease;
                border-radius: 12px;
            }

            .gift-item:hover .gift-overlay {
                opacity: 1;
            }

            .gift-overlay i {
                color: white;
                font-size: 24px;
            }

            .gift-name {
                font-size: 14px;
                font-weight: bold;
                margin-bottom: 5px;
                color: var(--text-color, #333333);
            }

            .gift-free {
                font-size: 11px;
                color: #27ae60;
                font-weight: bold;
                background: rgba(39, 174, 96, 0.1);
                padding: 2px 8px;
                border-radius: 10px;
                display: inline-block;
            }

            .gift-duration {
                font-size: 10px;
                color: var(--text-muted, #666666);
                margin-top: 5px;
            }

            /* تأثير الشاشة الكاملة */
            .gift-fullscreen-animation {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                pointer-events: none;
                background: rgba(0, 0, 0, 0.8);
            }

            .gift-fullscreen-image {
                max-width: 90%;
                max-height: 70%;
                object-fit: contain;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.5);
                animation: giftAppear 0.5s ease-out;
            }

            .gift-sender-message {
                position: absolute;
                top: 10%;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 20px 40px;
                border-radius: 50px;
                text-align: center;
                font-family: Arial, sans-serif;
                z-index: 10000;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                animation: messageSlide 0.5s ease-out;
            }

            .sender-name {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 5px;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            }

            .gift-sender-message .gift-name {
                font-size: 18px;
                color: #ffd700;
                font-weight: bold;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
                margin: 0;
            }

            /* أنيميشن الظهور */
            @keyframes giftAppear {
                0% {
                    transform: scale(0.5) rotate(-10deg);
                    opacity: 0;
                }
                70% {
                    transform: scale(1.1) rotate(5deg);
                    opacity: 1;
                }
                100% {
                    transform: scale(1) rotate(0deg);
                    opacity: 1;
                }
            }

            @keyframes messageSlide {
                0% {
                    transform: translateX(-50%) translateY(-50px);
                    opacity: 0;
                }
                100% {
                    transform: translateX(-50%) translateY(0);
                    opacity: 1;
                }
            }

            /* تنسيقات الشبكة */
            .gifts-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                gap: 15px;
                margin-bottom: 20px;
            }

            /* تنسيقات البحث والفئات */
            .gift-controls {
                margin-bottom: 20px;
                display: flex;
                flex-direction: column;
                gap: 15px;
            }

            .gift-search input {
                width: 100%;
                padding: 12px;
                border: 2px solid var(--border-color, #e0e0e0);
                border-radius: 10px;
                background: var(--input-bg, #f8f9fa);
                color: var(--text-color, #333333);
                font-size: 14px;
            }

            .gift-categories {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            .gift-category-btn {
                padding: 8px 16px;
                border: 2px solid var(--border-color, #e0e0e0);
                border-radius: 20px;
                background: var(--input-bg, #f8f9fa);
                color: var(--text-color, #333333);
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 12px;
                font-weight: bold;
            }

            .gift-category-btn.active {
                background: var(--primary-color, #667eea);
                color: white;
                border-color: var(--primary-color, #667eea);
            }

            .gift-category-btn:hover {
                transform: translateY(-2px);
            }

            /* تنسيقات النوافذ المنبثقة */
            .gift-modal {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                z-index: 1000;
                align-items: center;
                justify-content: center;
            }

            .modal-content {
                background: white;
                border-radius: 15px;
                max-width: 500px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }

            .modal-content.large {
                max-width: 800px;
            }

            .modal-header {
                padding: 20px;
                border-bottom: 1px solid #eee;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .modal-header h2, .modal-header h3 {
                margin: 0;
                color: #333;
            }

            .close-btn {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #999;
            }

            .modal-body {
                padding: 20px;
            }

            .modal-footer {
                padding: 20px;
                border-top: 1px solid #eee;
                display: flex;
                gap: 10px;
                justify-content: flex-end;
            }

            /* تنسيقات النماذج */
            .form-group {
                margin-bottom: 15px;
            }

            .form-group label {
                display: block;
                margin-bottom: 5px;
                font-weight: bold;
                color: #333;
            }

            .form-input {
                width: 100%;
                padding: 10px;
                border: 2px solid #e0e0e0;
                border-radius: 8px;
                font-size: 14px;
                box-sizing: border-box;
            }

            .form-input:focus {
                border-color: #667eea;
                outline: none;
            }

            textarea.form-input {
                min-height: 80px;
                resize: vertical;
            }

            /* الأزرار */
            .btn {
                padding: 10px 20px;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                transition: all 0.3s ease;
                display: inline-flex;
                align-items: center;
                gap: 8px;
            }

            .btn-primary {
                background: #667eea;
                color: white;
            }

            .btn-primary:hover {
                background: #5a6fd8;
                transform: translateY(-2px);
            }

            .btn-secondary {
                background: #95a5a6;
                color: white;
            }

            .btn-secondary:hover {
                background: #7f8c8d;
            }

            /* معاينة الصورة */
            .gift-preview {
                margin: 15px 0;
                text-align: center;
                min-height: 100px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .preview-loading, .preview-error {
                color: #666;
                font-style: italic;
            }

            .preview-error {
                color: #e74c3c;
            }

            /* الإشعارات */
            .gift-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                z-index: 1003;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                font-family: Arial, sans-serif;
                color: white;
                animation: notificationSlide 0.3s ease-out;
            }

            .gift-notification.success {
                background: #27ae60;
            }

            .gift-notification.error {
                background: #e74c3c;
            }

            .gift-notification.warning {
                background: #f39c12;
            }

            .gift-notification.info {
                background: #3498db;
            }

            @keyframes notificationSlide {
                0% {
                    transform: translateX(100%);
                    opacity: 0;
                }
                100% {
                    transform: translateX(0);
                    opacity: 1;
                }
            }

            /* التجاوب مع الشاشات الصغيرة */
            @media (max-width: 768px) {
                .gifts-grid {
                    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                    gap: 10px;
                }
                
                .modal-content {
                    width: 95%;
                    margin: 10px;
                }
                
                .gift-controls {
                    flex-direction: column;
                }
            }
        `;
    }

    // دالة لإضافة هدية جديدة
    addCustomGift(giftData) {
        const giftId = 'custom_' + Date.now();
        this.gifts[giftId] = {
            ...giftData,
            id: giftId
        };
        this.saveCustomGifts();
        this.renderGiftsGrid();
    }

    // دالة لإزالة هدية مخصصة
    removeCustomGift(giftId) {
        if (this.gifts[giftId] && giftId.startsWith('custom_')) {
            delete this.gifts[giftId];
            this.saveCustomGifts();
            this.renderGiftsGrid();
            this.showNotification('تم حذف الهدية بنجاح', 'success');
        }
    }

    // دالة لتحميل الهدايا من ملف خارجي
    async loadGiftsFromUrl(url) {
        try {
            const response = await fetch(url);
            const giftsData = await response.json();
            Object.assign(this.gifts, giftsData);
            this.renderGiftsGrid();
            this.showNotification('تم تحميل الهدايا بنجاح', 'success');
        } catch (error) {
            this.showNotification('فشل في تحميل الهدايا', 'error');
            console.error('Error loading gifts:', error);
        }
    }
}

// إنشاء نسخة من نظام الهدايا
const giftSystem = new GiftSystem();
window.giftSystem = giftSystem;

// إعداد الأحداث عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('Enhanced Gift System loaded successfully');
    
    // محاولة الحصول على المستخدم الحالي
    setTimeout(() => {
        if (window.currentUser) {
            giftSystem.updateCurrentUser(window.currentUser);
        }
    }, 1000);
});

// دالة لتحديث المستخدم الحالي
GiftSystem.prototype.updateCurrentUser = function(user) {
    this.currentUser = user;
};

// دالة مساعدة لفتح صندوق الهدايا
function openGiftBox() {
    giftSystem.openGiftBox();
}

// دالة مساعدة لإضافة هدية مخصصة
function addCustomGift() {
    giftSystem.openCustomGiftModal();
}

// دالة مساعدة لتحميل الهدايا من رابط
function loadGiftsFromUrl(url) {
    giftSystem.loadGiftsFromUrl(url);
}