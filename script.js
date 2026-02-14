/* SCRIPT.JS - FIXED PATHS */

// --- STATE ---
let currentSlide = 0;
const totalSlides = 8;
const isMobile = window.innerWidth <= 768;
let fireworksInterval = null;

// --- DOM ELEMENTS ---
const container = document.getElementById('main-container');
const canvas = document.getElementById('global-canvas');
const ctx = canvas.getContext('2d');
const audio = document.getElementById('bg-music');
const cursor = document.getElementById('custom-cursor');
const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');

// --- 1. SETUP ---
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- 2. MUSIC START LOGIC ---
startBtn.addEventListener('click', () => {
    // Play Music
    audio.volume = 0.6;
    audio.play().catch(e => console.log("Audio failed", e));
    
    // Fade out overlay
    startOverlay.classList.add('hidden');
    setTimeout(() => {
        startOverlay.style.display = 'none';
    }, 1000);
});

// --- 3. CURSOR ---
document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    if(Math.random() > 0.6) particles.push(new Particle(e.clientX, e.clientY, 'trail'));
});

// --- 4. PARTICLE ENGINE (LAG FREE) ---
let particles = [];

class Particle {
    constructor(x, y, type = 'sparkle') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 100;
        
        if (type === 'firework') {
            this.size = Math.random() * 3 + 2;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.gravity = 0.1;
            this.color = `hsl(${Math.random() * 60 + 320}, 100%, 60%)`; 
        } 
        else if (type === 'trail') {
            this.size = Math.random() * 2 + 0.5;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.gravity = 0;
            this.life = 20;
            this.color = `hsla(${Math.random() * 60 + 10}, 100%, 70%, 0.8)`;
        }
        else { // Sparkle
            this.size = Math.random() * 2;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.gravity = -0.01;
            this.color = `rgba(255, 255, 255, ${Math.random() * 0.5})`;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.life--;
        this.size *= 0.95;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function animateCanvas() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(5, 2, 5, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0 || particles[i].size < 0.1) {
            particles.splice(i, 1);
            i--;
        }
    }
    if(particles.length > 800) particles.splice(0, particles.length - 800);
    requestAnimationFrame(animateCanvas);
}
animateCanvas();

function explode(x, y) {
    for(let i=0; i<30; i++) particles.push(new Particle(x, y, 'firework'));
}

// --- 5. NAVIGATION ---
function updateSlide() {
    if (isMobile) return;
    container.style.transform = `translateY(-${currentSlide * 100}vh)`;
    
    if(currentSlide !== 2) stopInfiniteFireworks();
    
    if(currentSlide === 1) startBalloons(); else stopBalloons();
    if(currentSlide === 3) startTypewriter();
    if(currentSlide === 6) triggerClimax();
}

function nextSlide() { if (currentSlide < totalSlides - 1) { currentSlide++; updateSlide(); } }
function prevSlide() { if (currentSlide > 0) { currentSlide--; updateSlide(); } }

// --- 6. BALLOONS ---
let balloonInterval;
const balloonLayer = document.getElementById('balloon-layer');

function createBalloon() {
    const b = document.createElement('div');
    b.classList.add('balloon');
    b.style.left = Math.random() * 90 + "%";
    const duration = Math.random() * 4 + 6;
    b.style.animation = `floatUp ${duration}s linear forwards`;
    
    const s = document.createElement('div');
    s.classList.add('string');
    b.appendChild(s);
    
    b.addEventListener('mousedown', (e) => { 
        explode(e.clientX, e.clientY); 
        b.remove(); 
    });

    balloonLayer.appendChild(b);
    setTimeout(() => { if(b.parentNode) b.remove(); }, duration * 1000);
}

function startBalloons() { if(!balloonInterval) balloonInterval = setInterval(createBalloon, 700); }
function stopBalloons() { clearInterval(balloonInterval); balloonInterval = null; balloonLayer.innerHTML = ''; }

// --- 7. INFINITE FIREWORKS ---
const fireworkBtn = document.getElementById('firework-btn');

function startInfiniteFireworks() {
    if(fireworksInterval) return;
    document.getElementById('happy-val-text').classList.add('visible-text');
    fireworksInterval = setInterval(() => {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * (window.innerHeight / 2) + 100;
        explode(x, y);
    }, 500);
}

function stopInfiniteFireworks() {
    clearInterval(fireworksInterval);
    fireworksInterval = null;
    document.getElementById('happy-val-text').classList.remove('visible-text');
}

if(fireworkBtn) {
    fireworkBtn.addEventListener('click', startInfiniteFireworks);
}

// --- 8. LETTER & GALLERIES ---
let typeStarted = false;
function startTypewriter() {
    if(typeStarted) return;
    typeStarted = true;
    const text = CONFIG.loveLetter.text;
    const el = document.getElementById('typewriter-text');
    let i = 0;
    function type() {
        if(i < text.length) {
            if(text.substring(i, i+4) === "<br>") { el.innerHTML += "<br>"; i+=4; }
            else { el.innerHTML += text.charAt(i); i++; }
            setTimeout(type, 50);
        } else {
            setTimeout(() => {
                const hidden = document.getElementById('hidden-line');
                hidden.innerText = CONFIG.loveLetter.hiddenLine;
                hidden.style.display = 'block';
                hidden.classList.add('anim-fade-in');
            }, 2000);
        }
    }
    type();
}

const gallery = document.getElementById('gallery-grid');
CONFIG.gallery.forEach(img => {
    const d = document.createElement('div');
    d.className = 'polaroid';
    // UPDATED: Removed "assets/images/" prefix.
    // Now it just looks for the file name in the root folder.
    d.innerHTML = `<img src="${img}" alt="Memories">`;
    gallery.appendChild(d);
});

const timeline = document.getElementById('timeline-container');
CONFIG.timeline.forEach(t => {
    const a = document.createElement('a');
    a.className = 'timeline-card';
    a.href = t.link; a.target = "_blank";
    a.innerHTML = `<span style="font-weight:bold">${t.day}</span><span>${t.date}</span>`;
    timeline.appendChild(a);
});

// --- 9. CLIMAX ---
function triggerClimax() {
    document.body.style.transition = "background 3s";
    document.body.style.background = "#000";
    explode(window.innerWidth/2, window.innerHeight/2);
}

function replaySite() {
    currentSlide = 0;
    typeStarted = false;
    stopInfiniteFireworks();
    document.getElementById('typewriter-text').innerHTML = '';
    document.getElementById('hidden-line').style.display = 'none';
    document.body.style.background = "#050205";
    if(isMobile) window.scrollTo(0,0);
    else updateSlide();
}

// Mobile Handlers
if(isMobile) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if(e.isIntersecting) {
                if(e.target.id === 'scene-balloons') startBalloons(); else stopBalloons();
                if(e.target.id !== 'scene-fireworks') stopInfiniteFireworks();
                if(e.target.id === 'scene-letter') startTypewriter();
                if(e.target.id === 'scene-climax') triggerClimax();
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('section').forEach(s => observer.observe(s));
}