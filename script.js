// Utility functions
const random = (min, max) => Math.random() * (max - min) + min;

// --- HERO PARTICLE ANIMATION ---
const heroCanvas = document.getElementById('hero-canvas');
const heroCtx = heroCanvas.getContext('2d');

let particles = [];
const particleCount = 80;

function resizeHeroCanvas() {
    heroCanvas.width = window.innerWidth;
    heroCanvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = random(0, window.innerWidth);
        this.y = random(0, window.innerHeight);
        this.vx = random(-0.5, 0.5);
        this.vy = random(-0.5, 0.5);
        this.radius = random(1, 3);
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > window.innerWidth) this.vx *= -1;
        if (this.y < 0 || this.y > window.innerHeight) this.vy *= -1;
    }
    draw() {
        heroCtx.beginPath();
        heroCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        heroCtx.fillStyle = 'rgba(148, 163, 184, 0.3)';
        heroCtx.fill();
    }
}

function initHero() {
    resizeHeroCanvas();
    window.addEventListener('resize', resizeHeroCanvas);
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    animateHero();
}

function animateHero() {
    heroCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 150) {
                heroCtx.beginPath();
                heroCtx.moveTo(particles[i].x, particles[i].y);
                heroCtx.lineTo(particles[j].x, particles[j].y);
                heroCtx.strokeStyle = `rgba(148, 163, 184, ${0.2 - dist/150*0.2})`;
                heroCtx.stroke();
            }
        }
    }
    
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    requestAnimationFrame(animateHero);
}

initHero();


// --- SUPERVISED LEARNING ---
const supCanvas = document.getElementById('canvas-supervised');
const supCtx = supCanvas.getContext('2d');
const btnSupervised = document.getElementById('btn-supervised');
const statusSupervised = document.getElementById('supervised-status');

const supPoints = [];
let supAnimating = false;
let boundaryY = 0;
let targetBoundaryY = 0;
let boundaryAngle = 0;
let targetBoundaryAngle = -0.3; // Slight angle

function initSupervised() {
    supPoints.length = 0;
    // Class 0 (Cyan)
    for(let i=0; i<30; i++) {
        supPoints.push({ x: random(50, 450), y: random(250, 380), class: 0, color: '#06b6d4' });
    }
    // Class 1 (Magenta)
    for(let i=0; i<30; i++) {
        supPoints.push({ x: random(50, 450), y: random(20, 150), class: 1, color: '#d946ef' });
    }
    boundaryY = 0;
    boundaryAngle = 0;
    supAnimating = false;
    statusSupervised.innerText = "Awaiting Training...";
    statusSupervised.style.color = "#94a3b8";
    btnSupervised.innerText = "Train Model";
    drawSupervised();
}

function drawSupervised() {
    supCtx.clearRect(0, 0, supCanvas.width, supCanvas.height);
    
    // Draw Points
    supPoints.forEach(p => {
        supCtx.beginPath();
        supCtx.arc(p.x, p.y, 6, 0, Math.PI*2);
        supCtx.fillStyle = p.color;
        supCtx.fill();
        supCtx.strokeStyle = '#fff';
        supCtx.lineWidth = 1;
        supCtx.stroke();
    });

    if (supAnimating || boundaryY > 0) {
        supCtx.save();
        supCtx.translate(supCanvas.width/2, boundaryY);
        supCtx.rotate(boundaryAngle);
        
        supCtx.beginPath();
        supCtx.moveTo(-300, 0);
        supCtx.lineTo(300, 0);
        supCtx.strokeStyle = '#e2e8f0';
        supCtx.lineWidth = 3;
        supCtx.setLineDash([10, 10]);
        supCtx.stroke();
        
        supCtx.restore();
    }
}

function animateSupervisedBoundary() {
    if(!supAnimating) return;
    
    // Lerp boundary
    boundaryY += (targetBoundaryY - boundaryY) * 0.05;
    boundaryAngle += (targetBoundaryAngle - boundaryAngle) * 0.05;
    
    drawSupervised();
    
    if (Math.abs(targetBoundaryY - boundaryY) > 1) {
        requestAnimationFrame(animateSupervisedBoundary);
    } else {
        supAnimating = false;
        statusSupervised.innerText = "Model Trained! Decision Boundary Found.";
        statusSupervised.style.color = "#06b6d4";
    }
}

btnSupervised.addEventListener('click', () => {
    if(supAnimating) return;
    if(boundaryY > 0) {
        initSupervised(); // Reset
    } else {
        supAnimating = true;
        targetBoundaryY = 200;
        statusSupervised.innerText = "Training... Finding Optimal Boundary";
        btnSupervised.innerText = "Reset";
        animateSupervisedBoundary();
    }
});
initSupervised();


// --- UNSUPERVISED LEARNING ---
const unsupCanvas = document.getElementById('canvas-unsupervised');
const unsupCtx = unsupCanvas.getContext('2d');
const btnUnsupervised = document.getElementById('btn-unsupervised');
const statusUnsupervised = document.getElementById('unsupervised-status');

const unsupPoints = [];
let unsupAnimating = false;
const clusters = [
    { x: 120, y: 120, color: '#06b6d4' },
    { x: 380, y: 150, color: '#d946ef' },
    { x: 250, y: 320, color: '#10b981' }
];

function initUnsupervised() {
    unsupPoints.length = 0;
    for(let i=0; i<80; i++) {
        unsupPoints.push({
            x: random(50, 450),
            y: random(50, 350),
            color: '#94a3b8', // Gray initially
            targetX: 0,
            targetY: 0,
            clusterAssigned: false
        });
    }
    unsupAnimating = false;
    statusUnsupervised.innerText = "Unstructured Data";
    statusUnsupervised.style.color = "#94a3b8";
    btnUnsupervised.innerText = "Find Clusters";
    drawUnsupervised();
}

function drawUnsupervised() {
    unsupCtx.clearRect(0, 0, unsupCanvas.width, unsupCanvas.height);
    
    unsupPoints.forEach(p => {
        unsupCtx.beginPath();
        unsupCtx.arc(p.x, p.y, 5, 0, Math.PI*2);
        unsupCtx.fillStyle = p.color;
        unsupCtx.fill();
    });
}

function animateUnsupervisedClusters() {
    if(!unsupAnimating) return;
    
    let allSettled = true;
    unsupPoints.forEach(p => {
        if(p.clusterAssigned) {
            p.x += (p.targetX - p.x) * 0.03;
            p.y += (p.targetY - p.y) * 0.03;
            if(Math.abs(p.targetX - p.x) > 1 || Math.abs(p.targetY - p.y) > 1) {
                allSettled = false;
            }
        }
    });
    
    drawUnsupervised();
    
    if (!allSettled) {
        requestAnimationFrame(animateUnsupervisedClusters);
    } else {
        unsupAnimating = false;
        statusUnsupervised.innerText = "Clustering Complete! Patterns Found.";
        statusUnsupervised.style.color = "#d946ef";
    }
}

btnUnsupervised.addEventListener('click', () => {
    if(unsupAnimating) return;
    if(unsupPoints[0].clusterAssigned) {
        initUnsupervised();
    } else {
        unsupAnimating = true;
        btnUnsupervised.innerText = "Reset";
        statusUnsupervised.innerText = "Analyzing... Grouping similar data";
        
        // Assign to nearest cluster center, add slight randomness to target
        unsupPoints.forEach(p => {
            let minDist = Infinity;
            let chosenCluster = null;
            clusters.forEach(c => {
                const dist = Math.hypot(c.x - p.x, c.y - p.y);
                if(dist < minDist) {
                    minDist = dist;
                    chosenCluster = c;
                }
            });
            p.targetX = chosenCluster.x + random(-40, 40);
            p.targetY = chosenCluster.y + random(-40, 40);
            p.color = chosenCluster.color;
            p.clusterAssigned = true;
        });
        
        animateUnsupervisedClusters();
    }
});
initUnsupervised();


// --- REINFORCEMENT LEARNING ---
const rlCanvas = document.getElementById('canvas-reinforcement');
const rlCtx = rlCanvas.getContext('2d');
const btnReinforcement = document.getElementById('btn-reinforcement');
const statusReinforcement = document.getElementById('reinforcement-status');
const scoreEl = document.getElementById('rl-score');

const gridSize = 10;
const cellSize = 500 / gridSize; // 50px
let agent = { x: 0, y: 0 };
let goal = { x: 9, y: 9 };
let hazards = [{x:3,y:3}, {x:3,y:4}, {x:7,y:2}, {x:6,y:7}, {x:7,y:7}, {x:1,y:6}];
let score = 0;
let rlAnimating = false;
let path = [];

function initReinforcement() {
    agent = { x: 0, y: 0 };
    score = 0;
    scoreEl.innerText = score;
    rlAnimating = false;
    path = [
        {x:1,y:0}, {x:2,y:0}, {x:2,y:1}, {x:2,y:2}, {x:3,y:2}, {x:4,y:2},
        {x:4,y:3}, {x:4,y:4}, {x:4,y:5}, {x:5,y:5}, {x:6,y:5}, {x:6,y:6},
        {x:5,y:6}, {x:5,y:7}, {x:5,y:8}, {x:6,y:8}, {x:7,y:8}, {x:8,y:8},
        {x:8,y:9}, {x:9,y:9}
    ]; // Pre-calculated optimal path for demo
    statusReinforcement.innerText = "Agent Ready. Click to train.";
    statusReinforcement.style.color = "#94a3b8";
    btnReinforcement.innerText = "Start Episode";
    drawReinforcement();
}

function drawGrid() {
    rlCtx.strokeStyle = 'rgba(255,255,255,0.1)';
    for(let i=0; i<=gridSize; i++) {
        rlCtx.beginPath();
        rlCtx.moveTo(i*cellSize, 0);
        rlCtx.lineTo(i*cellSize, 500);
        rlCtx.stroke();
        
        rlCtx.beginPath();
        rlCtx.moveTo(0, i*cellSize);
        rlCtx.lineTo(500, i*cellSize);
        rlCtx.stroke();
    }
}

function drawReinforcement() {
    rlCtx.clearRect(0, 0, rlCanvas.width, rlCanvas.height);
    drawGrid();
    
    // Draw Goal
    rlCtx.fillStyle = 'rgba(16, 185, 129, 0.5)';
    rlCtx.fillRect(goal.x * cellSize, goal.y * cellSize, cellSize, cellSize);
    rlCtx.strokeStyle = '#10b981';
    rlCtx.strokeRect(goal.x * cellSize, goal.y * cellSize, cellSize, cellSize);
    
    // Draw Hazards
    rlCtx.fillStyle = 'rgba(239, 68, 68, 0.5)';
    hazards.forEach(h => {
        rlCtx.fillRect(h.x * cellSize, h.y * cellSize, cellSize, cellSize);
    });

    // Draw Agent
    rlCtx.beginPath();
    rlCtx.arc(agent.x * cellSize + cellSize/2, agent.y * cellSize + cellSize/2, cellSize/3, 0, Math.PI*2);
    rlCtx.fillStyle = '#e2e8f0';
    rlCtx.fill();
}

function animateReinforcement() {
    if(!rlAnimating || path.length === 0) {
        rlAnimating = false;
        statusReinforcement.innerText = "Goal Reached! Policy Optimized.";
        statusReinforcement.style.color = "#10b981";
        return;
    }
    
    const nextStep = path.shift();
    agent.x = nextStep.x;
    agent.y = nextStep.y;
    
    score += 10;
    scoreEl.innerText = score;
    
    drawReinforcement();
    
    setTimeout(() => {
        requestAnimationFrame(animateReinforcement);
    }, 200);
}

btnReinforcement.addEventListener('click', () => {
    if(rlAnimating) return;
    if(agent.x === goal.x && agent.y === goal.y) {
        initReinforcement();
    } else {
        rlAnimating = true;
        btnReinforcement.innerText = "Reset";
        statusReinforcement.innerText = "Agent navigating environment...";
        animateReinforcement();
    }
});
initReinforcement();

// Intersection Observer for scroll animations
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.text-content').forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
});
