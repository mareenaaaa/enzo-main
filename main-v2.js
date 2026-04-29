/**
 * Enso 8 - Cinematic Video Experience (Pure Static)
 */

const videoEl = document.getElementById('bg-video');
let state = 'scatter'; // scatter | intro | about | services | portfolios | etc
let isAnimating = false;

const trigger = document.getElementById('experience-trigger');
const stabilizedLogo = document.getElementById('stabilized-logo');

// --- CUSTOM CURSOR SETUP ---
const cursor = document.createElement('div');
cursor.id = 'custom-cursor';
document.body.appendChild(cursor);

let mouseX = 0, mouseY = 0;
let mouseX_raw = 0, mouseY_raw = 0;
let lastSparkleTime = 0;
const mouseGlow = document.getElementById('mouse-glow');

function createSparkle(x, y) {
    const now = Date.now();
    if (now - lastSparkleTime < 30) return; // Limit spawn rate (30ms)
    lastSparkleTime = now;

    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    document.body.appendChild(sparkle);

    const size = Math.random() * 4 + 2;
    const destX = x + (Math.random() - 0.5) * 60;
    const destY = y + (Math.random() - 0.5) * 60;

    gsap.set(sparkle, { 
        left: x, 
        top: y, 
        width: size, 
        height: size, 
        opacity: 1, 
        scale: 1,
        rotation: Math.random() * 360
    });

    gsap.to(sparkle, {
        left: destX,
        top: destY,
        opacity: 0,
        scale: 0,
        rotation: Math.random() * 180,
        duration: Math.random() * 0.8 + 0.4,
        ease: "power2.out",
        onComplete: () => sparkle.remove()
    });
}

window.addEventListener('mousemove', (e) => {
    mouseX_raw = e.clientX;
    mouseY_raw = e.clientY;
    
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    
    createSparkle(e.clientX, e.clientY);

    // Update mouse glows if exists
    if (mouseGlow) {
        gsap.to(mouseGlow, {
            left: e.clientX,
            top: e.clientY,
            duration: 0.4,
            ease: "power2.out"
        });
    }

    // Parallax values for logo or other elements
    mouseX = (e.clientX - window.innerWidth / 2) / 200;
    mouseY = (e.clientY - window.innerHeight / 2) / 200;
});

// Interactive hover effects for cursor
const hoverTargets = document.querySelectorAll('a, button, .hover-target');
hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
});


function isVertical() {
    return window.innerHeight > window.innerWidth;
}

/**
 * Pure Static Asset Pathing
 * Use relative paths starting with ./ so it works via file:// and local servers
 */
function getVideoSrc(pageId, isReverse = false) {
    const orientation = window.innerWidth > window.innerHeight ? 'horizontal' : 'vertical';
    
    if (pageId === 'intro') {
        return './videos/intro.mp4';
    }
    
    if (pageId === 'about') {
        const ext = (orientation === 'horizontal' && !isReverse) ? 'webm' : 'mp4';
        return `./videos/about ${orientation}${isReverse ? ' reverse' : ''}.${ext}`;
    }

    if (pageId === 'portfolios') {
        return isReverse ? './videos/horizontal utility reverse.mp4' : './videos/horizontal utility.mp4';
    }

    if (pageId === 'services') {
        if (isReverse) {
            return './videos/horizontal utility reverse.mp4';
        }
        return ''; // Services uses its own dedicated video element for forward
    }

    if (pageId === 'blogs') {
        return ''; // No video for blogs
    }
    if (pageId === 'contact') {
        if (isReverse && orientation === 'horizontal') {
            return `./videos/contact horizontal reverse.mp4`;
        }
        const ext = (orientation === 'horizontal') ? 'webm' : 'mp4';
        return `./videos/contact ${orientation}${isReverse ? ' reverse' : ''}.${ext}`;
    }
    
    return `./videos/${orientation} utility${isReverse ? ' reverse' : ''}.mp4`;
}

function playVideo(src, onComplete, seamless = false, shouldLoop = false) {
    if (!src) {
        if (state === 'blogs') {
            // Blogs has custom zoom handled outside
        } else {
            gsap.to(videoEl, { opacity: 0, duration: 0.2 });
        }
        setTimeout(() => {
            videoEl.pause();
            if (onComplete) onComplete();
        }, 500);
        return;
    }

    const startPlayback = () => {
        videoEl.src = src;
        videoEl.load();
        videoEl.loop = shouldLoop;
        
        let playPromise = videoEl.play();
        if (playPromise !== undefined) {
            playPromise.then(_ => {
                if (!seamless) gsap.to(videoEl, { opacity: 1, duration: 0.2 });
            }).catch(error => {
                console.log("Auto-play was prevented", error);
            });
        }
        
        if (shouldLoop) {
            // If looping, we call onComplete immediately after it starts playing
            if (onComplete) onComplete();
        } else {
            videoEl.addEventListener('ended', () => {
                if (onComplete) onComplete();
                videoEl.playbackRate = 1.0; // Reset speed after transition
            }, { once: true });
        }
    };

    if (seamless) {
        startPlayback();
    } else {
        gsap.to(videoEl, { opacity: 0, duration: 0.1, onComplete: startPlayback });
    }
}

function playIntro() {
    if(isAnimating) return;
    isAnimating = true;
    state = 'intro';

    // Scale down the intro logo sequence
    gsap.set(videoEl, { scale: 0.55 });

    // Play intro video
    playVideo(getVideoSrc('intro'), () => {
        state = 'stabilize';
        
        // Final UI reveal
        gsap.to('#center-nav', { 
            opacity: 1, 
            pointerEvents: 'auto',
            duration: 0.67, 
            ease: "power2.out"
        });
        
        gsap.to(document.getElementById('status-label'), { opacity: 1, duration: 0.67 });
        
        isAnimating = false;
    });
}

// Start sequence when browser is ready
window.addEventListener('load', () => {
    // Slight delay to ensure CDN scripts (GSAP) and layout are fully parsed
    setTimeout(playIntro, 500);
});

function initNavSystems() {
    const navLinks = document.querySelectorAll('.nav-item');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            const targetId = link.getAttribute('data-target');
            
            if (targetId === 'experience-trigger') {
                window.location.reload(); 
                return;
            }
            
            const pageId = targetId.split('-')[0];
            startVideoTransition(pageId);
        });
    });
}
initNavSystems();

function startVideoTransition(pageId) {
    if (state === pageId) return;
    state = pageId;
    
    // UI Out
    gsap.to("#hero-ui", { filter: "blur(12px)", opacity: 0, duration: 0.4, ease: "power2.inOut", onComplete: () => {
        const heroUi = document.getElementById('hero-ui');
        if (heroUi) heroUi.style.display = "none";
    }});
    gsap.to("#center-nav", { opacity: 0, pointerEvents: 'none', duration: 0.4 });
    gsap.to(document.getElementById('status-label'), { opacity: 0, duration: 0.4 });
    
    // Video positioning
    if (pageId === 'blogs') {
        gsap.to(videoEl, { opacity: 0, duration: 0.4 });
    } else {
        const targetY = pageId === 'about' ? "-5vh" : "0vh";
        gsap.to(videoEl, { scale: 1, y: targetY, duration: 0.4, ease: "power2.inOut" });
    }
    
    if (pageId === 'about') {
        document.body.classList.add('anti-gravity-active');
    }

    // Services uses its own dedicated video — skip global bg-video transition
    if (pageId === 'services') {
        // Fade out the global bg-video
        gsap.to(videoEl, { opacity: 0, duration: 0.3 });
        setTimeout(() => { videoEl.pause(); }, 400);

        // Hide custom cursor on services page for a clean cinematic look
        gsap.to('#custom-cursor', { opacity: 0, duration: 0.3 });
        if (mouseGlow) gsap.to(mouseGlow, { opacity: 0, duration: 0.3 });

        // Show the services section immediately
        const section = document.getElementById('services-section');
        if (section) {
            section.classList.add('active');
            section.style.pointerEvents = 'auto';
            gsap.to(section, { opacity: 1, duration: 0.67, ease: "power2.out" });

            // Play the dedicated services background videos (Seamless Intro -> Loop)
            const servicesVideo = document.getElementById('services-bg-video');
            const servicesLoop = document.getElementById('services-loop-video');
            if (servicesVideo && servicesLoop) {
                // Reset states
                servicesVideo.style.opacity = 1;
                servicesLoop.style.opacity = 0;
                gsap.set('.services-text-overlay', { opacity: 0 }); // Hide text during intro
                
                servicesVideo.currentTime = 0;
                servicesLoop.currentTime = 0;
                servicesLoop.loop = true;
                
                servicesVideo.play().catch(e => console.log('Services video play prevented', e));
                
                const checkTime = () => {
                    // When nearing the exact end of the intro video (0.1s before)
                    if (servicesVideo.duration && servicesVideo.currentTime >= servicesVideo.duration - 0.1) {
                        servicesLoop.play().catch(e => console.log('Loop video play prevented', e));
                        servicesLoop.style.opacity = 1;
                        servicesVideo.style.opacity = 0;
                        
                        // Fade in the text exactly when the loop begins
                        gsap.to('.services-text-overlay', { opacity: 1, duration: 0.8, ease: "power2.out" });
                        
                        servicesVideo.removeEventListener('timeupdate', checkTime);
                    }
                };
                
                if (servicesVideo._checkTime) {
                    servicesVideo.removeEventListener('timeupdate', servicesVideo._checkTime);
                }
                servicesVideo._checkTime = checkTime;
                servicesVideo.addEventListener('timeupdate', checkTime);
            }
        }
        return;
    }

    const shouldLoop = false;

    playVideo(getVideoSrc(pageId), () => {
        const section = document.getElementById(pageId + '-section');
        if(section) {
            section.classList.add('active');
            section.style.pointerEvents = 'auto'; 
            const duration = (pageId === 'about') ? 0.45 : 0.67;
            gsap.to(section, { opacity: 1, duration: duration, ease: "power2.out" });
            
            if (pageId === 'about') {
                videoEl.playbackRate = 1.5; // Speed up about video
                gsap.to('.reveal-text', { opacity: 1, y: 0, stagger: 0.1, duration: 0.35 });
            }

            if (pageId === 'contact') {
                // Hide custom cursor
                gsap.to('#custom-cursor', { opacity: 0, duration: 0.3 });
                if (mouseGlow) gsap.to(mouseGlow, { opacity: 0, duration: 0.3 });
                
                // Ensure the video freezes on its very last frame instead of resetting
                const freezeAtEnd = () => {
                    if (videoEl.duration && videoEl.currentTime >= videoEl.duration - 0.05) {
                        videoEl.pause();
                        videoEl.removeEventListener('timeupdate', freezeAtEnd);
                    }
                };
                videoEl.addEventListener('timeupdate', freezeAtEnd);
            }

            if (pageId === 'portfolios') {
                const portfolioSec = document.getElementById('portfolios-section');
                if (portfolioSec) portfolioSec.scrollTop = 0;
                
                // Animate portfolio items entry
                gsap.fromTo('.portfolio-showcase-item',
                    { opacity: 0, y: 60 },
                    { opacity: 1, y: 0, stagger: 0.15, duration: 0.8, ease: "power3.out", delay: 0.2 }
                );
            }
        }
    }, false, shouldLoop);
}

function initScrollReveals() {
    const reveals = document.querySelectorAll('.reveal-text');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px",
        root: document.getElementById('about-section')
    });

    reveals.forEach(el => observer.observe(el));
}
initScrollReveals();

function backToHome() {
    if (isAnimating) return;
    
    const teamSec = document.getElementById('team-section');
    const isFromTeam = teamSec && (teamSec.style.opacity === "1" || teamSec.classList.contains('active'));

    if (isFromTeam) {
        isAnimating = true;
        // Fade out team
        gsap.to(teamSec, { opacity: 0, duration: 0.27, onComplete: () => {
            teamSec.style.pointerEvents = 'none';
        }});
        
        // Show manifesto UI temporarily
        gsap.to('.about-content', { 
            opacity: 1, 
            scale: 1, 
            duration: 0.4, 
            pointerEvents: 'auto',
            onComplete: () => {
                setTimeout(() => {
                    isAnimating = false;
                    executeFinalReverse();
                }, 1200);
            }
        });
    } else {
        executeFinalReverse();
    }
}

function executeFinalReverse() {
    if (isAnimating) return;
    isAnimating = true;

    // Fade out current sections
    const activeSection = document.querySelector('.scroll-section.active');
    const aboutContent = document.querySelector('.about-content');

    if (activeSection) {
        if (state !== 'services') {
            gsap.to(activeSection, { opacity: 0, duration: 0.27, onComplete: () => {
                activeSection.classList.remove('active');
                activeSection.style.pointerEvents = 'none';
            }});
        } else {
            activeSection.classList.remove('active');
            activeSection.style.pointerEvents = 'none';
        }
    }
    
    if (aboutContent) {
        gsap.to(aboutContent, { opacity: 0, duration: 0.27 });
    }

    // Play reverse video
    let reversePageId = state;
    if (state !== 'services' && state !== 'contact' && state !== 'blogs') {
        reversePageId = 'about';
    }
    const reverseSrc = getVideoSrc(reversePageId, true); 
    
    if (state === 'services') {
        // Wait until reverse video actually starts showing frames before hiding the loop
        videoEl.addEventListener('playing', () => {
            gsap.set(videoEl, { opacity: 1 });
            gsap.set('#services-loop-video', { opacity: 0 });
            gsap.set('#services-bg-video', { opacity: 0 });
            videoEl.playbackRate = 1.5; // Play reverse animation at 1.5x speed
        }, { once: true });
        
        // Fade text out smoothly
        gsap.to('.services-text-overlay', { opacity: 0, duration: 0.3 });
    } else {
        videoEl.addEventListener('playing', () => {
            videoEl.playbackRate = 1.5; // Play reverse animation at 1.5x speed
        }, { once: true });
        gsap.to(videoEl, { opacity: 1, duration: 0.3 });
    }
    
    playVideo(reverseSrc, () => {
        const heroUi = document.getElementById('hero-ui');
        if (heroUi) {
            heroUi.style.display = "flex";
            gsap.to(heroUi, { filter: "blur(0px)", opacity: 1, duration: 0.53, ease: "power2.out" });
        }
        
        gsap.to(videoEl, { scale: 0.55, y: "0vh", duration: 0.53, ease: "power2.inOut" });
        
        gsap.to('#center-nav', { opacity: 1, pointerEvents: 'auto', duration: 0.53, delay: 0.1 });
        gsap.to(document.getElementById('status-label'), { opacity: 1, duration: 0.53 });
        
        // Restore custom cursor
        gsap.to('#custom-cursor', { opacity: 1, duration: 0.53 });
        if (mouseGlow) gsap.to(mouseGlow, { opacity: 1, duration: 0.53 });
        
        state = 'stabilize';
        isAnimating = false;
        document.body.classList.remove('anti-gravity-active');
    }, true); 
}

// Global Brand Trigger
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('brand-home-trigger')) {
        e.preventDefault();
        backToHome();
    }
});

// Meet The Team Functionality
const meetTeamBtn = document.getElementById('meet-team-btn');
if (meetTeamBtn) {
    meetTeamBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const checkHash = () => {
            const hash = window.location.hash;
            if (hash === '#team') {
                const teamSec = document.getElementById('team-section');
                if (teamSec) {
                    gsap.set('.about-content', { opacity: 0, pointerEvents: 'none' });
                    gsap.set('#hero-ui', { display: 'none', opacity: 0 });
                    gsap.set('#center-nav', { opacity: 0, pointerEvents: 'none' });
                    
                    teamSec.style.pointerEvents = 'auto';
                    gsap.to(teamSec, { opacity: 1, duration: 0.33 });
                    gsap.fromTo('.member', 
                        { y: 30, opacity: 0 },
                        { y: 0, opacity: 1, stagger: 0.02, duration: 0.4, ease: "back.out(1.7)", delay: 0.13 }
                    );
                }
            }
        };
        window.addEventListener('hashchange', checkHash);
        checkHash();

        gsap.to('.about-content', { opacity: 0, scale: 0.95, duration: 0.27, pointerEvents: 'none' });
        const teamSec = document.getElementById('team-section');
        teamSec.style.pointerEvents = 'auto';
        gsap.to(teamSec, { opacity: 1, duration: 0.53, ease: "power2.out" });
        
        gsap.fromTo('.member', 
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.02, duration: 0.4, ease: "back.out(1.7)", delay: 0.13 }
        );
    });
}

// Team Member Interaction Logic
const teamData = {
    thaha: { name: "Muhammed Thaha Jasmine", role: "CEO | Video Editor & DIT", bio: "Chief Executive Officer of Enso 8 and a seasoned video editor and Digital Imaging Technician with over a decade of experience in post-production and on-set workflows. MJ brings a rare balance of cinematic storytelling and technical mastery to every project he leads." },
    mr: { name: "M R Vishnuprasad", role: "Creative Director", bio: "An embodied fictionist. While most advertising begins with formats and finishes with messaging, Vishnu begins elsewhere: with writing, performance, and the physicality of ideas. He situates his practice at the intersection of making and meaning." },
    bharath: { name: "Bharath R", role: "Managing Director", bio: "Overseeing creative execution, client relationships, and end-to-end production delivery. With a background in filmmaking and post-production, he brings a structured, outcome-driven approach to ensuring every project meets both creative and commercial objectives." },
    amal: { name: "Amal Krishna", role: "Head of 3D Animation", bio: "Leads the 3D Animation team at Enso8. He has over five years’ experience leading the delivery of high-quality 3D animation projects across commercial and digital platforms." },
    nibu: { name: "Nibu Samuel", role: "2D Animator | Motion Graphics", bio: "A seasoned animator with over seventeen years of experience across character animation, motion graphics, and explainer-driven storytelling. He brings clarity, rhythm, and personality to visuals designed to inform, engage, and endure." },
    prince: { name: "Prince Dirron", role: "Chief Operations Officer", bio: "Oversees production workflows while actively contributing as a 3D artist. With a background rooted in problem-solving, visual execution, and marketing sensibility, he plays a key role in aligning creative ambition with operational efficiency." },
    athul_s: { name: "Athul Sudhakaran", role: "Editor", bio: "Video editor with over five years of professional experience delivering fast-paced, engaging content. His work is defined by strong rhythm, precise timing, and clear visual flow, with a particular strength in dynamic transitions and sharp, purposeful cuts." },
    nandagopan: { name: "Nandagopan P", role: "Sound Mixing Engineer", bio: "Sound designer and mixing engineer with six years of experience shaping cohesive soundscapes that support and strengthen narrative storytelling. He specialises in bringing together layers of sound into mixes that feel natural, immersive, and story-driven." },
    gokul: { name: "Gokul R Nadh", role: "Sound Designer", bio: "Sound designer with over five years of experience crafting immersive audio landscapes for films, branded content, and digital media. His work focuses on shaping atmosphere, emotion, and texture, using sound as a narrative tool that deepens the viewer’s connection." },
    adith: { name: "Adith C Satheesh", role: "3D Generalist", bio: "3D Generalist with over five years of professional experience working on large-scale narrative and commercial productions. He specialises in photorealistic environments, lighting, and maintaining visual continuity across complex VFX pipelines." },
    akhil: { name: "K O Akhil", role: "Senior Cinematographer", bio: "He has filmed enough to know that spectacle fades quickly. What remains is rhythm, continuity, and the strange intimacy between camera and subject. At Enso 8, he plays a central role in translating concepts into visual language that feels coherent." },
    akshay: { name: "Akshay K P", role: "Cinematographer", bio: "Accomplished cinematographer and media director with over a decade of experience crafting visually driven stories across commercials, branded content, live events, and narrative projects. His work seamlessly balances commercial impact with cinematic sensibility." }
};

const teamMembers = document.querySelectorAll('.member');
const detailOverlay = document.getElementById('team-detail-overlay');
const closeBtn = document.querySelector('.detail-close-btn');

teamMembers.forEach(member => {
    member.addEventListener('click', () => {
        const key = member.getAttribute('data-member');
        const data = teamData[key];
        if (!data) return;

        document.getElementById('detail-name').innerText = data.name;
        document.getElementById('detail-role').innerText = data.role;
        document.getElementById('detail-bio').innerText = data.bio;
        
        const avatar = member.querySelector('.avatar');
        const bgImg = window.getComputedStyle(avatar).backgroundImage;
        const url = bgImg.slice(4, -1).replace(/"/g, "");
        document.getElementById('detail-img').src = url;

        detailOverlay.classList.add('active');
        gsap.from('.detail-info > *', { opacity: 0, y: 20, stagger: 0.03, duration: 0.33, ease: "power2.out" });
    });
});

window.openBlogArticle = function() {
    const overlay = document.getElementById('blog-article-overlay');
    if (!overlay) return;
    overlay.style.pointerEvents = 'auto';
    gsap.to(overlay, { 
        opacity: 1, 
        duration: 0.5, 
        ease: "power2.out" 
    });
};

window.closeBlogArticle = function() {
    const overlay = document.getElementById('blog-article-overlay');
    if (!overlay) return;
    overlay.style.pointerEvents = 'none';
    gsap.to(overlay, { 
        opacity: 0, 
        duration: 0.4, 
        ease: "power2.in" 
    });
};

if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        detailOverlay.classList.remove('active');
    });
}
