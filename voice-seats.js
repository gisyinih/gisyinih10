// إدارة المقاعد الصوتية - النسخة المصححة
class VoiceSeatsManager {
    constructor() {
        this.seats = [];
        this.currentUserSeat = null;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.isTalking = false;
        this.voiceLevels = {};
        this.localStream = null;
    }

    async init() {
        try {
            await this.createSeats();
            this.setupEventListeners();
            await this.setupAudioAnalysis();
            this.listenToUserChanges();
            console.log('Voice Seats Manager initialized successfully');
        } catch (error) {
            console.error('Error initializing Voice Seats Manager:', error);
        }
    }

    async createSeats() {
        try {
            const container = document.getElementById('voiceSeatsContainer');
            if (!container) {
                console.error('Voice seats container not found');
                return;
            }

            container.innerHTML = '';

            for (let i = 1; i <= 5; i++) {
                const seat = document.createElement('div');
                seat.className = 'voice-seat';
                seat.id = `voiceSeat${i}`;
                seat.innerHTML = `
                    <div class="voice-seat-empty">
                        <i class="fas fa-microphone-slash"></i>
                        <span>Seat ${i}</span>
                    </div>
                    <div class="voice-seat-status"></div>
                    <div class="voice-level-indicator">
                        <div class="voice-level-bar" id="voiceLevel${i}"></div>
                    </div>
                    <div class="voice-seat-controls">
                        <button class="voice-control-btn mute" onclick="window.voiceManager.toggleMute('seat${i}')">
                            <i class="fas fa-volume-mute"></i>
                        </button>
                        <button class="voice-control-btn kick" onclick="window.voiceManager.kickUser('seat${i}')">
                            <i class="fas fa-user-slash"></i>
                        </button>
                    </div>
                `;
                container.appendChild(seat);
                
                this.seats.push({
                    id: `seat${i}`,
                    element: seat,
                    occupied: false,
                    userId: null,
                    username: null,
                    avatar: null,
                    muted: false,
                    talking: false
                });
            }
            
            this.updateVoiceUsersCount();
        } catch (error) {
            console.error('Error creating seats:', error);
        }
    }

    setupEventListeners() {
        try {
            setInterval(() => {
                this.updateVoiceLevels();
            }, 100);

            setInterval(() => {
                this.updateVoiceUsersCount();
            }, 2000);

            window.addEventListener('beforeunload', () => {
                this.cleanup();
            });

            window.addEventListener('offline', () => {
                this.autoLeaveSeat();
            });

        } catch (error) {
            console.error('Error setting up event listeners:', error);
        }
    }

    async setupAudioAnalysis() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Microphone access not supported');
            }

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            this.analyser.smoothingTimeConstant = 0.8;
            
            console.log('Audio analysis setup completed');
        } catch (error) {
            console.log('Cannot initialize audio analysis:', error);
        }
    }

    async toggleJoinVoice() {
        try {
            const joinBtn = document.getElementById('joinVoiceBtn');
            if (!joinBtn) {
                this.showNotification('Join button not found', 'error');
                return;
            }
            
            if (this.currentUserSeat) {
                await this.leaveSeat();
                joinBtn.classList.remove('joined');
                joinBtn.innerHTML = '<i class="fas fa-microphone"></i> Join Voice';
                this.showNotification('Left voice seat', 'info');
            } else {
                const availableSeat = this.seats.find(seat => !seat.occupied);
                if (availableSeat) {
                    await this.joinSeat(availableSeat.id);
                    joinBtn.classList.add('joined');
                    joinBtn.innerHTML = '<i class="fas fa-microphone-slash"></i> Leave Voice';
                } else {
                    this.showNotification('No available voice seats', 'error');
                }
            }
        } catch (error) {
            console.error('Error in toggleJoinVoice:', error);
            this.showNotification('Error managing voice', 'error');
        }
    }

    async joinSeat(seatId) {
        try {
            const seat = this.seats.find(s => s.id === seatId);
            if (!seat) {
                throw new Error('Seat not found');
            }

            const currentUser = firebase.auth().currentUser;
            if (!currentUser) {
                throw new Error('User not logged in');
            }

            this.localStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    channelCount: 1
                },
                video: false
            });

            if (this.audioContext && this.analyser) {
                this.microphone = this.audioContext.createMediaStreamSource(this.localStream);
                this.microphone.connect(this.analyser);
                
                if (this.audioContext.state === 'suspended') {
                    await this.audioContext.resume();
                }
            }

            seat.occupied = true;
            seat.userId = currentUser.uid;
            seat.username = currentUser.displayName || 'User';
            seat.avatar = currentUser.photoURL;
            seat.muted = false;
            seat.talking = false;

            this.updateSeatUI(seat);
            this.currentUserSeat = seatId;

            await this.saveSeatToDatabase(seat);

            this.showNotification('Joined voice seat', 'success');
            this.updateVoiceUsersCount();

        } catch (error) {
            console.error('Error joining seat:', error);
            
            if (error.name === 'NotAllowedError') {
                this.showNotification('Microphone access denied', 'error');
            } else if (error.name === 'NotFoundError') {
                this.showNotification('Microphone not found', 'error');
            } else {
                this.showNotification('Microphone access error', 'error');
            }
            
            if (this.localStream) {
                this.localStream.getTracks().forEach(track => track.stop());
                this.localStream = null;
            }
        }
    }

    async leaveSeat() {
        try {
            if (!this.currentUserSeat) return;

            const seat = this.seats.find(s => s.id === this.currentUserSeat);
            if (seat) {
                if (this.localStream) {
                    this.localStream.getTracks().forEach(track => track.stop());
                    this.localStream = null;
                }

                if (this.microphone) {
                    this.microphone.disconnect();
                    this.microphone = null;
                }

                seat.occupied = false;
                seat.userId = null;
                seat.username = null;
                seat.avatar = null;
                seat.muted = false;
                seat.talking = false;

                this.updateSeatUI(seat);
                this.currentUserSeat = null;

                await this.removeSeatFromDatabase(seat.id);

                this.updateVoiceUsersCount();
            }
        } catch (error) {
            console.error('Error leaving seat:', error);
            this.showNotification('Error leaving seat', 'error');
        }
    }

    updateSeatUI(seat) {
        try {
            const seatElement = seat.element;
            if (!seatElement) return;
            
            seatElement.className = 'voice-seat';
            
            if (seat.occupied) {
                seatElement.innerHTML = `
                    <img src="${seat.avatar || 'https://via.placeholder.com/60?text=USER'}" 
                         class="voice-seat-avatar" 
                         onerror="this.src='https://via.placeholder.com/60?text=USER'">
                    <div class="voice-seat-username">${seat.username || 'User'}</div>
                    <div class="voice-seat-status"></div>
                    <div class="voice-level-indicator">
                        <div class="voice-level-bar" id="voiceLevel${seat.id.replace('seat', '')}"></div>
                    </div>
                    <div class="voice-seat-controls">
                        <button class="voice-control-btn mute" onclick="window.voiceManager.toggleMute('${seat.id}')">
                            <i class="fas fa-volume-mute"></i>
                        </button>
                        <button class="voice-control-btn kick" onclick="window.voiceManager.kickUser('${seat.id}')">
                            <i class="fas fa-user-slash"></i>
                        </button>
                    </div>
                `;
                seatElement.classList.add('occupied');
            } else {
                seatElement.innerHTML = `
                    <div class="voice-seat-empty">
                        <i class="fas fa-microphone-slash"></i>
                        <span>Seat ${seat.id.replace('seat', '')}</span>
                    </div>
                    <div class="voice-seat-status"></div>
                    <div class="voice-level-indicator">
                        <div class="voice-level-bar" id="voiceLevel${seat.id.replace('seat', '')}"></div>
                    </div>
                    <div class="voice-seat-controls">
                        <button class="voice-control-btn mute" onclick="window.voiceManager.toggleMute('${seat.id}')">
                            <i class="fas fa-volume-mute"></i>
                        </button>
                        <button class="voice-control-btn kick" onclick="window.voiceManager.kickUser('${seat.id}')">
                            <i class="fas fa-user-slash"></i>
                        </button>
                    </div>
                `;
            }

            if (seat.muted) seatElement.classList.add('muted');
            if (seat.talking) seatElement.classList.add('talking');
            
        } catch (error) {
            console.error('Error updating seat UI:', error);
        }
    }

    async toggleMute(seatId) {
        try {
            const seat = this.seats.find(s => s.id === seatId);
            if (seat && seat.occupied) {
                const currentUser = firebase.auth().currentUser;
                if (!currentUser) return;
                
                if (seat.userId === currentUser.uid || window.isAdmin || window.isModerator) {
                    seat.muted = !seat.muted;
                    this.updateSeatUI(seat);
                    
                    await firebase.database().ref(`voiceSeats/${seatId}/muted`).set(seat.muted);
                    
                    this.showNotification(`${seat.muted ? 'Muted' : 'Unmuted'} voice`, 'info');
                    
                    if (seat.userId === currentUser.uid && this.localStream) {
                        this.localStream.getAudioTracks().forEach(track => {
                            track.enabled = !seat.muted;
                        });
                    }
                } else {
                    this.showNotification('No permission for this action', 'error');
                }
            }
        } catch (error) {
            console.error('Error toggling mute:', error);
            this.showNotification('Error changing voice state', 'error');
        }
    }

    async kickUser(seatId) {
        try {
            const seat = this.seats.find(s => s.id === seatId);
            if (seat && seat.occupied) {
                if (!window.isAdmin && !window.isModerator) {
                    this.showNotification('Only admins and moderators can kick users', 'error');
                    return;
                }

                if (confirm(`Kick ${seat.username} from voice seat?`)) {
                    await firebase.database().ref(`users/${seat.userId}/voiceKick`).set({
                        kickedBy: firebase.auth().currentUser.uid,
                        kickedAt: Date.now(),
                        seatId: seatId,
                        roomId: window.roomId
                    });
                    
                    this.showNotification(`Kicked ${seat.username} from voice seat`, 'warning');
                }
            }
        } catch (error) {
            console.error('Error kicking user:', error);
            this.showNotification('Error kicking user', 'error');
        }
    }

    updateVoiceLevels() {
        try {
            if (!this.analyser || !this.currentUserSeat || !this.localStream) return;

            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(dataArray);

            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            const voiceLevel = Math.min(average / 128, 1);

            const seatNumber = this.currentUserSeat.replace('seat', '');
            const voiceBar = document.getElementById(`voiceLevel${seatNumber}`);
            if (voiceBar) {
                voiceBar.style.width = `${voiceLevel * 100}%`;
            }

            const seat = this.seats.find(s => s.id === this.currentUserSeat);
            if (seat && this.localStream) {
                const audioTracks = this.localStream.getAudioTracks();
                const isAudioEnabled = audioTracks.length > 0 && audioTracks[0].enabled;
                
                const wasTalking = seat.talking;
                seat.talking = isAudioEnabled && voiceLevel > 0.1;

                if (wasTalking !== seat.talking) {
                    this.updateSeatUI(seat);
                    this.updateTalkingStateInDatabase(seat);
                }
            }
        } catch (error) {
            console.error('Error updating voice levels:', error);
        }
    }

    async updateTalkingStateInDatabase(seat) {
        try {
            if (seat.userId) {
                await firebase.database().ref(`voiceSeats/${seat.id}/talking`).set(seat.talking);
            }
        } catch (error) {
            console.error('Error updating talking state:', error);
        }
    }

    listenToUserChanges() {
        try {
            firebase.database().ref('voiceSeats').on('value', (snapshot) => {
                try {
                    const seatsData = snapshot.val() || {};
                    
                    this.seats.forEach(seat => {
                        const seatData = seatsData[seat.id];
                        if (seatData) {
                            seat.occupied = !!seatData.userId;
                            seat.userId = seatData.userId;
                            seat.username = seatData.username;
                            seat.avatar = seatData.avatar;
                            seat.muted = seatData.muted || false;
                            seat.talking = seatData.talking || false;
                            
                            this.updateSeatUI(seat);
                        } else {
                            if (seat.occupied && seat.userId !== firebase.auth().currentUser?.uid) {
                                seat.occupied = false;
                                seat.userId = null;
                                seat.username = null;
                                seat.avatar = null;
                                seat.muted = false;
                                seat.talking = false;
                                this.updateSeatUI(seat);
                            }
                        }
                    });
                    
                    this.updateVoiceUsersCount();
                } catch (error) {
                    console.error('Error processing seats data:', error);
                }
            });

            const currentUser = firebase.auth().currentUser;
            if (currentUser) {
                firebase.database().ref(`users/${currentUser.uid}/voiceKick`).on('value', (snapshot) => {
                    try {
                        if (snapshot.exists()) {
                            const kickData = snapshot.val();
                            if (kickData && kickData.seatId) {
                                this.leaveSeat();
                                this.showNotification('You were kicked from voice seat', 'warning');
                                firebase.database().ref(`users/${currentUser.uid}/voiceKick`).remove();
                            }
                        }
                    } catch (error) {
                        console.error('Error processing kick request:', error);
                    }
                });
            }

            firebase.database().ref('.info/connected').on('value', (snapshot) => {
                if (snapshot.val() === false) {
                    this.autoLeaveSeat();
                }
            });

        } catch (error) {
            console.error('Error setting up Firebase listeners:', error);
        }
    }

    async autoLeaveSeat() {
        try {
            if (this.currentUserSeat) {
                console.log('Auto-leaving voice seat...');
                await this.leaveSeat();
            }
        } catch (error) {
            console.error('Error in auto leave:', error);
        }
    }

    async saveSeatToDatabase(seat) {
        try {
            await firebase.database().ref(`voiceSeats/${seat.id}`).set({
                userId: seat.userId,
                username: seat.username,
                avatar: seat.avatar,
                muted: seat.muted,
                talking: seat.talking,
                joinedAt: Date.now(),
                roomId: window.roomId
            });
        } catch (error) {
            console.error('Error saving seat to database:', error);
        }
    }

    async removeSeatFromDatabase(seatId) {
        try {
            await firebase.database().ref(`voiceSeats/${seatId}`).remove();
        } catch (error) {
            console.error('Error removing seat from database:', error);
        }
    }

    updateVoiceUsersCount() {
        try {
            const occupiedSeats = this.seats.filter(seat => seat.occupied).length;
            const activeSpeakers = this.seats.filter(seat => seat.talking && !seat.muted).length;
            
            const usersCountElement = document.getElementById('voiceUsersCount');
            const speakersCountElement = document.getElementById('activeSpeakers');
            
            if (usersCountElement) {
                usersCountElement.textContent = `${occupiedSeats}/5`;
            }
            if (speakersCountElement) {
                speakersCountElement.textContent = activeSpeakers;
            }
        } catch (error) {
            console.error('Error updating voice users count:', error);
        }
    }

    showNotification(message, type = 'info') {
        try {
            if (window.showNotification) {
                window.showNotification(message, type);
            } else {
                const notification = document.createElement('div');
                notification.className = `voice-notification ${type}`;
                notification.innerHTML = `
                    <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'}"></i>
                    <span>${message}</span>
                `;
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 3000);
            }
        } catch (error) {
            console.error('Error showing notification:', error);
        }
    }

    async cleanup() {
        try {
            await this.leaveSeat();
            
            if (this.audioContext) {
                await this.audioContext.close();
            }
            
            console.log('Voice Seats Manager cleaned up');
        } catch (error) {
            console.error('Error during cleanup:', error);
        }
    }
}

// تهيئة النظام
let voiceManager;

async function initializeVoiceSeatsManager() {
    try {
        if (!firebase.auth().currentUser) {
            console.log('Waiting for user authentication...');
            setTimeout(initializeVoiceSeatsManager, 1000);
            return;
        }

        voiceManager = new VoiceSeatsManager();
        await voiceManager.init();
        window.voiceManager = voiceManager;
        
        console.log('Voice Seats Manager loaded successfully');
    } catch (error) {
        console.error('Failed to initialize Voice Seats Manager:', error);
    }
}

// الدوال العالمية
window.joinVoiceChat = function() {
    if (window.voiceManager) {
        window.voiceManager.toggleJoinVoice();
    } else {
        console.error('Voice manager not initialized');
        if (window.showNotification) {
            window.showNotification('Voice system not ready yet', 'error');
        }
    }
};

window.leaveVoiceChat = function() {
    if (window.voiceManager && window.voiceManager.currentUserSeat) {
        window.voiceManager.leaveSeat();
    }
};

// التهيئة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeVoiceSeatsManager, 2000);
});

firebase.auth().onAuthStateChanged(function(user) {
    if (user && !window.voiceManager) {
        setTimeout(initializeVoiceSeatsManager, 1000);
    }
});