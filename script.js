// --- Elementler ---
const uploadModal = document.getElementById('uploadModal');
const uploadForm = document.getElementById('uploadForm');
const videoGridContainer = document.getElementById('videoGridContainer');

const modal = document.getElementById('videoPlayerModal');
const video = document.getElementById('mainVideo');
const videoTitle = document.getElementById('videoTitle');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');
const currentTimeDisplay = document.getElementById('currentTime');
const totalDurationDisplay = document.getElementById('totalDuration');
const muteBtn = document.getElementById('muteBtn');
const volumeBar = document.getElementById('volumeBar');
const loopBtn = document.getElementById('loopBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');

const speedBtn = document.getElementById('speedBtn');
const speedMenu = document.getElementById('speedMenu');
const speeds = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

let isLooping = false; 

// ==========================================================
// 🌟 VARSAYILAN VİDEO DİZİSİ (Süreler KALDIRILDI)
// Süreler, sayfa yüklendiğinde JavaScript tarafından OTOMATİK hesaplanacaktır.
// ==========================================================
const defaultVideos = [
    {
        title: "Lonely Lonely (İlk deneme)",
        artist: "Ева",
        src: "videolar/Ева - Vintage (Lonely Lonely TikTok Version x Dante).mp4",
        cover: "kapaklar/indir (21).jpg",
    }
];

// --- 1. Modal ve Video Açma/Kapama İşlevleri ---

function openUploadModal() {
    uploadModal.style.display = 'flex';
}

function closeUploadModal() {
    uploadModal.style.display = 'none';
    uploadForm.reset(); 
}

function openVideoPlayer(videoUrl, title) {
    video.src = videoUrl;
    videoTitle.textContent = title;
    modal.style.display = 'flex'; 
    video.load(); 
    video.currentTime = 0; 
    
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>'; 
    video.pause(); 
}

function closeVideoPlayer() {
    video.pause(); 
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target === modal) {
        closeVideoPlayer();
    }
    if (event.target === uploadModal) {
        closeUploadModal();
    }
}

// --- 2. Dinamik Video Kartı Oluşturma ve OTOMATİK Süre Hesaplama ---

// Zaman formatlama (saniyeyi MM:SS formatına çevirir)
function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    const formattedMin = String(min).padStart(2, '0');
    const formattedSec = String(sec).padStart(2, '0');
    return `${formattedMin}:${formattedSec}`;
}

/**
 * Bir video dosyasının (File) veya URL/Yolunun (String) süresini Asenkron olarak hesaplar.
 * @param {File | string} source - Video File nesnesi (yükleme formundan) veya URL/Yol (varsayılan videolardan)
 * @returns {Promise<string>} MM:SS formatında süre veya "Hata"
 */
function getVideoDuration(source) {
    return new Promise((resolve) => {
        const tempVideo = document.createElement('video');
        tempVideo.preload = 'metadata'; // Yalnızca meta verileri yükle
        
        // Başarıyla yüklendiğinde süreyi döndür
        tempVideo.onloadedmetadata = function() {
            // File nesnesi kullanıldıysa geçici URL'yi serbest bırak (bellek için önemli)
            if (source instanceof File) {
                window.URL.revokeObjectURL(tempVideo.src);
            }
            resolve(formatTime(tempVideo.duration));
        }

        // Hata oluşursa (dosya bulunamazsa vs.)
        tempVideo.onerror = function() { 
            console.error("Video süresi hesaplanırken hata oluştu. Kaynak:", source);
            resolve("Hata"); 
        }
        
        // Kaynağı ayarla: File ise URL.createObjectURL kullan, değilse doğrudan string yolu kullan
        tempVideo.src = source instanceof File ? URL.createObjectURL(source) : source;
    });
}

/**
 * Yeni Video Kartını oluşturur ve DOM'a ekler
 */
function createVideoCard(videoUrl, title, coverUrl, duration, info, position = 'afterbegin') {
    const safeTitle = title.replace(/'/g, "\\'"); 
    
    const cardHTML = `
        <div class="video-card" onclick="openVideoPlayer('${videoUrl}', '${safeTitle}')">
            <div class="thumbnail-container">
                <img src="${coverUrl}" alt="Video Kapak Fotoğrafı" class="thumbnail">
                <span class="video-duration">${duration}</span>
            </div>
            <h2 class="video-title">${title}</h2>
            <p class="video-info">${info}</p>
        </div>
    `;
    videoGridContainer.insertAdjacentHTML(position, cardHTML); 
}

/**
 * Sayfa yüklendiğinde varsayılan videoların süresini hesaplar ve kartları oluşturur.
 */
async function loadDefaultVideos() {
    // Tüm varsayılan videoları for...of döngüsüyle sırayla işle (Asenkron olduğu için await kullanabiliriz)
    for (const video of defaultVideos) {
        // OTOMATİK SÜRE HESAPLAMA
        const duration = await getVideoDuration(video.src);
        
        // Kartı oluştur ve gridin SONUNA ekle (beforeend)
        createVideoCard(
            video.src, 
            video.title, 
            video.cover, 
            duration, // Hesaplanan süreyi kullan
            video.artist || "Video-Palet", 
            'beforeend'
        );
    }
}


// --- 3. Form Gönderimi ve Dosya İşleme (Yerel yükleme) ---

uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const videoFile = document.getElementById('videoFile').files[0];
    const coverFile = document.getElementById('coverFile').files[0];
    const title = document.getElementById('title').value;

    if (!videoFile) {
        alert("Lütfen bir video dosyası seçin!");
        return;
    }

    // Yüklenen videonun süresini OTOMATİK HESAPLA
    const duration = await getVideoDuration(videoFile); 
    
    // Geçici URL'leri oluştur
    const videoUrl = URL.createObjectURL(videoFile);
    let coverUrl = 'https://via.placeholder.com/320x180/a020f0/0d0d0d?text=VIDEO+YUKLENDI';
    if (coverFile) {
        coverUrl = URL.createObjectURL(coverFile);
    }
    
    // Yeni yüklenen videoyu gridin BAŞINA (afterbegin) ekler.
    createVideoCard(videoUrl, title, coverUrl, duration, "Yerel Yükleme • Yeni", 'afterbegin'); 

    closeUploadModal();
});


// --- 4. Oynatıcı Kontrolleri (Aynı kalır) ---

playPauseBtn.addEventListener('click', () => {
    if (video.paused || video.ended) {
        video.play();
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>'; 
    } else {
        video.pause();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
});

muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.innerHTML = video.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
    volumeBar.value = video.muted ? 0 : video.volume * 100;
});

volumeBar.addEventListener('input', () => {
    video.volume = volumeBar.value / 100;
    video.muted = volumeBar.value === "0";
    muteBtn.innerHTML = video.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
});

loopBtn.addEventListener('click', () => {
    isLooping = !isLooping;
    video.loop = isLooping;
    loopBtn.style.color = isLooping ? 'var(--accent-yesil)' : 'var(--accent-mor)';
});

speedBtn.addEventListener('click', (e) => {
    e.stopPropagation(); 
    speedMenu.style.display = speedMenu.style.display === 'block' ? 'none' : 'block';
});

function setPlaybackSpeed(speed) {
    video.playbackRate = speed;
    speedBtn.innerHTML = `<i class="fas fa-tachometer-alt"></i> ${speed}x`;
    
    const options = speedMenu.querySelectorAll('.speed-option');
    options.forEach(option => {
        option.classList.remove('selected-speed');
        if (parseFloat(option.dataset.speed) === speed) {
            option.classList.add('selected-speed');
        }
    });

    speedMenu.style.display = 'none';
}

fullscreenBtn.addEventListener('click', () => {
    if (video.requestFullscreen) {
        video.requestFullscreen();
    } else if (video.webkitRequestFullscreen) { 
        video.webkitRequestFullscreen();
    } else if (video.msRequestFullscreen) {
        video.msRequestFullscreen();
    }
});

// --- 5. Zaman ve İlerleme Çubuğu ---

video.addEventListener('loadedmetadata', () => {
    totalDurationDisplay.textContent = formatTime(video.duration);
    progressBar.max = video.duration;
});

video.addEventListener('timeupdate', () => {
    const currentTime = video.currentTime;
    const duration = video.duration;
    
    currentTimeDisplay.textContent = formatTime(currentTime);
    progressBar.value = currentTime;
});

progressBar.addEventListener('input', () => {
    video.currentTime = progressBar.value;
});

// --- 6. DOM Yüklendiğinde Başlangıç Ayarları ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Sayfa yüklendiğinde varsayılan videoları göster ve süreyi otomatik hesapla!
    loadDefaultVideos(); 

    // 2. Oynatıcı hız ayarlarını yap
    video.playbackRate = 1.0;
    speedBtn.innerHTML = `<i class="fas fa-tachometer-alt"></i> 1.0x`;
    
    // Hız seçeneklerini menüye dinamik olarak ekle
    speeds.slice().reverse().forEach(speed => { 
        const option = document.createElement('div');
        option.textContent = speed === 1.0 ? "Normal" : `${speed}x`;
        option.dataset.speed = speed;
        option.classList.add('speed-option');
        if (speed === 1.0) {
            option.classList.add('selected-speed');
        }
        option.addEventListener('click', () => setPlaybackSpeed(speed));
        speedMenu.appendChild(option);
    });
});