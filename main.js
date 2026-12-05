
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// MEMBINA RUANG 3D
const container = document.getElementById("scene");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x061329);

const camera = new THREE.PerspectiveCamera(
  60,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);

camera.position.set(0, 4, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  container.clientWidth,
  container.clientHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

container.appendChild(renderer.domElement);

// PENCAHAYAAN
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const light = new THREE.PointLight(0x35c9f4, 50);
light.position.set(0, 5, 5);
scene.add(light);

// GRID MAKMAL
const grid = new THREE.GridHelper(
  20, 30, 0x087ebd, 0x123b60
);

grid.position.y = -2;
scene.add(grid);

// KAWASAN TEKANAN TINGGI
const highSphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.35, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xff4444,
    transparent: true,
    opacity: 0.55
  })
);

highSphere.position.set(-4, 0, 0);
scene.add(highSphere);

// KAWASAN TEKANAN RENDAH
const lowSphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.35, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0x35c9f4,
    transparent: true,
    opacity: 0.55
  })
);

lowSphere.position.set(4, 0, 0);
scene.add(lowSphere);

// LABEL KAWASAN
function makeLabel(text, color, x) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 100;

  const ctx = canvas.getContext("2d");
  ctx.font = "bold 38px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, 256, 65);

  const texture = new THREE.CanvasTexture(canvas);

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture })
  );

  sprite.position.set(x, 2, 0);
  sprite.scale.set(3.2, 0.65, 1);

  scene.add(sprite);
}

makeLabel("TEKANAN TINGGI", "#ff6666", -4);
makeLabel("TEKANAN RENDAH", "#35c9f4", 4);

// ANAK PANAH ARAH ANGIN
const arrow = new THREE.ArrowHelper(
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(-2.5, 0, 0),
  5,
  0xffffff,
  0.5,
  0.3
);

scene.add(arrow);

// ZARAH ANGIN
const particleCount = 700;
const positions = new Float32Array(particleCount * 3);
const particles = [];

for (let i = 0; i < particleCount; i++) {
  const p = {
    x: Math.random() * 10 - 5,
    y: Math.random() * 2.5 - 1.25,
    z: Math.random() * 2 - 1
  };

  particles.push(p);

  positions[i * 3] = p.x;
  positions[i * 3 + 1] = p.y;
  positions[i * 3 + 2] = p.z;
}

const geometry = new THREE.BufferGeometry();

geometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const material = new THREE.PointsMaterial({
  color: 0x35c9f4,
  size: 0.075,
  transparent: true,
  opacity: 0.95
});

const wind = new THREE.Points(geometry, material);
scene.add(wind);

// PELUNCUR TEKANAN
const slider = document.getElementById("pressure");
const pressureValue = document.getElementById("pressureValue");
const speedValue = document.getElementById("speedValue");
const highValue = document.getElementById("highValue");
const lowValue = document.getElementById("lowValue");
const feedback = document.getElementById("feedback");

let difference = 10;
let speed = 0.025;
let running = true;

function updateSimulation() {
  difference = Number(slider.value);

  pressureValue.textContent = difference;

  // Nilai tekanan contoh untuk tujuan pembelajaran
  const lowPressure = 1010;
  const highPressure = lowPressure + difference;

  highValue.textContent = highPressure + " hPa";
  lowValue.textContent = lowPressure + " hPa";

  // Kelajuan ilustratif, bukan formula sebenar
  speed = 0.005 + difference * 0.003;

  speedValue.textContent =
    Math.round(speed * 400);

  if (difference <= 10) {
    feedback.textContent =
      "Perbezaan tekanan kecil: pergerakan zarah lebih perlahan.";
  } else if (difference <= 20) {
    feedback.textContent =
      "Perbezaan tekanan sederhana: pergerakan zarah semakin pantas.";
  } else {
    feedback.textContent =
      "Perbezaan tekanan besar: pergerakan zarah lebih pantas dalam model ini.";
  }
}

slider.addEventListener("input", updateSimulation);
updateSimulation();

// BUTANG MULA
document.getElementById("start").onclick = () => {
  running = true;
};

// BUTANG HENTI
document.getElementById("pause").onclick = () => {
  running = false;
};

// BUTANG RESET
document.getElementById("reset").onclick = () => {
  slider.value = 10;

  particles.forEach((p) => {
    p.x = Math.random() * 10 - 5;
    p.y = Math.random() * 2.5 - 1.25;
    p.z = Math.random() * 2 - 1;
  });

  running = true;
  updateSimulation();
};

// ANIMASI
function animate() {
  requestAnimationFrame(animate);

  if (running) {
    particles.forEach((p, i) => {
      p.x += speed;

      if (p.x > 5) {
        p.x = -5;
      }

      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });

    geometry.attributes.position.needsUpdate = true;

    highSphere.scale.setScalar(
      1 + Math.sin(Date.now() * 0.002) * 0.04
    );

    lowSphere.scale.setScalar(
      1 + Math.sin(Date.now() * 0.002) * 0.04
    );
  }

  renderer.render(scene, camera);
}

animate();

// SAIZ RESPONSIF
window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});
