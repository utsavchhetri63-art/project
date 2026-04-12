// script.js
// Main audio + playlist logic is embedded in index.html for simplicity.
// This file is kept so your original <script src="script.js"> tag still works.
console.log("Spotify Clone loaded. See index.html for full JS.");

// ═══════════════════════════════════════════════
//  SESSION CHECK
// ═══════════════════════════════════════════════
(async () => {
    try {
        const r = await fetch('check_session.php');
        const d = await r.json();
        if (!d.logged_in) { location.href = 'login.html'; return; }
        document.getElementById('nav-username').innerHTML =
            `<i class="fa-solid fa-user"></i> ${d.username}`;
    } catch(e) {
        // PHP not running — still show the page for preview
        document.getElementById('nav-username').innerHTML = '<i class="fa-solid fa-user"></i> Guest';
    }
})();

// ═══════════════════════════════════════════════
//  AUDIO ENGINE
// ═══════════════════════════════════════════════
const audio    = new Audio();
let isPlaying  = false;
let curIdx     = -1;
let allSongs   = [];

const btnPlay  = document.getElementById('btn-play');
const btnPrev  = document.getElementById('btn-prev');
const btnNext  = document.getElementById('btn-next');
const bar      = document.getElementById('progressBar');
const nowEl    = document.getElementById('now-playing');

btnPlay.addEventListener('click', togglePlay);
btnPrev.addEventListener('click', () => playIdx(curIdx - 1));
btnNext.addEventListener('click', () => playIdx(curIdx + 1));

audio.addEventListener('timeupdate', () => {
    if (audio.duration) bar.value = (audio.currentTime / audio.duration) * 100;
});
audio.addEventListener('ended', () => playIdx(curIdx + 1));
bar.addEventListener('input', () => {
    if (audio.duration) audio.currentTime = (bar.value / 100) * audio.duration;
});

function playIdx(i) {
    if (!allSongs.length) return;
    if (i < 0) i = allSongs.length - 1;
    if (i >= allSongs.length) i = 0;
    curIdx = i;
    const s = allSongs[i];
    audio.src = s.filename;
    audio.play().catch(() => {});
    isPlaying = true;
    btnPlay.className = 'fa-regular fa-circle-pause';
    nowEl.innerHTML   = `<i class="fa-solid fa-music"></i> <span>${s.title} — ${s.artist}</span>`;
    highlightRow(i);
}

function togglePlay() {
    if (!audio.src || audio.src === location.href) { playIdx(0); return; }
    if (isPlaying) {
        audio.pause(); isPlaying = false;
        btnPlay.className = 'fa-regular fa-circle-play';
    } else {
        audio.play().catch(() => {}); isPlaying = true;
        btnPlay.className = 'fa-regular fa-circle-pause';
    }
}

function highlightRow(activeIdx) {
    document.querySelectorAll('.song-row').forEach((el, i) => {
        el.classList.toggle('playing', i === activeIdx);
    });
}

// ═══════════════════════════════════════════════
//  LOAD SONGS
// ═══════════════════════════════════════════════
async function loadSongs() {
    try {
        const r = await fetch('playlist.php?action=get_all_songs');
        const d = await r.json();
        if (d.success) { allSongs = d.songs; renderSongs(d.songs); }
    } catch(e) {
        // fallback for local preview
        allSongs = [
            {id:1,title:'American Wedding',artist:'Frank Ocean',filename:'1.mp3',cover_image:'aa.webp',duration:'04:10'},
            {id:2,title:'Trouble',          artist:'Frank Ocean',filename:'2.mp3',cover_image:'aa.webp',duration:'03:22'},
            {id:3,title:'Moon River',       artist:'Frank Ocean',filename:'3.mp3',cover_image:'aa.webp',duration:'02:55'},
            {id:4,title:'Pink + White',     artist:'Frank Ocean',filename:'4.mp3',cover_image:'aa.webp',duration:'03:07'},
            {id:5,title:'Chanel',           artist:'Frank Ocean',filename:'5.mp3',cover_image:'aa.webp',duration:'04:13'},
            {id:6,title:'Nights',           artist:'Frank Ocean',filename:'6.mp3',cover_image:'aa.webp',duration:'05:07'},
        ];
        renderSongs(allSongs);
    }
}

function renderSongs(songs) {
    const c = document.getElementById('song-list-container');
    if (!songs.length) { c.innerHTML = '<p class="empty-msg">No songs found.</p>'; return; }
    c.innerHTML = songs.map((s, i) => `
        <div class="song-row" onclick="playIdx(${i})">
            <img src="${s.cover_image}" alt="${s.title}" class="song-thumb">
            <span class="song-title">${s.title}</span>
            <span class="song-dur">${s.duration}</span>
            <button class="add-to-pl" title="Add to playlist"
                    onclick="event.stopPropagation(); addToPlaylist(${s.id},'${s.title.replace(/'/g,"\\'")}')">
                <i class="fa-solid fa-plus"></i>
            </button>
            <i class="fa-solid fa-play play-icon"></i>
        </div>
    `).join('');
}

// ═══════════════════════════════════════════════
//  PLAYLISTS
// ═══════════════════════════════════════════════
let activePlId   = null;
let playlists    = [];

async function loadPlaylists() {
    try {
        const r = await fetch('playlist.php?action=get_playlists');
        const d = await r.json();
        if (d.success) { playlists = d.playlists; renderPlaylists(); }
    } catch(e) {}
}

function renderPlaylists() {
    const c = document.getElementById('playlists-container');
    if (!playlists.length) {
        c.innerHTML = '<p class="empty-msg">No playlists yet. Create one above!</p>';
        return;
    }
    c.innerHTML = playlists.map(pl => `
        <div class="pl-card ${pl.id == activePlId ? 'pl-active' : ''}"
             onclick="selectPlaylist(${pl.id}, '${pl.name.replace(/'/g,"\\'")}')">
            <div class="pl-icon"><i class="fa-solid fa-music"></i></div>
            <div class="pl-info">
                <span class="pl-name">${pl.name}</span>
                <span class="pl-date">${new Date(pl.created_at).toLocaleDateString()}</span>
            </div>
            <i class="fa-solid fa-chevron-right pl-arrow"></i>
        </div>
    `).join('');
}

async function createPlaylist() {
    const input = document.getElementById('pl-name-input');
    const name  = input.value.trim();
    if (!name) { toast('Enter a playlist name!', true); return; }
    try {
        const fd = new FormData();
        fd.append('action', 'create_playlist');
        fd.append('name', name);
        const r = await fetch('playlist.php', {method:'POST', body:fd});
        const d = await r.json();
        if (d.success) {
            input.value = '';
            toast(`Playlist "${name}" created!`);
            await loadPlaylists();
        } else { toast(d.message, true); }
    } catch(e) { toast('PHP not running', true); }
}

async function selectPlaylist(id, name) {
    activePlId = id;
    renderPlaylists();
    document.getElementById('pl-songs-section').style.display = 'block';
    document.getElementById('pl-songs-title').textContent = name;
    await loadPlaylistSongs(id);
}

async function loadPlaylistSongs(id) {
    const list = document.getElementById('pl-songs-list');
    list.innerHTML = '<p class="empty-msg"><i class="fa-solid fa-circle-notch fa-spin"></i> Loading…</p>';
    try {
        const r = await fetch(`playlist.php?action=get_songs&playlist_id=${id}`);
        const d = await r.json();
        if (!d.success || !d.songs.length) {
            list.innerHTML = '<p class="empty-msg">Empty playlist. Hit <strong>+</strong> on any song!</p>';
            return;
        }
        list.innerHTML = d.songs.map(s => `
            <div class="pl-song">
                <i class="fa-solid fa-music" style="color:#1DB954;font-size:.75rem;"></i>
                <span class="pl-song-title">${s.title}</span>
                <button class="rm-btn" onclick="removeSong(${id},${s.id})" title="Remove">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        `).join('');
    } catch(e) {}
}

async function addToPlaylist(songId, songTitle) {
    if (!activePlId) { toast('Select a playlist first!', true); return; }
    try {
        const fd = new FormData();
        fd.append('action','add_song');
        fd.append('playlist_id', activePlId);
        fd.append('song_id', songId);
        const r = await fetch('playlist.php', {method:'POST', body:fd});
        const d = await r.json();
        toast(d.success ? `"${songTitle}" added!` : d.message, !d.success);
        if (d.success) loadPlaylistSongs(activePlId);
    } catch(e) { toast('PHP not running', true); }
}

async function removeSong(pid, sid) {
    try {
        const fd = new FormData();
        fd.append('action','remove_song');
        fd.append('playlist_id', pid);
        fd.append('song_id', sid);
        const r = await fetch('playlist.php', {method:'POST', body:fd});
        const d = await r.json();
        toast(d.success ? 'Removed.' : d.message, !d.success);
        if (d.success) loadPlaylistSongs(pid);
    } catch(e) {}
}

// ═══════════════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════════════
function toast(msg, err=false) {
    const t = document.getElementById('toast');
    t.textContent   = msg;
    t.style.background = err ? '#e5534b' : '#1DB954';
    t.style.color      = err ? '#fff'    : '#000';
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ── Init ──
loadSongs();
loadPlaylists();
