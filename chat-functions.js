// وظائف إدارة الدردشة والرسائل - النسخة المطورة

// إرسال رسالة عادية
function sendMessage() {
    try {
        if (!userPermissions.canChat) {
            showNotification("ليس لديك الصلاحية لإرسال الرسائل في هذه الغرفة", "error");
            return;
        }

        const msg = messageInput.value.trim();
        if (msg === "") return;

        const processedContent = convertYouTubeLinks(msg);

        const messageData = {
            senderId: currentUser.uid,
            senderName: currentUsername,
            senderAvatar: currentUserAvatar,
            content: processedContent,
            isAdmin: isAdmin,
            isModerator: isModerator,
            isVIP: isVIP,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };

        if (isRoomOwner) {
            messageData.isOwner = true;
        }

        firebase.database().ref(`messages/${roomId}`).push().set(messageData)
            .then(() => {
                console.log("تم إرسال الرسالة بنجاح");
            })
            .catch((error) => {
                console.error("خطأ في إرسال الرسالة:", error);
                showNotification("حدث خطأ في إرسال الرسالة", "error");
            });

        messageInput.value = "";
        
        // إيقاف مؤشر الكتابة
        if (typingRef) {
            typingRef.remove().catch(error => {
                console.error("خطأ في إزالة مؤشر الكتابة:", error);
            });
        }
        isTyping = false;
        
        if (!isScrolledUp) {
            setTimeout(scrollToBottom, 100);
        }
    } catch (error) {
        console.error("خطأ غير متوقع في sendMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// إرسال رسالة مميزة
function sendImportantMessage() {
    try {
        if (!(isAdmin || isModerator)) {
            showNotification("فقط المديرون والمساعدون يمكنهم إرسال رسائل مميزة", "error");
            return;
        }

        const msg = messageInput.value.trim();
        if (msg === "") return;

        const processedContent = convertYouTubeLinks(msg);

        const messageData = {
            senderId: currentUser.uid,
            senderName: currentUsername,
            senderAvatar: currentUserAvatar,
            content: processedContent,
            isAdmin: isAdmin,
            isModerator: isModerator,
            isImportant: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };

        if (isRoomOwner) {
            messageData.isOwner = true;
        }

        firebase.database().ref(`messages/${roomId}`).push().set(messageData)
            .then(() => {
                console.log("تم إرسال الرسالة المميزة بنجاح");
            })
            .catch((error) => {
                console.error("خطأ في إرسال الرسالة المميزة:", error);
                showNotification("حدث خطأ في إرسال الرسالة المميزة", "error");
            });

        messageInput.value = "";
        
        // إيقاف مؤشر الكتابة
        if (typingRef) {
            typingRef.remove().catch(error => {
                console.error("خطأ في إزالة مؤشر الكتابة:", error);
            });
        }
        isTyping = false;
        
        if (!isScrolledUp) {
            setTimeout(scrollToBottom, 100);
        }
    } catch (error) {
        console.error("خطأ غير متوقع في sendImportantMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// تحويل روابط يوتيوب إلى مشغلات مضمنة
function convertYouTubeLinks(text) {
    try {
        const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
        return text.replace(youtubeRegex, (match, videoId) => {
            return `<div class="youtube-embed"><div class="video-controls"><button class="video-control-btn" onclick="minimizeVideo(this)"><i class="fas fa-window-minimize"></i></button><button class="video-control-btn" onclick="closeVideo(this)"><i class="fas fa-times"></i></button></div><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
        });
    } catch (error) {
        console.error("خطأ في تحويل رابط يوتيوب:", error);
        return text;
    }
}

// تصغير فيديو يوتيوب
function minimizeVideo(btn) {
    try {
        const embed = btn.closest('.youtube-embed');
        if (embed) {
            const iframe = embed.querySelector('iframe');
            if (iframe) {
                iframe.style.height = '150px';
                iframe.style.width = '200px';
            }
        }
    } catch (error) {
        console.error("خطأ في تصغير الفيديو:", error);
    }
}

// إغلاق فيديو يوتيوب
function closeVideo(btn) {
    try {
        const embed = btn.closest('.youtube-embed');
        if (embed) {
            embed.style.display = 'none';
        }
    } catch (error) {
        console.error("خطأ في إغلاق الفيديو:", error);
    }
}

// التعامل مع ضغط المفاتيح
function handleKeyPress(e) {
    try {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    } catch (error) {
        console.error("خطأ في handleKeyPress:", error);
    }
}

// التعامل مع الكتابة
function handleTyping() {
    try {
        if (!isTyping) {
            isTyping = true;
            if (typingRef) {
                typingRef.set({
                    username: currentUsername,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                }).catch(error => {
                    console.error("خطأ في تعيين مؤشر الكتابة:", error);
                });
            }
        }
        
        // إعادة تعيين المؤقت
        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }
        
        typingTimeout = setTimeout(() => {
            isTyping = false;
            if (typingRef) {
                typingRef.remove().catch(error => {
                    console.error("خطأ في إزالة مؤشر الكتابة:", error);
                });
            }
        }, 3000);
    } catch (error) {
        console.error("خطأ في handleTyping:", error);
    }
}

// الاستماع للرسائل الجديدة
function listenForMessages() {
    try {
        messagesContainer.innerHTML = "";
        if (loadingMessages) {
            loadingMessages.style.display = "block";
        }
        
        messagesRef = firebase.database().ref(`messages/${roomId}`).orderByChild("timestamp").limitToLast(messagesLimit);
        
        messagesRef.on("value", snapshot => {
            try {
                messagesContainer.innerHTML = "";
                const messages = [];
                
                snapshot.forEach(childSnapshot => {
                    const msg = childSnapshot.val();
                    msg.id = childSnapshot.key;
                    messages.push(msg);
                });
                
                if (messages.length > 0) {
                    oldestMessageTimestamp = messages[0].timestamp;
                }
                
                displayMessages(messages);
                if (loadingMessages) {
                    loadingMessages.style.display = "none";
                }
                
                if (!isScrolledUp) {
                    setTimeout(scrollToBottom, 100);
                }
            } catch (error) {
                console.error("خطأ في معالجة الرسائل:", error);
                if (loadingMessages) {
                    loadingMessages.style.display = "none";
                }
            }
        }, (error) => {
            console.error("خطأ في تحميل الرسائل:", error);
            showNotification("خطأ في تحميل الرسائل", "error");
            if (loadingMessages) {
                loadingMessages.style.display = "none";
            }
        });
    } catch (error) {
        console.error("خطأ في listenForMessages:", error);
        showNotification("خطأ في تحميل الرسائل", "error");
        if (loadingMessages) {
            loadingMessages.style.display = "none";
        }
    }
}

// تحميل المزيد من الرسائل
function loadMoreMessages() {
    try {
        if (messagesContainer.scrollTop === 0 && oldestMessageTimestamp) {
            if (loadingMessages) {
                loadingMessages.style.display = "block";
            }
            
            firebase.database().ref(`messages/${roomId}`)
                .orderByChild("timestamp")
                .endBefore(oldestMessageTimestamp)
                .limitToLast(messagesLimit)
                .once("value", snapshot => {
                    try {
                        const newMessages = [];
                        let newOldestTimestamp = oldestMessageTimestamp;
                        
                        snapshot.forEach(childSnapshot => {
                            const msg = childSnapshot.val();
                            msg.id = childSnapshot.key;
                            newMessages.push(msg);
                        });
                        
                        if (newMessages.length > 0) {
                            newOldestTimestamp = newMessages[0].timestamp;
                            
                            // حفظ موضع التمرير الحالي
                            const oldScrollHeight = messagesContainer.scrollHeight;
                            
                            // عرض الرسائل الجديدة في الأعلى
                            displayMessages(newMessages, true);
                            
                            // ضبط موضع التمرير بعد إضافة الرسائل الجديدة
                            const newScrollHeight = messagesContainer.scrollHeight;
                            messagesContainer.scrollTop = newScrollHeight - oldScrollHeight;
                            
                            oldestMessageTimestamp = newOldestTimestamp;
                        }
                        
                        if (loadingMessages) {
                            loadingMessages.style.display = "none";
                        }
                    } catch (error) {
                        console.error("خطأ في معالجة الرسائل الإضافية:", error);
                        if (loadingMessages) {
                            loadingMessages.style.display = "none";
                        }
                    }
                }, (error) => {
                    console.error("خطأ في تحميل الرسائل الإضافية:", error);
                    if (loadingMessages) {
                        loadingMessages.style.display = "none";
                    }
                });
        }
    } catch (error) {
        console.error("خطأ في loadMoreMessages:", error);
        if (loadingMessages) {
            loadingMessages.style.display = "none";
        }
    }
}

// عرض الرسائل
function displayMessages(messages, prepend = false) {
    try {
        const fragment = document.createDocumentFragment();
        
        messages.forEach(msg => {
            try {
                const msgDiv = document.createElement("div");
                msgDiv.className = "message";
                msgDiv.id = `message-${msg.id}`;
                
                if (msg.isSystem) {
                    msgDiv.classList.add("system-message");
                    msgDiv.innerHTML = msg.content;
                } else {
                    // تحديد فئة الرسالة حسب نوع المرسل
                    if (msg.isAdmin) msgDiv.classList.add("admin-message");
                    if (msg.isModerator) msgDiv.classList.add("moderator-message");
                    if (msg.isVIP) msgDiv.classList.add("vip-message");
                    if (msg.isImportant) msgDiv.classList.add("important-message");
                    if (msg.isOwner) msgDiv.classList.add("owner-message");
                    if (msg.isPrivate) msgDiv.classList.add("private-message");
                    if (msg.content && msg.content.match(/youtube\.com|youtu\.be/)) {
                        msgDiv.classList.add("youtube-message");
                    }
                    
                    // تنسيق الوقت
                    const messageTime = msg.timestamp ? formatTime(msg.timestamp) : 'الآن';
                    
                    // تحديد رتبة المرسل
                    let rankClass = '';
                    let rankText = '';
                    
                    if (msg.isOwner) {
                        rankClass = 'owner-name';
                        rankText = 'مالك';
                    } else if (msg.isAdmin) {
                        rankClass = 'admin-name';
                        rankText = 'مدير';
                    } else if (msg.isModerator) {
                        rankClass = 'moderator-name';
                        rankText = 'مساعد';
                    } else if (msg.isVIP) {
                        rankClass = 'vip-name';
                        rankText = 'VIP';
                    } else {
                        rankClass = '';
                        rankText = 'عضو';
                    }
                    
                    // بناء محتوى الرسالة
                    let messageContent = `
                        <div class="message-header">
                            <img src="${msg.senderAvatar || 'https://via.placeholder.com/42'}" 
                                 class="sender-avatar"
                                 onerror="this.src='https://via.placeholder.com/42'"
                                 onclick="showUserOptions('${msg.senderId}', '${msg.senderName || 'مستخدم'}')">
                            <div class="sender-info">
                                <div>
                                    <span class="sender-name ${rankClass}"
                                          onclick="showUserOptions('${msg.senderId}', '${msg.senderName || 'مستخدم'}')">
                                        ${msg.senderName || 'مستخدم'}
                                    </span>
                                    <span class="message-time">${messageTime}</span>
                                </div>
                            </div>
                        </div>
                        <div class="message-content">${msg.content || ''}</div>
                    `;
                    
                    // إضافة علامة التعديل إذا كانت الرسالة معدلة
                    if (msg.edited) {
                        messageContent += `<div class="message-edited">تم التعديل</div>`;
                    }
                    
                    msgDiv.innerHTML = messageContent;
                    
                    // إضافة خيارات الرسالة إذا كان المستخدم لديه الصلاحية
                    if ((msg.senderId === currentUser.uid || isAdmin || isModerator) && !msg.isSystem) {
                        const messageActions = document.createElement("div");
                        messageActions.className = "message-actions";
                        
                        if (msg.senderId === currentUser.uid) {
                            messageActions.innerHTML += `
                                <span class="message-action edit" onclick="editMessage('${msg.id}')">تعديل</span>
                            `;
                        }
                        
                        if (msg.senderId === currentUser.uid || isAdmin || isModerator) {
                            messageActions.innerHTML += `
                                <span class="message-action delete" onclick="deleteMessage('${msg.id}')">حذف</span>
                            `;
                        }
                        
                        messageActions.innerHTML += `
                            <span class="message-action report" onclick="reportMessage('${msg.id}')">إبلاغ</span>
                        `;
                        
                        msgDiv.appendChild(messageActions);
                    }
                }
                
                fragment.appendChild(msgDiv);
            } catch (error) {
                console.error("خطأ في عرض رسالة:", error);
            }
        });
        
        if (prepend) {
            messagesContainer.insertBefore(fragment, messagesContainer.firstChild);
        } else {
            messagesContainer.appendChild(fragment);
        }
    } catch (error) {
        console.error("خطأ في displayMessages:", error);
    }
}

// تنسيق الوقت
function formatTime(timestamp) {
    try {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // أقل من دقيقة
            return 'الآن';
        } else if (diff < 3600000) { // أقل من ساعة
            const minutes = Math.floor(diff / 60000);
            return `منذ ${minutes} دقيقة`;
        } else if (diff < 86400000) { // أقل من يوم
            const hours = Math.floor(diff / 3600000);
            return `منذ ${hours} ساعة`;
        } else {
            const days = Math.floor(diff / 86400000);
            return `منذ ${days} يوم`;
        }
    } catch (error) {
        console.error("خطأ في تنسيق الوقت:", error);
        return 'الآن';
    }
}

// تحرير رسالة
function editMessage(messageId) {
    try {
        const messageRef = firebase.database().ref(`messages/${roomId}/${messageId}`);
        messageRef.once('value').then(snapshot => {
            const message = snapshot.val();
            if (message) {
                editingMessageId = messageId;
                const editMessageText = document.getElementById('editMessageText');
                if (editMessageText) {
                    editMessageText.value = message.content ? message.content.replace(/<[^>]*>/g, '') : '';
                }
                const editMessageModal = document.getElementById('editMessageModal');
                if (editMessageModal) {
                    editMessageModal.style.display = "block";
                }
            }
        }).catch(error => {
            console.error("خطأ في تحرير الرسالة:", error);
            showNotification("حدث خطأ في تحرير الرسالة", "error");
        });
    } catch (error) {
        console.error("خطأ غير متوقع في editMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// حفظ الرسالة المحررة
function saveEditedMessage() {
    try {
        if (!editingMessageId) return;
        
        const editMessageText = document.getElementById('editMessageText');
        if (!editMessageText) return;
        
        const newContent = editMessageText.value.trim();
        if (newContent === "") {
            showNotification("الرسالة لا يمكن أن تكون فارغة", "error");
            return;
        }
        
        // تحويل روابط يوتيوب إذا وجدت
        const processedContent = convertYouTubeLinks(newContent);
        
        const updates = {
            content: processedContent,
            edited: true,
            editTimestamp: firebase.database.ServerValue.TIMESTAMP
        };
        
        firebase.database().ref(`messages/${roomId}/${editingMessageId}`).update(updates)
            .then(() => {
                closeEditModal();
                showNotification("تم تعديل الرسالة بنجاح", "success");
            })
            .catch(error => {
                console.error("خطأ في تعديل الرسالة:", error);
                showNotification("خطأ في تعديل الرسالة", "error");
            });
    } catch (error) {
        console.error("خطأ غير متوقع في saveEditedMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// إغلاق نافذة التحرير
function closeEditModal() {
    try {
        const editMessageModal = document.getElementById('editMessageModal');
        if (editMessageModal) {
            editMessageModal.style.display = "none";
        }
        const editMessageText = document.getElementById('editMessageText');
        if (editMessageText) {
            editMessageText.value = "";
        }
        editingMessageId = null;
    } catch (error) {
        console.error("خطأ في إغلاق نافذة التحرير:", error);
    }
}

// حذف رسالة
function deleteMessage(messageId) {
    try {
        if (confirm("هل أنت متأكد من حذف هذه الرسالة؟")) {
            const updates = {
                content: "تم حذف هذه الرسالة",
                deleted: true,
                deletedBy: currentUser.uid,
                deleteTimestamp: firebase.database.ServerValue.TIMESTAMP
            };
            
            firebase.database().ref(`messages/${roomId}/${messageId}`).update(updates)
                .then(() => {
                    showNotification("تم حذف الرسالة بنجاح", "success");
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء حذف الرسالة:", error);
                    showNotification("حدث خطأ أثناء حذف الرسالة", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في deleteMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// الإبلاغ عن رسالة
function reportMessage(messageId) {
    try {
        firebase.database().ref(`messages/${roomId}/${messageId}`).once('value').then(snapshot => {
            const message = snapshot.val();
            if (message) {
                const reportReason = prompt("الرجاء إدخال سبب الإبلاغ عن هذه الرسالة:");
                if (reportReason) {
                    firebase.database().ref(`reports/${roomId}`).push().set({
                        messageId: messageId,
                        messageContent: message.content || '',
                        reporterId: currentUser.uid,
                        reporterName: currentUsername,
                        reportedUserId: message.senderId,
                        reportedUserName: message.senderName || 'مستخدم',
                        reason: reportReason,
                        timestamp: firebase.database.ServerValue.TIMESTAMP
                    }).then(() => {
                        showNotification("تم الإبلاغ عن الرسالة بنجاح", "success");
                    }).catch(error => {
                        console.error("خطأ في الإبلاغ عن الرسالة:", error);
                        showNotification("حدث خطأ في الإبلاغ عن الرسالة", "error");
                    });
                }
            }
        }).catch(error => {
            console.error("خطأ في جلب بيانات الرسالة:", error);
            showNotification("حدث خطأ في الإبلاغ عن الرسالة", "error");
        });
    } catch (error) {
        console.error("خطأ غير متوقع في reportMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// الاستماع لمؤشرات الكتابة
function listenForTyping() {
    try {
        firebase.database().ref(`typing/${roomId}`).on("child_added", snapshot => {
            try {
                const typingData = snapshot.val();
                if (typingData && typingData.username !== currentUsername) {
                    if (typingIndicator) {
                        typingIndicator.textContent = `${typingData.username} يكتب...`;
                        typingIndicator.style.display = "block";
                    }
                }
            } catch (error) {
                console.error("خطأ في معالجة مؤشر الكتابة:", error);
            }
        });
        
        firebase.database().ref(`typing/${roomId}`).on("child_removed", snapshot => {
            try {
                if (typingIndicator) {
                    typingIndicator.style.display = "none";
                }
            } catch (error) {
                console.error("خطأ في إخفاء مؤشر الكتابة:", error);
            }
        });
    } catch (error) {
        console.error("خطأ في listenForTyping:", error);
    }
}

// إرسال رسالة نظام
function sendSystemMessage(content) {
    try {
        firebase.database().ref(`messages/${roomId}`).push().set({
            senderId: currentUser.uid,
            senderName: "النظام",
            content: content,
            isAdmin: true,
            isSystem: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        }).catch(error => {
            console.error("خطأ في إرسال رسالة النظام:", error);
        });
    } catch (error) {
        console.error("خطأ غير متوقع في sendSystemMessage:", error);
    }
}

// دالة محسنة لجلب بيانات جميع المستخدمين
function getAllUsersData() {
    try {
        const usersRef = firebase.database().ref('users');
        
        return usersRef.once('value').then(snapshot => {
            const users = {};
            snapshot.forEach(childSnapshot => {
                users[childSnapshot.key] = childSnapshot.val();
            });
            return users;
        }).catch(error => {
            console.error("خطأ في جلب بيانات المستخدمين:", error);
            return {};
        });
    } catch (error) {
        console.error("خطأ غير متوقع في getAllUsersData:", error);
        return Promise.resolve({});
    }
}

// دالة محسنة لجلب إحصائيات المستخدم من جميع الغرف
function getUserGlobalStats(userId) {
    try {
        const stats = {
            totalMessages: 0,
            importantMessages: 0,
            youtubeMessages: 0,
            editedMessages: 0,
            roomsJoined: 0,
            ownedRooms: 0,
            adminRooms: 0,
            moderatorRooms: 0,
            reportsMade: 0,
            timesReported: 0
        };

        const promises = [];

        // جلب جميع الرسائل
        promises.push(
            firebase.database().ref('messages').once('value').then(snapshot => {
                snapshot.forEach(roomSnapshot => {
                    roomSnapshot.forEach(messageSnapshot => {
                        const message = messageSnapshot.val();
                        if (message.senderId === userId) {
                            stats.totalMessages++;
                            if (message.isImportant) stats.importantMessages++;
                            if (message.content && message.content.includes('youtube.com/embed')) stats.youtubeMessages++;
                            if (message.edited) stats.editedMessages++;
                        }
                    });
                });
            })
        );

        // جلب بيانات الغرف
        promises.push(
            firebase.database().ref('rooms').once('value').then(snapshot => {
                snapshot.forEach(roomSnapshot => {
                    const room = roomSnapshot.val();
                    if (room.owner === userId) {
                        stats.ownedRooms++;
                    }
                    if (room.admins && room.admins[userId]) {
                        stats.adminRooms++;
                    }
                    if (room.moderators && room.moderators[userId]) {
                        stats.moderatorRooms++;
                    }
                });
            })
        );

        // جلب العضوية في الغرف
        promises.push(
            firebase.database().ref('roomUsers').once('value').then(snapshot => {
                snapshot.forEach(roomSnapshot => {
                    if (roomSnapshot.child(userId).exists()) {
                        stats.roomsJoined++;
                    }
                });
            })
        );

        // جلب التبليغات
        promises.push(
            firebase.database().ref('reports').once('value').then(snapshot => {
                snapshot.forEach(roomSnapshot => {
                    roomSnapshot.forEach(reportSnapshot => {
                        const report = reportSnapshot.val();
                        if (report.reporterId === userId) {
                            stats.reportsMade++;
                        }
                        if (report.reportedUserId === userId) {
                            stats.timesReported++;
                        }
                    });
                });
            })
        );

        return Promise.all(promises).then(() => stats).catch(error => {
            console.error("خطأ في جلب الإحصائيات:", error);
            return stats;
        });
    } catch (error) {
        console.error("خطأ غير متوقع في getUserGlobalStats:", error);
        return Promise.resolve({});
    }
}

// دالة محسنة لعرض بيانات المستخدم
function displayUserProfile(userId, userData, userStats) {
    try {
        // تحديث واجهة البروفايل بالبيانات
        const profileName = document.getElementById('profileName');
        const profileAvatar = document.getElementById('profileAvatar');
        const userEmail = document.getElementById('userEmail');
        const userBio = document.getElementById('userBio');
        
        if (profileName) profileName.textContent = userData.username || 'مستخدم';
        if (profileAvatar) profileAvatar.src = userData.avatar || 'https://via.placeholder.com/120';
        if (userEmail) userEmail.textContent = userData.email || 'لا يوجد بريد';
        if (userBio) userBio.textContent = userData.bio || 'لا توجد نبذة';

        // تحديث الإحصائيات
        updateStatisticsDisplay(userStats);
        
    } catch (error) {
        console.error("خطأ في عرض بيانات المستخدم:", error);
    }
}

// دالة مساعدة للتحقق من وجود العناصر قبل استخدامها
function getElementSafe(elementId) {
    try {
        return document.getElementById(elementId);
    } catch (error) {
        console.error(`خطأ في الوصول للعنصر: ${elementId}`, error);
        return null;
    }
}

// تهيئة آمنة للتطبيق
function initializeAppSafely() {
    try {
        // التحقق من وجود Firebase
        if (typeof firebase === 'undefined') {
            console.error("Firebase غير محمل");
            return;
        }

        // التحقق من تسجيل الدخول
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                currentUser = user;
                initializeUserData();
            } else {
                // توجيه إلى صفحة تسجيل الدخول
                window.location.href = 'login.html';
            }
        });

    } catch (error) {
        console.error("خطأ في تهيئة التطبيق:", error);
    }
}

// استدعاء التهيئة الآمنة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initializeAppSafely();
});