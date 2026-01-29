const firebaseConfig = {
    apiKey: "AIzaSyBO4stsjVTDQs1kcFBtGqVWYpfvgkxAFmM",
    authDomain: "gameulartangga.firebaseapp.com",
    databaseURL: "https://gameulartangga-default-rtdb.firebaseio.com",
    projectId: "gameulartangga",
    storageBucket: "gameulartangga.firebasestorage.app",
    messagingSenderId: "190223737246",
    appId: "1:190223737246:web:2db62509961164d87e368f",
    measurementId: "G-XLNT481VC2"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Setup Room & Link
let roomId = window.location.hash.substring(1) || "room" + Math.floor(Math.random() * 1000);
if (!window.location.hash) window.location.hash = roomId;
document.getElementById('share-url').value = window.location.href;

const roomRef = db.ref('rooms/' + roomId);
let myPlayerIndex = -1;
let players = [{pos: 1}, {pos: 1}];
const jumps = { 3: 12, 8: 18, 17: 5, 24: 10, 28: 15 };
const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const questions = [
    "Apa kesan pertamamu pas kita awal kenal?",
    "Apa hal yang paling kamu kangenin dari aku?",
    "Sebutkan 3 tempat kencan impian kita!",
    "Apa lagu yang paling ngingetin kamu sama aku?",
    "Apa satu kebiasaan burukku yang kamu maklumi?",
    "Apa panggilan sayang favoritmu dari aku?"
];

// Buat Papan
const board = document.getElementById('board');
for (let i = 30; i >= 1; i--) {
    const cell = document.createElement('div');
    cell.className = 'cell' + (jumps[i] ? ' special' : '');
    cell.id = `cell-${i}`;
    let icon = jumps[i] ? (i < jumps[i] ? "<br>🪜" : "<br>🐍") : "";
    cell.innerHTML = `<span>${i}</span>${icon}`;
    board.appendChild(cell);
}

// Sinkronisasi Realtime
roomRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (!data) {
        roomRef.set({ p1_pos: 1, p2_pos: 1, turn: 0, lastRoll: 1 });
        myPlayerIndex = 0;
    } else {
        if (myPlayerIndex === -1) myPlayerIndex = data.p2_online ? 0 : 1;
        if (myPlayerIndex === 1 && !data.p2_online) roomRef.update({ p2_online: true });

        players[0].pos = data.p1_pos;
        players[1].pos = data.p2_pos;
        document.getElementById('dice').innerText = diceFaces[data.lastRoll - 1] || '🎲';
        
        const btn = document.getElementById('roll-btn');
        if (data.turn === myPlayerIndex) {
            btn.disabled = false;
            document.getElementById('turn-info').innerText = "Giliran KAMU!";
        } else {
            btn.disabled = true;
            document.getElementById('turn-info').innerText = "Giliran Pasanganmu...";
        }
        document.getElementById('player-status').innerText = `Kamu: ${myPlayerIndex === 0 ? "Merah" : "Biru"}`;
        updateMarkers();
    }
});

function updateMarkers() {
    players.forEach((p, idx) => {
        const cell = document.getElementById(`cell-${p.pos}`);
        const marker = document.getElementById(`p${idx + 1}`);
        const rect = cell.getBoundingClientRect();
        const bRect = board.getBoundingClientRect();
        marker.style.top = (rect.top - bRect.top + 10) + 'px';
        marker.style.left = (rect.left - bRect.left + 10 + (idx * 5)) + 'px';
    });
}

document.getElementById('roll-btn').onclick = function() {
    this.disabled = true;
    const roll = Math.floor(Math.random() * 6) + 1;
    let newPos = players[myPlayerIndex].pos + roll;
    if (newPos > 30) newPos = players[myPlayerIndex].pos;
    if (jumps[newPos]) newPos = jumps[newPos];

    roomRef.update({
        [`p${myPlayerIndex + 1}_pos`]: newPos,
        lastRoll: roll,
        turn: myPlayerIndex === 0 ? 1 : 0
    });

    setTimeout(() => {
        document.getElementById('question-text').innerText = questions[newPos % questions.length];
        document.getElementById('modal').style.display = 'flex';
    }, 700);
};

window.closeModal = () => document.getElementById('modal').style.display = 'none';

window.copyLink = () => {
    const copyText = document.getElementById("share-url");
    copyText.select();
    document.execCommand("copy");
    alert("Link disalin! Kirim ke pasanganmu ya.");
};