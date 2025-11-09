// وظائف الإدارة والصلاحيات - النسخة المحسنة والخالية من الأخطاء

// طرد مستخدم من الغرفة
function kickUser() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!(isAdmin || isModerator)) {
            showNotification("فقط المديرون والمساعدون يمكنهم طرد الأعضاء", "error");
            return;
        }
        
        if (!selectedUserId) {
            showNotification("لم يتم تحديد مستخدم", "error");
            return;
        }
        
        if (selectedUserId === currentUser.uid) {
            showNotification("لا يمكنك طرد نفسك", "error");
            return;
        }
        
        if (selectedUserData && selectedUserData.isOwner) {
            showNotification("لا يمكنك طرد مالك الغرفة", "error");
            return;
        }
        
        if (selectedUserData && selectedUserData.isAdmin && !isRoomOwner) {
            showNotification("فقط مالك الغرفة يمكنه طرد مدير آخر", "error");
            return;
        }
        
        const username = selectedUserData?.username || 'المستخدم';
        
        if (confirm(`هل أنت متأكد من طرد ${username} من الغرفة؟`)) {
            const updates = {};
            
            // إزالة المستخدم من غرفة الدردشة
            updates[`roomUsers/${roomId}/${selectedUserId}`] = null;
            
            // تحديث صلاحيات المستخدم
            updates[`roomPermissions/${roomId}/${selectedUserId}`] = {
                canChat: false,
                bannedBy: currentUser.uid,
                banReason: "طرد من الغرفة",
                timestamp: firebase.database.ServerValue.TIMESTAMP
            };

            // تحديث إحصائيات الطرد
            updates[`users/${selectedUserId}/stats/bansCount`] = firebase.database.ServerValue.increment(1);
            updates[`users/${currentUser.uid}/stats/kicksCount`] = firebase.database.ServerValue.increment(1);
            
            firebase.database().ref().update(updates)
                .then(() => {
                    sendSystemMessage(`تم طرد ${username} من الغرفة`);
                    showNotification(`تم طرد ${username} بنجاح`, "success");
                    closeUserOptions();
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء طرد المستخدم:", error);
                    showNotification("حدث خطأ أثناء طرد المستخدم", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في kickUser:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// تغيير حالة المدير للمستخدم
function toggleAdminStatus() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!isRoomOwner) {
            showNotification("فقط مالك الغرفة يمكنه تعديل صلاحيات المدير", "error");
            return;
        }
        
        if (!selectedUserId) {
            showNotification("لم يتم تحديد مستخدم", "error");
            return;
        }
        
        if (selectedUserId === currentUser.uid) {
            showNotification("لا يمكنك تعديل صلاحياتك الخاصة", "error");
            return;
        }
        
        if (selectedUserData && selectedUserData.isOwner) {
            showNotification("لا يمكنك تعديل صلاحيات مالك الغرفة", "error");
            return;
        }
        
        const newAdminStatus = !(selectedUserData?.isAdmin || false);
        const action = newAdminStatus ? "ترقية" : "تنزيل";
        const username = selectedUserData?.username || 'المستخدم';
        
        if (confirm(`هل أنت متأكد من ${action} ${username} ${newAdminStatus ? 'إلى مدير' : 'إلى عضو عادي'}؟`)) {
            const updates = {};
            
            if (newAdminStatus) {
                // ترقية إلى مدير
                updates[`rooms/${roomId}/admins/${selectedUserId}`] = {
                    role: "admin",
                    assignedBy: currentUser.uid,
                    assignedByName: currentUsername,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                };
                updates[`roomUsers/${roomId}/${selectedUserId}/isAdmin`] = true;
                updates[`roomUsers/${roomId}/${selectedUserId}/isModerator`] = null;
                
                // تحديث الإحصائيات
                updates[`users/${selectedUserId}/stats/promotionsCount`] = firebase.database.ServerValue.increment(1);
            } else {
                // تنزيل إلى عضو عادي
                updates[`rooms/${roomId}/admins/${selectedUserId}`] = null;
                updates[`roomUsers/${roomId}/${selectedUserId}/isAdmin`] = false;
            }
            
            firebase.database().ref().update(updates)
                .then(() => {
                    sendSystemMessage(`تم ${newAdminStatus ? 'ترقية' : 'تنزيل'} ${username} ${newAdminStatus ? 'إلى مدير' : 'إلى عضو عادي'}`);
                    showNotification(`تم ${action} المستخدم بنجاح`, "success");
                    closeUserOptions();
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء تحديث الصلاحيات:", error);
                    showNotification("حدث خطأ أثناء تحديث الصلاحيات", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في toggleAdminStatus:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// تغيير حالة المساعد للمستخدم
function toggleModeratorStatus() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!isAdmin) {
            showNotification("فقط المديرون يمكنهم تعديل صلاحيات المساعدين", "error");
            return;
        }
        
        if (!selectedUserId) {
            showNotification("لم يتم تحديد مستخدم", "error");
            return;
        }
        
        if (selectedUserId === currentUser.uid) {
            showNotification("لا يمكنك تعديل صلاحياتك الخاصة", "error");
            return;
        }
        
        if (selectedUserData && (selectedUserData.isOwner || selectedUserData.isAdmin)) {
            showNotification("لا يمكنك تعديل صلاحيات المالك أو المديرين", "error");
            return;
        }
        
        const newModeratorStatus = !(selectedUserData?.isModerator || false);
        const action = newModeratorStatus ? "ترقية" : "تنزيل";
        const username = selectedUserData?.username || 'المستخدم';
        
        if (confirm(`هل أنت متأكد من ${action} ${username} ${newModeratorStatus ? 'إلى مساعد' : 'إلى عضو عادي'}؟`)) {
            const updates = {};
            
            if (newModeratorStatus) {
                updates[`rooms/${roomId}/moderators/${selectedUserId}`] = {
                    role: "moderator",
                    assignedBy: currentUser.uid,
                    assignedByName: currentUsername,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                };
                updates[`roomUsers/${roomId}/${selectedUserId}/isModerator`] = true;
                
                // تحديث الإحصائيات
                updates[`users/${selectedUserId}/stats/promotionsCount`] = firebase.database.ServerValue.increment(1);
            } else {
                updates[`rooms/${roomId}/moderators/${selectedUserId}`] = null;
                updates[`roomUsers/${roomId}/${selectedUserId}/isModerator`] = false;
            }
            
            firebase.database().ref().update(updates)
                .then(() => {
                    sendSystemMessage(`تم ${newModeratorStatus ? 'ترقية' : 'تنزيل'} ${username} ${newModeratorStatus ? 'إلى مساعد' : 'إلى عضو عادي'}`);
                    showNotification(`تم ${action} المستخدم بنجاح`, "success");
                    closeUserOptions();
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء تحديث الصلاحيات:", error);
                    showNotification("حدث خطأ أثناء تحديث الصلاحيات", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في toggleModeratorStatus:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// تغيير حالة VIP للمستخدم
function toggleVIPStatus() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!isAdmin) {
            showNotification("فقط المديرون يمكنهم تعديل صلاحيات الأعضاء المميزين", "error");
            return;
        }
        
        if (!selectedUserId) {
            showNotification("لم يتم تحديد مستخدم", "error");
            return;
        }
        
        if (selectedUserId === currentUser.uid) {
            showNotification("لا يمكنك تعديل صلاحياتك الخاصة", "error");
            return;
        }
        
        const newVIPStatus = !(selectedUserData?.isVIP || false);
        const action = newVIPStatus ? "ترقية" : "تنزيل";
        const username = selectedUserData?.username || 'المستخدم';
        
        if (confirm(`هل أنت متأكد من ${action} ${username} ${newVIPStatus ? 'إلى عضو مميز' : 'إلى عضو عادي'}؟`)) {
            const updates = {};
            
            if (newVIPStatus) {
                updates[`rooms/${roomId}/vips/${selectedUserId}`] = {
                    assignedBy: currentUser.uid,
                    assignedByName: currentUsername,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                };
                updates[`roomUsers/${roomId}/${selectedUserId}/isVIP`] = true;
                
                // تحديث الإحصائيات
                updates[`users/${selectedUserId}/stats/vipPromotions`] = firebase.database.ServerValue.increment(1);
            } else {
                updates[`rooms/${roomId}/vips/${selectedUserId}`] = null;
                updates[`roomUsers/${roomId}/${selectedUserId}/isVIP`] = false;
            }
            
            firebase.database().ref().update(updates)
                .then(() => {
                    sendSystemMessage(`تم ${newVIPStatus ? 'ترقية' : 'تنزيل'} ${username} ${newVIPStatus ? 'إلى عضو مميز' : 'إلى عضو عادي'}`);
                    showNotification(`تم ${action} المستخدم بنجاح`, "success");
                    closeUserOptions();
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء تحديث الصلاحيات:", error);
                    showNotification("حدث خطأ أثناء تحديث الصلاحيات", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في toggleVIPStatus:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// نقل ملكية الغرفة
function transferOwnership() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!isRoomOwner) {
            showNotification("فقط مالك الغرفة يمكنه نقل الملكية", "error");
            return;
        }
        
        showNotification("انقر على اسم المستخدم الذي تريد نقل الملكية إليه من قائمة الأعضاء", "info");
    } catch (error) {
        console.error("خطأ غير متوقع في transferOwnership:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// نقل ملكية الغرفة لمستخدم محدد
function transferOwnershipToUser() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!isRoomOwner) {
            showNotification("فقط مالك الغرفة يمكنه نقل الملكية", "error");
            return;
        }
        
        if (!selectedUserId) {
            showNotification("لم يتم تحديد مستخدم", "error");
            return;
        }
        
        if (selectedUserId === currentUser.uid) {
            showNotification("أنت بالفعل مالك الغرفة", "error");
            return;
        }
        
        const username = selectedUserData?.username || 'المستخدم';
        
        if (confirm(`هل أنت متأكد من نقل ملكية الغرفة إلى ${username}؟ لن تكون قادراً على استعادة الملكية إلا إذا قام بنقلها لك مرة أخرى.`)) {
            const updates = {};
            
            // نقل الملكية
            updates[`rooms/${roomId}/owner`] = selectedUserId;
            updates[`rooms/${roomId}/previousOwners/${currentUser.uid}`] = {
                transferredTo: selectedUserId,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            };
            
            // إذا لم يكن المستخدم الجديد مديراً، جعله مديراً
            if (!roomAdmins || !roomAdmins[selectedUserId]) {
                updates[`rooms/${roomId}/admins/${selectedUserId}`] = {
                    role: "admin",
                    assignedBy: currentUser.uid,
                    assignedByName: currentUsername,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                };
            }
            
            // إزالة صلاحيات المدير من المالك السابق (اختياري)
            updates[`rooms/${roomId}/admins/${currentUser.uid}`] = null;
            
            // تحديث بيانات الغرفة
            updates[`roomUsers/${roomId}/${selectedUserId}/isOwner`] = true;
            updates[`roomUsers/${roomId}/${selectedUserId}/isAdmin`] = true;
            updates[`roomUsers/${roomId}/${currentUser.uid}/isOwner`] = false;
            
            // تحديث الإحصائيات
            updates[`users/${selectedUserId}/stats/roomsOwned`] = firebase.database.ServerValue.increment(1);
            updates[`users/${currentUser.uid}/stats/ownershipsTransferred`] = firebase.database.ServerValue.increment(1);
            
            firebase.database().ref().update(updates)
                .then(() => {
                    sendSystemMessage(`تم نقل ملكية الغرفة إلى ${username}`);
                    showNotification("تم نقل الملكية بنجاح", "success");
                    closeUserOptions();
                    
                    // إعادة تحميل بيانات الغرفة لتحديث الصلاحيات
                    setTimeout(() => {
                        location.reload();
                    }, 2000);
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء نقل الملكية:", error);
                    showNotification("حدث خطأ أثناء نقل الملكية", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في transferOwnershipToUser:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// تنظيف جميع رسائل الغرفة
function clearRoomMessages() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        if (!(isAdmin || isModerator)) {
            showNotification("فقط المديرون والمساعدون يمكنهم تنظيف الغرفة", "error");
            return;
        }
        
        if (confirm("هل أنت متأكد من حذف جميع رسائل الغرفة؟ لا يمكن التراجع عن هذا الإجراء.")) {
            // حفظ نسخة احتياطية من الرسائل قبل الحذف
            const backupRef = firebase.database().ref(`roomBackups/${roomId}/${Date.now()}`);
            
            firebase.database().ref(`messages/${roomId}`).once('value')
                .then(snapshot => {
                    const messages = snapshot.val();
                    return backupRef.set({
                        messages: messages,
                        clearedBy: currentUser.uid,
                        clearedByName: currentUsername,
                        timestamp: firebase.database.ServerValue.TIMESTAMP
                    });
                })
                .then(() => {
                    // حذف الرسائل
                    return firebase.database().ref(`messages/${roomId}`).remove();
                })
                .then(() => {
                    sendSystemMessage("تم تنظيف جميع رسائل الغرفة");
                    showNotification("تم تنظيف الغرفة بنجاح", "success");
                    
                    // تحديث إحصائيات التنظيف
                    const updates = {};
                    updates[`users/${currentUser.uid}/stats/roomsCleared`] = firebase.database.ServerValue.increment(1);
                    updates[`rooms/${roomId}/stats/lastCleared`] = firebase.database.ServerValue.TIMESTAMP;
                    
                    return firebase.database().ref().update(updates);
                })
                .catch(error => {
                    console.error("حدث خطأ أثناء تنظيف الغرفة:", error);
                    showNotification("حدث خطأ أثناء تنظيف الغرفة", "error");
                });
        }
    } catch (error) {
        console.error("خطأ غير متوقع في clearRoomMessages:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// فتح إعدادات الغرفة
function openRoomSettings() {
    try {
        if (!roomId) {
            showNotification("لم يتم تحديد غرفة", "error");
            return;
        }
        
        const settingsUrl = `room-settings.html?roomId=${encodeURIComponent(roomId)}`;
        const windowFeatures = 'width=600,height=800,resizable=yes,scrollbars=yes';
        
        window.open(settingsUrl, 'roomSettings', windowFeatures);
    } catch (error) {
        console.error("خطأ في فتح إعدادات الغرفة:", error);
        showNotification("حدث خطأ في فتح الإعدادات", "error");
    }
}

// عرض لوحة التحكم الإدارية
function showAdminPanel() {
    try {
        const adminPanel = document.getElementById('adminPanel');
        if (adminPanel) {
            adminPanel.style.display = adminPanel.style.display === "block" ? "none" : "block";
        }
    } catch (error) {
        console.error("خطأ في عرض لوحة التحكم:", error);
    }
}

// عرض نافذة رسالة التحكم
function sendControlMessage() {
    try {
        const controlMessageModal = document.getElementById('controlMessageModal');
        const adminPanel = document.getElementById('adminPanel');
        
        if (controlMessageModal) {
            controlMessageModal.style.display = "flex";
        }
        if (adminPanel) {
            adminPanel.style.display = "none";
        }
        
        updateControlMessageUsers();
    } catch (error) {
        console.error("خطأ في عرض نافذة رسالة التحكم:", error);
    }
}

// إغلاق نافذة رسالة التحكم
function closeControlMessageModal() {
    try {
        const controlMessageModal = document.getElementById('controlMessageModal');
        const controlMessageText = document.getElementById('controlMessageText');
        
        if (controlMessageModal) {
            controlMessageModal.style.display = "none";
        }
        if (controlMessageText) {
            controlMessageText.value = "";
        }
    } catch (error) {
        console.error("خطأ في إغلاق نافذة رسالة التحكم:", error);
    }
}

// تحديث قائمة المستخدمين لرسائل التحكم
function updateControlMessageUsers() {
    try {
        const controlMessageSpecificUser = document.getElementById('controlMessageSpecificUser');
        if (!controlMessageSpecificUser) return;
        
        if (!onlineUsers || Object.keys(onlineUsers).length === 0) {
            controlMessageSpecificUser.innerHTML = '<option value="">لا يوجد مستخدمون متصلون</option>';
            return;
        }
        
        const options = Object.entries(onlineUsers).map(([userId, user]) => 
            `<option value="${userId}">${user.username || 'مستخدم'} (${userId})</option>`
        ).join('');
        
        controlMessageSpecificUser.innerHTML = '<option value="">اختر مستخدم</option>' + options;
    } catch (error) {
        console.error("خطأ في تحديث قائمة المستخدمين:", error);
    }
}

// إرسال رسالة تحكم
function submitControlMessage() {
    try {
        if (!currentUser) {
            showNotification("يجب تسجيل الدخول أولاً", "error");
            return;
        }

        const controlMessageText = document.getElementById('controlMessageText');
        if (!controlMessageText) return;
        
        const message = controlMessageText.value.trim();
        if (message === "") {
            showNotification("الرجاء إدخال رسالة التحكم", "error");
            return;
        }

        const controlMessageTarget = document.getElementById('controlMessageTarget');
        if (!controlMessageTarget) return;
        
        const target = controlMessageTarget.value;
        let targetUsers = [];
        
        switch(target) {
            case 'all':
                targetUsers = Object.keys(onlineUsers || {});
                break;
            case 'admins':
                targetUsers = Object.keys(roomAdmins || {});
                break;
            case 'moderators':
                targetUsers = Object.keys(roomModerators || {});
                break;
            case 'vips':
                targetUsers = Object.keys(roomVIPs || {});
                break;
            case 'regular':
                targetUsers = Object.keys(onlineUsers || {}).filter(uid => 
                    !(roomAdmins && roomAdmins[uid]) && 
                    !(roomModerators && roomModerators[uid]) && 
                    !(roomVIPs && roomVIPs[uid])
                );
                break;
            case 'specific':
                const controlMessageSpecificUser = document.getElementById('controlMessageSpecificUser');
                if (!controlMessageSpecificUser) return;
                
                const specificUser = controlMessageSpecificUser.value;
                if (!specificUser) {
                    showNotification("الرجاء اختيار مستخدم", "error");
                    return;
                }
                targetUsers = [specificUser];
                break;
            default:
                showNotification("نوع الهدف غير صحيح", "error");
                return;
        }

        if (targetUsers.length === 0) {
            showNotification("لا يوجد مستخدمون مستهدفون", "error");
            return;
        }

        const controlMessageData = {
            content: message,
            senderId: currentUser.uid,
            senderName: currentUsername,
            target: target,
            targetUsers: targetUsers,
            timestamp: firebase.database.ServerValue.TIMESTAMP,
            roomId: roomId
        };

        firebase.database().ref(`controlMessages/${roomId}`).push().set(controlMessageData)
            .then(() => {
                showNotification("تم إرسال رسالة التحكم بنجاح", "success");
                closeControlMessageModal();
                
                // تحديث إحصائيات رسائل التحكم
                const updates = {};
                updates[`users/${currentUser.uid}/stats/controlMessagesSent`] = firebase.database.ServerValue.increment(1);
                firebase.database().ref().update(updates);
            })
            .catch(error => {
                console.error("حدث خطأ أثناء إرسال رسالة التحكم:", error);
                showNotification("حدث خطأ أثناء إرسال رسالة التحكم", "error");
            });
    } catch (error) {
        console.error("خطأ غير متوقع في submitControlMessage:", error);
        showNotification("حدث خطأ غير متوقع", "error");
    }
}

// إضافة مستمع الحدث لرسائل التحكم بشكل آمن
function initializeControlMessageEventListener() {
    try {
        const controlMessageTarget = document.getElementById('controlMessageTarget');
        const controlMessageSpecificUser = document.getElementById('controlMessageSpecificUser');
        
        if (controlMessageTarget && controlMessageSpecificUser) {
            controlMessageTarget.addEventListener('change', function() {
                if (controlMessageSpecificUser) {
                    controlMessageSpecificUser.style.display = this.value === 'specific' ? 'block' : 'none';
                }
            });
        }
    } catch (error) {
        console.error("خطأ في إعداد مستمع حدث رسائل التحكم:", error);
    }
}

// دالة مساعدة للتحقق من الصلاحيات
function checkUserPermissions(userId, roomId) {
    return new Promise((resolve) => {
        try {
            const permissionsRef = firebase.database().ref(`roomPermissions/${roomId}/${userId}`);
            permissionsRef.once('value')
                .then(snapshot => {
                    const permissions = snapshot.val() || { canChat: true };
                    resolve(permissions);
                })
                .catch(() => {
                    resolve({ canChat: true }); // صلاحيات افتراضية في حالة الخطأ
                });
        } catch (error) {
            console.error("خطأ في التحقق من الصلاحيات:", error);
            resolve({ canChat: true });
        }
    });
}

// تهيئة نظام الإدارة
function initializeAdminSystem() {
    try {
        initializeControlMessageEventListener();
        console.log("نظام الإدارة جاهز للاستخدام");
    } catch (error) {
        console.error("خطأ في تهيئة نظام الإدارة:", error);
    }
}

// استدعاء التهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeAdminSystem, 1000);
});