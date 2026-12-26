
import * as THREE from "three";
import gsap from "gsap";

// Find the intro elements
const sceneContainer = document.getElementById("intro-scene");
const introScreen = document.getElementById("intro-screen");
const progressBar = document.getElementById("progress-bar");
const percentage = document.getElementById("scan-percent");

if (sceneContainer && introScreen) {

    // Create the 3D scene
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    sceneContainer.appendChild(renderer.domElement);

    // Main face group
    const faceGroup = new THREE.Group();
    scene.add(faceGroup);

    // Holographic head
    const headGeometry = new THREE.SphereGeometry(1, 64, 64);

    const headMaterial = new THREE.MeshBasicMaterial({
        color: 0x00c8ff,
        wireframe: true,
        transparent: true,
        opacity: 0.65
    });

    const head = new THREE.Mesh(headGeometry, headMaterial);

    head.scale.set(0.78, 1.05, 0.68);
    faceGroup.add(head);

    // Create glowing facial features
    const featureMaterial = new THREE.MeshBasicMaterial({
        color: 0x53e5ff,
        wireframe: true
    });

    function addFeature(x, y, z, sx, sy, sz) {
        const geometry = new THREE.SphereGeometry(1, 20, 16);
        const feature = new THREE.Mesh(geometry, featureMaterial);

        feature.position.set(x, y, z);
        feature.scale.set(sx, sy, sz);

        faceGroup.add(feature);
        return feature;
    }

    // Eyes
    addFeature(-0.29, 0.16, 0.47, 0.13, 0.075, 0.07);
    addFeature(0.29, 0.16, 0.47, 0.13, 0.075, 0.07);

    // Nose
    addFeature(0, -0.04, 0.53, 0.09, 0.20, 0.10);
    addFeature(0, -0.17, 0.54, 0.14, 0.055, 0.07);

    // Mouth
    addFeature(0, -0.36, 0.49, 0.19, 0.045, 0.055);

    // Ears
    addFeature(-0.78, -0.05, 0, 0.10, 0.20, 0.10);
    addFeature(0.78, -0.05, 0, 0.10, 0.20, 0.10);

    // Scanning laser
    const laserGeometry = new THREE.BoxGeometry(2.3, 0.012, 0.02);

    const laserMaterial = new THREE.MeshBasicMaterial({
        color: 0x00eaff
    });

    const laser = new THREE.Mesh(laserGeometry, laserMaterial);
    laser.position.z = 0.65;
    faceGroup.add(laser);

    // Laser glow
    const glowGeometry = new THREE.BoxGeometry(2.3, 0.06, 0.015);

    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x008cff,
        transparent: true,
        opacity: 0.25
    });

    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.z = 0.63;
    faceGroup.add(glow);

    // Floating digital particles
    const particleCount = 450;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
            color: 0x00c8ff,
            size: 0.018,
            transparent: true,
            opacity: 0.8
        })
    );

    scene.add(particles);

    // Animation loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        faceGroup.rotation.y = Math.sin(time * 0.45) * 0.25;
        faceGroup.position.y = Math.sin(time * 1.2) * 0.04;

        particles.rotation.y = time * 0.025;

        renderer.render(scene, camera);
    }

    animate();

    // Scanning laser movement
    gsap.fromTo(
        laser.position,
        { y: -1.1 },
        {
            y: 1.1,
            duration: 3,
            repeat: 1,
            yoyo: true,
            ease: "sine.inOut"
        }
    );

    gsap.to(glow.position, {
        y: 1.1,
        duration: 3,
        repeat: 1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // Scan progress
    const progress = { value: 0 };

    gsap.to(progress, {
        value: 100,
        duration: 6,
        ease: "power1.inOut",
        onUpdate: () => {
            const value = Math.round(progress.value);

            progressBar.style.width = value + "%";
            percentage.textContent = value + "%";
        },
        onComplete: () => {
            gsap.to(introScreen, {
                opacity: 0,
                duration: 1.2,
                onComplete: () => {
                    introScreen.remove();
                }
            });
        }
    });

    // Responsive screen
    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
}
