import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

const GalaxyBackground: React.FC = () => {
    const mountRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    useEffect(() => {
        if (!mountRef.current) return;

        // Cleanup previous scene if exists
        mountRef.current.innerHTML = '';

        const scene = new THREE.Scene();
        // Fog color depends on theme
        const fogColor = theme === 'light' ? 0xf0f9ff : 0x0f172a;
        scene.fog = new THREE.FogExp2(fogColor, 0.002);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        mountRef.current.appendChild(renderer.domElement);

        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 800;
        const posArray = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);

        // Colors based on Theme
        const colorTeal = new THREE.Color("#0d9488");
        const colorSecondary = theme === 'light' ? new THREE.Color("#94a3b8") : new THREE.Color("#ffffff");

        for(let i = 0; i < particlesCount * 3; i+=3) {
            posArray[i] = (Math.random() - 0.5) * 15;
            posArray[i+1] = (Math.random() - 0.5) * 15;
            posArray[i+2] = (Math.random() - 0.5) * 15;

            // In light mode, make teal pop more by increasing ratio
            const mixedColor = Math.random() > 0.6 ? colorTeal : colorSecondary;
            colors[i] = mixedColor.r;
            colors[i+1] = mixedColor.g;
            colors[i+2] = mixedColor.b;
        }
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Increase opacity slightly in light mode for visibility
        const opacity = theme === 'light' ? 0.8 : 0.6;

        const material = new THREE.PointsMaterial({ size: 0.04, vertexColors: true, transparent: true, opacity: opacity });
        const particlesMesh = new THREE.Points(particlesGeometry, material);
        scene.add(particlesMesh);
        camera.position.z = 5;

        let time = 0;
        let animationId: number;

        const animate = () => {
            animationId = requestAnimationFrame(animate);
            time += 0.001;
            particlesMesh.rotation.y = time * 0.5;
            particlesMesh.rotation.x = time * 0.2;
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationId);
            if (mountRef.current) {
                mountRef.current.innerHTML = '';
            }
        };
    }, [theme]); // Re-run when theme changes

    return <div ref={mountRef} className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none" />;
};

export default GalaxyBackground;