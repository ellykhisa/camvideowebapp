const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const startBtn = document.getElementById('startBtn');
const captureBtn = document.getElementById('captureBtn');
const recordBtn = document.getElementById('recordBtn');
const stopBtn = document.getElementById('stopBtn');
const gallery = document.getElementById('gallery');

let stream = null;
let mediaRecorder = null;
let recordedChunks = [];
let db = null;

// --- IndexedDB Setup (keeps videos & photos saved after refresh) ---
const request = indexedDB.open('CameraAppDB', 1);

request.onupgradeneeded = (event) => {
  db = event.target.result;
  if (!db.objectStoreNames.contains('media')) {
    db.createObjectStore('media', { keyPath: 'id', autoIncrement: true });
  }
};

request.onsuccess = (event) => {
  db = event.target.result;
  loadSavedMedia();
};

request.onerror = (event) => {
  console.error('IndexedDB error:', event.target.error);
};

// Save a photo or video Blob to IndexedDB
function saveMediaToDB(type, blob, filename) {
  if (!db) return;
  const transaction = db.transaction(['media'], 'readwrite');
  const store = transaction.objectStore('media');
  const item = { type, blob, filename, createdAt: Date.now() };
  const addRequest = store.add(item);

  addRequest.onsuccess = (event) => {
    const id = event.target.result;
    const url = URL.createObjectURL(blob);
    addMediaToGallery(id, type, url, filename);
  };
}

// Load all saved media from IndexedDB on page load
function loadSavedMedia() {
  if (!db) return;
  const transaction = db.transaction(['media'], 'readonly');
  const store = transaction.objectStore('media');
  const getAllRequest = store.getAll();

  getAllRequest.onsuccess = () => {
    const items = getAllRequest.result;
    items.forEach((item) => {
      const url = URL.createObjectURL(item.blob);
      addMediaToGallery(item.id, item.type, url, item.filename);
    });
  };
}

// Delete an item from IndexedDB
function deleteMediaFromDB(id, cardElement, url) {
  if (!db) return;
  const transaction = db.transaction(['media'], 'readwrite');
  const store = transaction.objectStore('media');
  store.delete(id);

  transaction.oncomplete = () => {
    URL.revokeObjectURL(url);
    cardElement.remove();
  };
}

// --- Camera & Recording Logic ---

// 1. Start the camera (and microphone for video)
startBtn.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ 
      video: true, 
      audio: true 
    });
    video.srcObject = stream;

    captureBtn.disabled = false;
    recordBtn.disabled = false;
    startBtn.disabled = true;
    startBtn.textContent = "Camera Active";
  } catch (err) {
    console.error("Error accessing camera/mic: ", err);
    alert("Could not access the camera or microphone. Please allow permissions.");
  }
});

// 2. Capture a photo and save to IndexedDB
captureBtn.addEventListener('click', () => {
  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob((blob) => {
    if (blob) {
      saveMediaToDB('image', blob, `photo-${Date.now()}.png`);
    }
  }, 'image/png');
});

// 3. Start recording video
recordBtn.addEventListener('click', () => {
  recordedChunks = [];
  mediaRecorder = new MediaRecorder(stream);

  mediaRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    saveMediaToDB('video', blob, `video-${Date.now()}.webm`);
  };

  mediaRecorder.start();
  recordBtn.disabled = true;
  recordBtn.classList.add('recording');
  recordBtn.textContent = "Recording...";
  stopBtn.disabled = false;
});

// 4. Stop recording video
stopBtn.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  recordBtn.disabled = false;
  recordBtn.classList.remove('recording');
  recordBtn.textContent = "Start Recording";
  stopBtn.disabled = true;
});

// Helper: Display card with Download and Delete buttons
function addMediaToGallery(id, type, src, filename) {
  const card = document.createElement('div');
  card.className = 'media-card';

  if (type === 'image') {
    const img = document.createElement('img');
    img.src = src;
    card.appendChild(img);
  } else {
    const vid = document.createElement('video');
    vid.src = src;
    vid.controls = true;
    card.appendChild(vid);
  }

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const downloadLink = document.createElement('a');
  downloadLink.href = src;
  downloadLink.download = filename;
  downloadLink.className = 'download-link';
  downloadLink.textContent = `Download`;

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => {
    deleteMediaFromDB(id, card, src);
  });

  actions.appendChild(downloadLink);
  actions.appendChild(deleteBtn);
  card.appendChild(actions);

  gallery.prepend(card);
}
