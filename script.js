// script.js dosyasını tamamen bu kodla değiştir:

const game = {
    health: 100,
    selectedAction: null,
    isGameOver: false,
    volume: 0.5,
    muted: false,
    isCrying: false, // Ağlama durumu
    isKissing: false // Öpücük durumu - YENİ
};

// Rastgele acı mesajları listesi
const painMessages = [
    { text: "AH!", class: "pain-ah" },
    { text: "AYI!", class: "pain-ouch" },
    { text: "OF!", class: "pain-au" },
    { text: "ÖZÜR DİLERİM!", class: "pain-uff" },
    { text: "VURMA!", class: "pain-ouch" },
    { text: "TAMAM DUR!", class: "pain-au" },
    { text: "AY!", class: "pain-ah" },
    { text: "OFF!", class: "pain-uff" }
];

// Hasar türlerine göre sınıflar
const damageClasses = {
    low: "pain-damage-low",
    medium: "pain-damage-medium",
    high: "pain-damage-high"
};

// WhatsApp numarası - BURAYA KENDİ NUMARANI YAZ
const WHATSAPP_NUMBER = "905386082155";
const WHATSAPP_MESSAGE = "METEMİ ÇOOOK SEVİYORUM";

// DOM elementleri
const el = {
    character: document.getElementById('character'),
    characterCry: document.getElementById('character-cry'),
    characterKiss: document.getElementById('character-kiss'), // YENİ - Öpücük karakteri
    health: document.getElementById('health'),
    hearts: document.querySelector('.hearts'),
    damagePopup: document.getElementById('damage-popup'),
    gameOver: document.getElementById('game-over'),
    muteBtn: document.getElementById('mute-btn'),
    volume: document.getElementById('volume'),
    sendBtn: document.getElementById('send-message'),
    playAgainBtn: document.getElementById('play-again'),
    messageInput: document.querySelector('textarea'),
    finalMessage: document.getElementById('final-message')
};

// Sesler
const sounds = {
    punch: new Audio('punch.mp3'),
    slap: new Audio('slap.mp3'),
    bag: new Audio('bag.mp3'),
    kiss: new Audio('kiss.mp3')
};

// Başlatma
function init() {
    createHearts();
    setupEventListeners();
    setupAudio();
    setupVideo();
    checkWhatsAppAvailability();
}

// Kalpleri oluştur
function createHearts() {
    el.hearts.innerHTML = '';
    const heartCount = 5;
    
    for (let i = 0; i < heartCount; i++) {
        const heart = document.createElement('img');
        heart.src = 'heart.png';
        heart.className = 'heart';
        heart.alt = '❤️';
        el.hearts.appendChild(heart);
    }
    
    updateHearts();
}

// Event listener'ları kur
function setupEventListeners() {
    // Action butonları
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Önceki seçimi temizle
            document.querySelectorAll('.action-btn').forEach(b => b.classList.remove('active'));
            
            // Yeni butonu seç
            game.selectedAction = btn.dataset.action;
            btn.classList.add('active');
        });
    });
    
    // Karaktere tıklama
    el.character.addEventListener('click', handleCharacterClick);
    
    // Ses kontrolleri
    el.muteBtn.addEventListener('click', toggleMute);
    el.volume.addEventListener('input', changeVolume);
    
    // Oyun bitti butonları
    el.sendBtn.addEventListener('click', showMessage);
    el.playAgainBtn.addEventListener('click', restartGame);
    
    // Buton seçim efekti
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Butona tıklama efekti
            btn.classList.add('clicked');
            setTimeout(() => {
                btn.classList.remove('clicked');
            }, 300);
        });
    });
}

// Ses ayarları
function setupAudio() {
    Object.values(sounds).forEach(sound => {
        sound.volume = game.volume;
    });
}

// Karaktere tıklama
function handleCharacterClick(e) {
    if (game.isGameOver || !game.selectedAction) return;
    
    const btn = document.querySelector('.action-btn.active');
    if (!btn) return;
    
    const damage = parseInt(btn.dataset.damage);
    applyDamage(damage);
    
    // Gelişmiş animasyonlar
    el.character.classList.add('shake', 'hit-glow');
    el.health.classList.add('health-beat');
    
    setTimeout(() => {
        el.character.classList.remove('shake', 'hit-glow');
        el.health.classList.remove('health-beat');
    }, 500);
}

// Hasar uygula
function applyDamage(damage) {
    // Hasar popup'ını göster
    showDamagePopup(damage);

    // Canı güncelle
    if (damage > 0) {
        game.health -= damage;
        playSound(game.selectedAction);
        
        // ACI MESAJINI GÖSTER
        showPainMessage(damage, game.selectedAction);
        
        // AĞLAMA EFEKTİNİ GÖSTER
        if (!game.isCrying && !game.isKissing) {
            showCryEffect();
        }
    } else {
        // ÖPÜCÜK ATILDI!
        game.health = Math.min(game.health - damage, 100);
        playSound('kiss');
        
        // ÖPÜCÜK EFEKTİNİ GÖSTER - YENİ
        if (!game.isKissing) {
            showKissEffect();
        }
        
        // İYİLEŞTİRME MESAJI GÖSTER
        showHealMessage();
        
        // AĞLIYORSA DURDUR
        if (game.isCrying) {
            hideCryEffect();
        }
    }
    
    // UI'ı güncelle
    el.health.textContent = game.health;
    updateHearts();
    
    // Oyun bitti mi kontrol et
    if (game.health <= 0) {
        game.health = 0;
        
        // OYUN BİTTİĞİNDE KALICI AĞLAMA
        if (game.isCrying) {
            showCryEffect(true);
        }
        
        setTimeout(() => gameOver(), 500);
    }
}

// Hasar popup'ını göster
function showDamagePopup(damage) {
    const isHeal = damage < 0;
    const symbol = isHeal ? '+' : '-';
    const value = Math.abs(damage);
    const color = isHeal ? '#00ff00' : '#ff0000';
    
    el.damagePopup.textContent = `${symbol}${value}`;
    el.damagePopup.style.color = color;
    el.damagePopup.style.left = '50%';
    el.damagePopup.style.top = '50%';
    el.damagePopup.style.transform = 'translate(-50%, -50%) scale(1)';
    el.damagePopup.style.opacity = '1';
    el.damagePopup.style.fontSize = '60px';
    el.damagePopup.style.fontWeight = '900';
    el.damagePopup.style.textShadow = `0 0 20px ${color}, 0 0 40px ${color}`;
    el.damagePopup.style.zIndex = '1000';
    el.damagePopup.style.transition = 'all 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    
    // Popup'ı yukarı doğru uçur
    setTimeout(() => {
        el.damagePopup.style.opacity = '0';
        el.damagePopup.style.transform = 'translate(-50%, -150%) scale(0.5)';
        el.damagePopup.style.filter = 'blur(5px)';
    }, 800);
}

// ===========================
// AĞLAMA EFEKTLERİ (MEVCUT)
// ===========================
function showCryEffect(permanent = false) {
    if (!el.characterCry) return;
    
    game.isCrying = true;
    
    // Normal karakteri ve öpücük karakterini gizle
    el.character.style.opacity = '0';
    if (el.characterKiss) {
        el.characterKiss.style.opacity = '0';
        el.characterKiss.classList.remove('kiss-animation');
    }
    
    // Ağlama karakterini göster ve ortala
    el.characterCry.style.opacity = '1';
    el.characterCry.style.pointerEvents = 'auto';
    el.characterCry.classList.add('cry-animation');
    
    // Gözyaşı efekti ekle
    if (!permanent) {
        createTears();
    }
    
    // Kalıcı değilse 2 saniye sonra normale dön
    if (!permanent) {
        setTimeout(() => {
            hideCryEffect();
        }, 500);
    }
}

function hideCryEffect() {
    if (!el.characterCry) return;
    
    game.isCrying = false;
    
    // Normal karakteri göster
    el.character.style.opacity = '1';
    
    // Ağlama karakterini gizle
    el.characterCry.style.opacity = '0';
    el.characterCry.style.pointerEvents = 'none';
    el.characterCry.classList.remove('cry-animation');
}

function createTears() {
    const tearsContainer = document.querySelector('.character-area');
    
    // 3-5 gözyaşı oluştur
    const tearCount = Math.floor(Math.random() * 3) + 3;
    
    for (let i = 0; i < tearCount; i++) {
        const tear = document.createElement('div');
        tear.className = 'tear';
        
        // Rastgele pozisyon
        const left = 40 + Math.random() * 20;
        tear.style.left = `${left}%`;
        tear.style.top = '60%';
        
        // Animasyon gecikmesi
        tear.style.animation = `tearDrop ${0.8 + Math.random() * 0.5}s ease-in-out forwards`;
        tear.style.animationDelay = `${i * 0.2}s`;
        
        tearsContainer.appendChild(tear);
        
        // Animasyon bitince kaldır
        setTimeout(() => {
            if (tear.parentNode) {
                tear.parentNode.removeChild(tear);
            }
        }, 2000);
    }
}

// ===========================
// ÖPÜCÜK EFEKTLERİ (YENİ)
// ===========================
function showKissEffect() {
    if (!el.characterKiss) {
        // Eğer kiss resmi yoksa, kalp parçacıkları göster
        createHeartParticles(10);
        return;
    }
    
    game.isKissing = true;
    
    // Normal ve ağlama karakterlerini gizle
    el.character.style.opacity = '0';
    if (el.characterCry) {
        el.characterCry.style.opacity = '0';
        el.characterCry.classList.remove('cry-animation');
    }
    
    // Öpücük karakterini göster
    el.characterKiss.style.opacity = '1';
    el.characterKiss.classList.add('kiss-animation');
    
    // Kalp parçacıkları oluştur
    createHeartParticles(8);
    
    // 2 saniye sonra normale dön
    setTimeout(() => {
        hideKissEffect();
    }, 2000);
}

function hideKissEffect() {
    game.isKissing = false;
    
    if (el.characterKiss) {
        // Öpücük karakterini gizle
        el.characterKiss.style.opacity = '0';
        el.characterKiss.classList.remove('kiss-animation');
    }
    
    // Normal karakteri göster
    el.character.style.opacity = '1';
}

// Kalp parçacıkları oluştur (öpücük için)
function createHeartParticles(count = 5) {
    const characterRect = el.character.getBoundingClientRect();
    
    for (let i = 0; i < count; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart-particle';
        
        // Rastgele pozisyon (karakter etrafında)
        const x = characterRect.left + Math.random() * characterRect.width;
        const y = characterRect.top + Math.random() * characterRect.height * 0.5;
        
        // Rastgele boyut ve kalp emojisi
        const size = 20 + Math.random() * 30;
        const hearts = ['❤️', '💖', '💗', '💓', '💞', '💕'];
        const randomHeart = hearts[Math.floor(Math.random() * hearts.length)];
        
        heart.innerHTML = randomHeart;
        heart.style.cssText = `
            position: fixed;
            font-size: ${size}px;
            left: ${x}px;
            top: ${y}px;
            z-index: 100;
            pointer-events: none;
            animation: floatHearts 2s ease-out forwards;
            animation-delay: ${i * 0.2}s;
        `;
        
        document.body.appendChild(heart);
        
        // Animasyon bitince kaldır
        setTimeout(() => {
            if (heart.parentNode) {
                heart.parentNode.removeChild(heart);
            }
        }, 2000);
    }
}

// CSS'e floatHearts animasyonu ekle
if (!document.querySelector('#heart-animation-style')) {
    const style = document.createElement('style');
    style.id = 'heart-animation-style';
    style.textContent = `
        @keyframes floatHearts {
            0% {
                opacity: 0;
                transform: translateY(0) scale(0.5);
            }
            20% {
                opacity: 1;
                transform: translateY(-20px) scale(1.2);
            }
            100% {
                opacity: 0;
                transform: translateY(-100px) scale(0.5);
            }
        }
        
        .heart-particle {
            filter: drop-shadow(2px 2px 2px rgba(0,0,0,0.3));
        }
    `;
    document.head.appendChild(style);
}

// Acı mesajı göster
function showPainMessage(damage, actionType) {
    // Rastgele bir acı mesajı seç
    const randomMessage = painMessages[Math.floor(Math.random() * painMessages.length)];
    
    // Hasar miktarına göre sınıf belirle
    let damageClass = damageClasses.medium;
    if (damage <= 5) damageClass = damageClasses.low;
    else if (damage >= 15) damageClass = damageClasses.high;
    
    // Mesaj elementini oluştur
    const painEl = document.createElement('div');
    painEl.className = `pain-message ${randomMessage.class} ${damageClass}`;
    painEl.textContent = randomMessage.text;
    
    // Rastgele pozisyon (karakter üzerinde)
    const characterRect = el.character.getBoundingClientRect();
    const x = characterRect.left + Math.random() * characterRect.width * 0.7 + 15;
    const y = characterRect.top + Math.random() * characterRect.height * 0.5 + 10;
    
    // Pozisyonu ayarla
    painEl.style.position = 'fixed';
    painEl.style.left = `${x}px`;
    painEl.style.top = `${y}px`;
    
    // Sayfaya ekle
    document.body.appendChild(painEl);
    
    // Animasyon bittikten sonra kaldır
    setTimeout(() => {
        if (painEl.parentNode) {
            painEl.parentNode.removeChild(painEl);
        }
    }, 1500);
    
    // Kritik can durumunda ekstra efekt
    if (game.health < 30) {
        painEl.classList.add('pain-flash');
        painEl.style.fontSize = '32px';
    }
}

// İyileşme mesajı göster
function showHealMessage() {
    const healEl = document.createElement('div');
    healEl.className = 'pain-message pain-heal';
    healEl.textContent = "YAA ŞAPŞİK";
    
    const characterRect = el.character.getBoundingClientRect();
    const x = characterRect.left + characterRect.width / 2;
    const y = characterRect.top + characterRect.height / 2;
    
    healEl.style.position = 'fixed';
    healEl.style.left = `${x}px`;
    healEl.style.top = `${y}px`;
    healEl.style.transform = 'translate(-50%, -50%)';
    
    document.body.appendChild(healEl);
    
    setTimeout(() => {
        if (healEl.parentNode) {
            healEl.parentNode.removeChild(healEl);
        }
    }, 1500);
}

// Ses çal
function playSound(soundName) {
    if (game.muted || !sounds[soundName]) return;
    
    const sound = sounds[soundName];
    sound.currentTime = 0;
    sound.play().catch(e => console.log('Ses çalınamadı'));
}

// Kalpleri güncelle
function updateHearts() {
    const hearts = document.querySelectorAll('.heart');
    const heartCount = hearts.length;
    const heartsToShow = Math.ceil((game.health / 100) * heartCount);
    
    hearts.forEach((heart, index) => {
        if (index < heartsToShow) {
            heart.style.opacity = '1';
            heart.style.filter = 'drop-shadow(0 0 5px red)';
        } else {
            heart.style.opacity = '0.3';
            heart.style.filter = 'none';
        }
    });
    
    // KRİTİK CAN UYARISI
    if (game.health < 30 && game.health > 0) {
        el.health.parentElement.classList.add('critical');
    } else {
        el.health.parentElement.classList.remove('critical');
    }
}

// Oyun bitti
function gameOver() {
    game.isGameOver = true;
    el.gameOver.style.display = 'block';
    
    // Oyun bittiğinde video başlat
    setTimeout(() => {
        const video = document.getElementById('apology-video');
        if (video) {
            forceVideoPlay(video);
        }
    }, 500);
}

// Mesajı göster ve WhatsApp'a yönlendir - DÜZGÜN ÇALIŞAN VERSİYON
function showMessage() {
    console.log('WhatsApp butonuna tıklandı!');
    
    const message = el.messageInput.value.trim();
    
    // WhatsApp numarası kontrolü
    if (!WHATSAPP_NUMBER || WHATSAPP_NUMBER.length < 10) {
        alert('⚠️ WhatsApp numarası ayarlanmamış!\nLütfen script.js dosyasında WHATSAPP_NUMBER değişkenini güncelleyin.');
        return;
    }
    
    if (message) {
        // WhatsApp'a yönlendir
        redirectToWhatsApp(message);
        
        // Ekranda feedback göster
        el.finalMessage.innerHTML = `
            <div style="text-align:center;padding:15px;">
                <div style="font-size:30px;margin-bottom:10px;">💚</div>
                <p><strong>Mesaj WhatsApp'a yönlendiriliyor...</strong></p>
                <p style="font-size:14px;color:#666;">WhatsApp açılmazsa tarayıcı izinlerini kontrol edin.</p>
            </div>
        `;
        el.finalMessage.style.display = 'block';
        el.sendBtn.textContent = '💚 TEKRAR GÖNDER';
        
    } else {
        // Mesaj yazılmamışsa, varsayılan mesajla gönder
        const userConfirmed = confirm('Özel mesaj yazmadın. Varsayılan mesajla gönderilsin mi?\n\n"METEMİ ÇOOOK SEVİYORUM"');
        
        if (userConfirmed) {
            redirectToWhatsApp(WHATSAPP_MESSAGE);
            
            el.finalMessage.innerHTML = `
                <div style="text-align:center;padding:15px;">
                    <div style="font-size:30px;margin-bottom:10px;">💚</div>
                    <p><strong>Varsayılan mesaj WhatsApp'a gönderiliyor...</strong></p>
                </div>
            `;
            el.finalMessage.style.display = 'block';
        }
    }
}

// WhatsApp'a yönlendirme fonksiyonu - GÜNCELLENMİŞ
function redirectToWhatsApp(customMessage = "") {
    try {
        // Varsayılan mesaj veya özel mesaj
        const messageToSend = customMessage || WHATSAPP_MESSAGE;
        
        // WhatsApp URL'sini oluştur
        const encodedMessage = encodeURIComponent(messageToSend);
        const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
        
        console.log('WhatsApp URL oluşturuldu:', whatsappURL);
        console.log('Mesaj:', messageToSend);
        console.log('Numara:', WHATSAPP_NUMBER);
        
        // Test için URL'yi konsola yazdır
        console.log('📱 Açılacak URL:', whatsappURL);
        
        // Popup engellemesini aşmak için farklı yöntemler dene
        const openWhatsApp = () => {
            // Yöntem 1: Direkt yönlendirme
            window.location.href = whatsappURL;
        };
        
        const openInNewTab = () => {
            // Yöntem 2: Yeni sekmede aç
            const newWindow = window.open(whatsappURL, '_blank');
            
            // Popup engellendi mi kontrol et
            if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
                alert('📱 Popup engellendi! WhatsApp bağlantısını kopyalayıp tarayıcıya yapıştırın:\n\n' + whatsappURL);
                
                // Kopyala seçeneği sun
                if (confirm('Bağlantıyı panoya kopyalamak ister misiniz?')) {
                    navigator.clipboard.writeText(whatsappURL).then(() => {
                        alert('📋 WhatsApp bağlantısı kopyalandı! Tarayıcınıza yapıştırın.');
                    }).catch(err => {
                        prompt('Bağlantıyı kopyalamak için şu linki seçin:', whatsappURL);
                    });
                }
            }
        };
        
        // Mobil cihaz kontrolü
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        
        if (isMobile) {
            // Mobil cihazlarda direkt yönlendirme
            openWhatsApp();
        } else {
            // Desktop'ta yeni sekmede aç
            openInNewTab();
        }
        
    } catch (error) {
        console.error('WhatsApp yönlendirme hatası:', error);
        alert('WhatsApp yönlendirilirken bir hata oluştu. Lütfen konsolu kontrol edin (F12).');
    }
}

// DOM yüklendiğinde butonları kontrol et
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM yüklendi, butonlar kontrol ediliyor...');
    
    // WhatsApp butonunu bul
    const whatsappBtn = document.getElementById('send-message');
    console.log('WhatsApp butonu bulundu mu?', !!whatsappBtn);
    
    if (whatsappBtn) {
        // Manuel olarak event listener ekle (güvence için)
        whatsappBtn.addEventListener('click', function(e) {
            console.log('WhatsApp butonuna MANUEL tıklandı!');
            e.preventDefault();
            showMessage();
        });
        
        // Buton metnini güncelle
        whatsappBtn.innerHTML = '💚 WHATSAPP\'TAN AFFET';
    }
    
    // Play Again butonunu da kontrol et
    const playAgainBtn = document.getElementById('play-again');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', function(e) {
            console.log('Play Again butonuna MANUEL tıklandı!');
            e.preventDefault();
            restartGame();
        });
    }
});

// Oyunu yeniden başlat
function restartGame() {
    console.log('Oyun yeniden başlatılıyor...');
    
    // Oyun durumunu sıfırla
    game.health = 100;
    game.isGameOver = false;
    game.selectedAction = null;
    game.isCrying = false;
    game.isKissing = false;
    
    // Modal'ı kapat
    if (el.gameOver) {
        el.gameOver.style.display = 'none';
    }
    
    // Final mesajını gizle
    if (el.finalMessage) {
        el.finalMessage.style.display = 'none';
        el.finalMessage.textContent = '';
    }
    
    // Mesaj input'unu temizle
    if (el.messageInput) {
        el.messageInput.value = '';
    }
    
    // Buton metnini resetle
    if (el.sendBtn) {
        el.sendBtn.textContent = 'Mesajı Gönder';
    }
    
    // Action butonlarını resetle
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Tüm efektleri kaldır
    hideCryEffect();
    hideKissEffect();
    
    // Normal karakteri göster
    if (el.character) {
        el.character.style.opacity = '1';
        el.character.classList.remove('shake', 'hit-glow');
    }
    
    // Ağlama karakterini gizle
    if (el.characterCry) {
        el.characterCry.style.opacity = '0';
        el.characterCry.classList.remove('cry-animation');
    }
    
    // Öpücük karakterini gizle
    if (el.characterKiss) {
        el.characterKiss.style.opacity = '0';
        el.characterKiss.classList.remove('kiss-animation');
    }
    
    // Can göstergesini güncelle
    if (el.health) {
        el.health.textContent = game.health;
        el.health.classList.remove('health-beat');
    }
    
    // Kalpleri güncelle
    updateHearts();
    
    // Kritik can uyarısını kaldır
    if (el.health && el.health.parentElement) {
        el.health.parentElement.classList.remove('critical');
    }
    
    // Damage popup'ı resetle
    if (el.damagePopup) {
        el.damagePopup.style.opacity = '0';
        el.damagePopup.textContent = '';
    }
    
    // Aktif tüm acı mesajlarını temizle
    document.querySelectorAll('.pain-message').forEach(msg => {
        msg.remove();
    });
    
    // Aktif tüm gözyaşlarını temizle
    document.querySelectorAll('.tear').forEach(tear => {
        tear.remove();
    });
    
    // Aktif tüm kalp parçacıklarını temizle
    document.querySelectorAll('.heart-particle').forEach(heart => {
        heart.remove();
    });
    
    // Karakter animasyonunu yeniden başlat
    if (el.character) {
        el.character.style.animation = 'none';
        setTimeout(() => {
            el.character.style.animation = 'characterAppear 0.8s ease-out forwards';
        }, 10);
    }
    
    console.log('Oyun başarıyla yeniden başlatıldı!');
}

// Ses kontrolleri
function toggleMute() {
    game.muted = !game.muted;
    if (el.muteBtn) {
        el.muteBtn.textContent = game.muted ? '🔇' : '🔊';
    }
    
    Object.values(sounds).forEach(sound => {
        sound.volume = game.muted ? 0 : game.volume;
    });
}

function changeVolume() {
    game.volume = el.volume.value / 100;
    
    if (!game.muted) {
        Object.values(sounds).forEach(sound => {
            sound.volume = game.volume;
        });
    }
}

// Alternatif: Kullanıcının WhatsApp'ı yoksa ne olacak?
function checkWhatsAppAvailability() {
    // Mobil cihaz kontrolü
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (!isMobile) {
        console.log('Masaüstü cihaz: WhatsApp web açılacak');
    }
}

// ============================================
// VIDEO OTOMATİK OYNATMA
// ============================================
function setupVideo() {
    const video = document.getElementById('apology-video');
    
    if (!video) {
        console.log('Video elementi bulunamadı!');
        return;
    }
    
    console.log('Video elementi bulundu, ayarlar yapılıyor...');
    
    // 1. GEREKLİ VIDEO AYARLARI
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.controls = false;
    
    // 2. HTML5 özellikleri
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('loop', '');
    
    // 3. Video yüklendiğinde
    video.addEventListener('loadeddata', function() {
        console.log('Video yüklendi, başlatılıyor...');
        forceVideoPlay(video);
    });
    
    // 4. Video bittiğinde (döngü için)
    video.addEventListener('ended', function() {
        console.log('Video bitti, tekrar başlatılıyor...');
        video.currentTime = 0;
        setTimeout(() => forceVideoPlay(video), 100);
    });
    
    // 5. Video hata verirse
    video.addEventListener('error', function(e) {
        console.error('Video hatası:', e);
    });
    
    // 6. Sayfa yüklendiğinde
    window.addEventListener('load', function() {
        console.log('Sayfa yüklendi, video deneniyor...');
        setTimeout(() => forceVideoPlay(video), 1000);
    });
    
    // 7. Oyun bitti ekranı açıldığında
    const observer = new MutationObserver(function() {
        if (el.gameOver.style.display === 'block') {
            console.log('Oyun bitti ekranı açıldı, video başlatılıyor...');
            setTimeout(() => forceVideoPlay(video), 500);
        }
    });
    
    observer.observe(el.gameOver, { attributes: true });
}

// Video zorla oynat
function forceVideoPlay(video) {
    if (!video || !video.paused) return;
    
    console.log('Video oynatma deneniyor...');
    
    // 1. Muted olduğundan emin ol
    video.muted = true;
    
    // 2. Oynat
    video.play().then(() => {
        console.log('✅ Video başarıyla başladı!');
    }).catch(error => {
        console.log('❌ Video başlatılamadı:', error.name);
        
        // Chrome'da otomatik oynatma engellendi
        if (error.name === 'NotAllowedError') {
            console.log('Otomatik oynatma engellendi, buton gösteriliyor...');
            showVideoPlayButton(video);
        }
    });
}

// Oynatma butonunu göster
function showVideoPlayButton(video) {
    const container = document.querySelector('.video-container');
    if (!container) return;
    
    // Eski butonu temizle
    const oldBtn = document.querySelector('.video-play-btn');
    if (oldBtn) oldBtn.remove();
    
    // Yeni buton oluştur
    const playBtn = document.createElement('button');
    playBtn.className = 'video-play-btn';
    playBtn.innerHTML = '▶️ VİDEOYU BAŞLAT';
    playBtn.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 20, 147, 0.9);
        color: white;
        border: none;
        padding: 15px 30px;
        border-radius: 50px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        z-index: 10;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    `;
    
    playBtn.onclick = function() {
        video.play().then(() => {
            this.style.display = 'none';
            console.log('Butonla video başlatıldı');
        }).catch(e => {
            console.log('Butonla da başlatılamadı:', e);
        });
    };
    
    container.style.position = 'relative';
    container.appendChild(playBtn);
}

// Kullanıcı tıkladığında video başlat
document.addEventListener('click', function firstInteraction() {
    const video = document.getElementById('apology-video');
    if (video && video.paused) {
        console.log('Kullanıcı tıkladı, video başlatılıyor...');
        forceVideoPlay(video);
    }
    document.removeEventListener('click', firstInteraction);
}, { once: true });

// Oyunu başlat
window.addEventListener('DOMContentLoaded', init);
// WhatsApp fonksiyonunu en basit haliyle yaz
function showMessage() {
    const phone = "905386082155";
    const message = "METEMİ ÇOOOK SEVİYORUM";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    
    // Feedback göster
    document.getElementById('final-message').innerHTML = `
        <div style="text-align:center;color:#25D366;">
            <h3> WhatsApp'a gidiyorsun!</h3>
            <p>Sevgiline mesajın hazır...</p>
        </div>
    `;
    document.getElementById('final-message').style.display = 'block';
    
    // WhatsApp'ı aç
    window.open(url, '_blank');
    
    // Buton metnini değiştir
    document.getElementById('send-message').innerHTML = '💚 TEKRAR GÖNDER';
}

// Event listener'ı direkt ekle
document.addEventListener('DOMContentLoaded', function() {
    // WhatsApp butonu
    const whatsappBtn = document.getElementById('send-message');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', showMessage);
    }
    
    // Play Again butonu
    const playAgainBtn = document.getElementById('play-again');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', restartGame);
    }
});