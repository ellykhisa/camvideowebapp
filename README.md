# Browser Camera & Video Recorder 📷🎥

A responsive web application that accesses a device's webcam and microphone directly in the browser to capture photo snapshots and record videos—with persistent local storage powered by **IndexedDB**. Built with pure HTML5, CSS3, and vanilla JavaScript.

**[Live Demo](https://ellykhisa.github.io/camwebapp/)**

## ✨ Features

* **Live Camera & Audio Preview:** Streams real-time video and audio from the user's device using the `MediaDevices.getUserMedia()` API.
* **Instant Photo Capture:** Draws the current video frame onto a hidden HTML5 `<canvas>` and saves it as a `.png` image.
* **Video Recording:** Records video and audio directly in the browser using the `MediaRecorder` API and saves clips as `.webm` files.
* **Persistent Browser Storage (IndexedDB):** Automatically saves captured photos and recorded videos locally so they remain in your gallery even after refreshing or closing the tab.
* **Built-in Media Gallery:** Play back recorded videos, download any photo or video directly to your device, or delete old items to free up space.
* **Zero Dependencies:** No external libraries, frameworks, or build tools required.

## 📁 Project Structure

```text
├── index.html    # Main HTML structure (video feed, controls, canvas, and media gallery)
├── style.css     # Responsive dark-themed styling and layout
├── test.js       # Camera, MediaRecorder, and IndexedDB storage logic
└── README.md     # Project documentation
