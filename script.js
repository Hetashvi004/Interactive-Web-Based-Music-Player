// script.js

const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const title = document.getElementById('title');
const progressContainer = document.querySelector('.progress-container');
const progress = document.getElementById('progress');
const volumeControl = document.getElementById('volume');
const playlist = document.getElementById('playlist');
const searchInput = document.getElementById('search');
const toggleFavoritesBtn = document.getElementById('toggle-favorites');
let showFavoritesOnly = false;

// Song list
const songs = [
    {
      name: 'Attention', 
      file: 'song1.mp3', 
      img: "song1.png",
      artist: "Charlie Puth"
    },

    {
      name: 'Finding Her', 
      file: 'song2.mp3', 
      img: "song2.png",
      artist: "Kushagra"
    },

    {
      name: 'Laal Pari', 
      file: 'song3.mp3', 
      img: "song3.png",
      artist: "Yo Yo Honey Singh"
    },

    {
      name: 'Perfect', 
      file: 'song4.mp3', 
      img: "song4.png",
      artist: "Ed Sheeran"
    },

    {
      name: 'Raanjhan', 
      file: 'song5.mp3', 
      img: "song5.png",
      artist: "Parampara Thakur"
    },

    {
      name: 'Tu Jaane na', 
      file: 'song6.mp3', 
      img: "song6.png",
      artist: "Atif Aslam"
    },

    {
      name: 'Drivers License', 
      file: 'song7.mp3', 
      img: "song7.png",
      artist: "Olivia Rodrigo"
    }
];




// Stores Favourites in Local Storage...
let favoriteSongs = JSON.parse(localStorage.getItem('favorites')) || [];

function songsToPlay() {
  return showFavoritesOnly
    ? songs.filter(song => favoriteSongs.includes(song.name))
    : songs;
}


// Generate the song menu
songs.forEach((song, index) => {
  const li = document.createElement('li');
  li.innerHTML = `
  <span class="song-name">${song.name}</span>
  <span class="favorite" data-fav="false">🤍</span>
  `;
  li.setAttribute('data-index', index);
  li.style.cursor = 'pointer';

  li.addEventListener('click', (e) => {
  if (e.target.classList.contains('favorite')) {
    // Clicked on heart icon
    toggleFavorite(index);
    e.stopPropagation(); // Avoid triggering song play
  } else {
    const filtered = songsToPlay();
    const selectedSong = filtered.find(s => s.name === songs[index].name);
    songIndex = filtered.indexOf(selectedSong);
    loadSong(songsToPlay()[songIndex]);
    loadSong(songs[songIndex]);
    playSong();
    setActiveSong(songIndex);
  }
});
  playlist.appendChild(li);
});

function toggleFavorite(index) {
  const songId = songs[index].name;

  if (favoriteSongs.includes(songId)) {
    favoriteSongs = favoriteSongs.filter(name => name !== songId);
  } else {
    favoriteSongs.push(songId);
  }

  localStorage.setItem('favorites', JSON.stringify(favoriteSongs));
  renderFavorites();
}

function renderFavorites() {
  const items = playlist.querySelectorAll('li');
  items.forEach((li, index) => {
    const heart = li.querySelector('.favorite');
    const songId = songs[index].name;

    if (favoriteSongs.includes(songId)) {
      heart.textContent = '❤️';
      heart.classList.add('active');
    } else {
      heart.textContent = '🤍';
      heart.classList.remove('active');
    }
  });

  filterPlaylist(); // Apply filter after updating favorites
}

renderFavorites();




searchInput.addEventListener('input', filterPlaylist);


let songIndex = 0;

// Load initial song
loadSong(songsToPlay()[songIndex]);
loadSong(songs[songIndex]);

async function loadSong(song) {
  title.textContent = song.name;
  audio.src = `music/${song.file}`;
  document.getElementById('song-img').src = `img/${song.img}`;
  document.getElementById('lyrics').textContent = 'Fetching lyrics...';

  try {
    const response = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(song.artist)}/${encodeURIComponent(song.name)}`);
    const data = await response.json();

    if (data.lyrics) {
      document.getElementById('lyrics').textContent = data.lyrics;
    } else {
      document.getElementById('lyrics').textContent = 'Lyrics not found.';
    }
  } catch (error) {
    console.error('Error fetching lyrics:', error);
    document.getElementById('lyrics').textContent = 'Failed to load lyrics.';
  }
}

// Play
function playSong() {
  audio.play();
  playBtn.textContent = '⏸️';
}

// Pause
function pauseSong() {
  audio.pause();
  playBtn.textContent = '▶️';
}

// Toggle play/pause
playBtn.addEventListener('click', () => {
  if (audio.paused) {
    playSong();
  } else {
    pauseSong();
  }
});

//next btn
nextBtn.addEventListener('click', () => {
  const filteredSongs = songsToPlay();
  if (filteredSongs.length === 0) return;

  songIndex = (songIndex + 1 + filteredSongs.length) % filteredSongs.length;
  loadSong(filteredSongs[songIndex]);
  playSong();
  setActiveSongByName(filteredSongs[songIndex].name);
});

//prev btn
prevBtn.addEventListener('click', () => {
  const filteredSongs = songsToPlay();
  if (filteredSongs.length === 0) return;

  songIndex = (songIndex - 1 + filteredSongs.length) % filteredSongs.length;
  loadSong(filteredSongs[songIndex]);
  playSong();
  setActiveSongByName(filteredSongs[songIndex].name);
});


function setActiveSongByName(songName) {
  const items = playlist.querySelectorAll('li');
  items.forEach(li => {
    const nameSpan = li.querySelector('.song-name');
    if (nameSpan && nameSpan.textContent === songName) {
      li.classList.add('active');
    } else {
      li.classList.remove('active');
    }
  });
}


// Progress bar update
audio.addEventListener('timeupdate', () => {
  const progressPercent = (audio.currentTime / audio.duration) * 100;
  progress.style.width = `${progressPercent}%`;
});

// Click to seek
progressContainer.addEventListener('click', (e) => {
  const width = progressContainer.clientWidth;
  const clickX = e.offsetX;
  const duration = audio.duration;
  audio.currentTime = (clickX / width) * duration;
});

// Volume control
volumeControl.addEventListener('input', (e) => {
  audio.volume = e.target.value;
});


//Highlights the current playing song
function setActiveSong(index) {
  const items = playlist.querySelectorAll('li');
  items.forEach((li, i) => {
    li.classList.toggle('active', i === index);
  });
}

//Format time to MM:SS
function formatTime(seconds) {
  if (isNaN(seconds)) return '00:00';
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

const timeDisplay = document.getElementById('time-display');

audio.addEventListener('timeupdate', () => {
  const current = formatTime(audio.currentTime);
  const duration = formatTime(audio.duration);
  timeDisplay.textContent = `${current} / ${duration}`;
});

function filterPlaylist() {
  const items = playlist.querySelectorAll('li');
  const filter = searchInput.value.toLowerCase();

  items.forEach((li, index) => {
    const songId = songs[index].name;
    const songName = li.textContent.toLowerCase();
    const isFavorite = favoriteSongs.includes(songId);
    const matchesSearch = songName.includes(filter);
    const shouldShow = (!showFavoritesOnly || isFavorite) && matchesSearch;

    li.style.display = shouldShow ? 'block' : 'none';
  });
}

toggleFavoritesBtn.addEventListener('click', () => {
  showFavoritesOnly = !showFavoritesOnly;
  toggleFavoritesBtn.textContent = showFavoritesOnly ? 'Show All Songs' : 'Show Favorites';
  filterPlaylist(); // Apply filtering
  if (songsToPlay().length === 0) {
  alert('No favorite songs selected.');
  return;
}
});

// TOGGLE FOR DARK AND LIGHT MODE..
// Get the theme toggle button
const themeToggleBtn = document.getElementById('theme-toggle');

// Toggle between dark and light mode
themeToggleBtn.addEventListener('click', () => {
  const body = document.body;

  if (body.classList.contains('dark-mode')) {
    body.classList.remove('dark-mode');
    body.classList.add('light-mode');
    themeToggleBtn.textContent = ' Dark Mode'; // Change button text
  } else {
    body.classList.remove('light-mode');
    body.classList.add('dark-mode');
    themeToggleBtn.textContent = ' Light Mode'; // Change button text
  }
});