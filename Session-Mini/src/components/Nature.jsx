import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

const Nature = () => {
    const canvasRef = useRef(null);
    const logsRef = useRef([]);
    const mouseBoxRef = useRef(null);

    // 1. 효과음 오디오 객체 생성 및 볼륨 설정
    const eatSoundRef = useRef(new Audio("sound/yam.mp3")); // 원하는 효과음 경로로 변경 가능
    useEffect(() => {
        eatSoundRef.current.volume = 0.1; // 볼륨 30%
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        const img = new Image();
        img.src = "/images/tree.png";

        class Log {
            constructor(canvasWidth, canvasHeight) {
                this.width = 150;
                this.height = 150;
                this.x = Math.random() * (canvasWidth - this.width);
                this.y = Math.random() * (canvasHeight - this.height);
                this.vx = (Math.random() - 0.5) * 4;
                this.vy = (Math.random() - 0.5) * 4;
                this.isAbsorbed = false;
                this.scale = 1;
                this.soundPlayed = false; // ★ 중복 재생 방지용 플래그
            }

            draw(ctx, image) {
                if (!image.complete) return;
                ctx.save();
                ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
                ctx.scale(this.scale, this.scale);
                ctx.drawImage(image, -this.width / 2, -this.height / 2, this.width, this.height);
                ctx.restore();
            }

            update(canvas, mouseRect, playEatSound) {
                if (mouseRect && 
                    this.x + this.width > mouseRect.left &&
                    this.x < mouseRect.right &&
                    this.y + this.height > mouseRect.top &&
                    this.y < mouseRect.bottom) {
                    this.isAbsorbed = true;
                }

                if (this.isAbsorbed && mouseRect) {
                    const targetX = mouseRect.left + mouseRect.width / 2 - this.width / 2;
                    const targetY = mouseRect.top + mouseRect.height / 2 - this.height / 2;

                    this.x += (targetX - this.x) * 0.15;
                    this.y += (targetY - this.y) * 0.15;

                    this.scale -= 0.05;

                    // ★ 크기가 작아져서 완전히 사라지기 직전에 효과음 한 번만 재생
                    if (this.scale <= 0.1 && !this.soundPlayed) {
                        playEatSound();
                        this.soundPlayed = true;
                    }
                } else {
                    this.x += this.vx;
                    this.y += this.vy;

                    if (this.x < 0 || this.x + this.width > canvas.width) this.vx *= -1;
                    if (this.y < 0 || this.y + this.height > canvas.height) this.vy *= -1;
                }
            }
        }

        // 2. 효과음을 재생하는 함수 (연속으로 먹어도 소리가 끊기지 않게 매번 처음으로 돌림)
        const playEatSound = () => {
            if (eatSoundRef.current) {
                eatSoundRef.current.currentTime = 0;
                eatSoundRef.current.play().catch(err => console.log("오디오 재생 오류:", err));
            }
        };

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        let animationId;

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            let mouseRect = null;
            if (mouseBoxRef.current) {
                mouseRect = mouseBoxRef.current.getBoundingClientRect();
            }

            if (logsRef.current.length === 0) {
                for (let i = 0; i < 5; i++) {
                    logsRef.current.push(new Log(canvas.width, canvas.height));
                }
            }

            logsRef.current = logsRef.current.filter(log => log.scale > 0);

            logsRef.current.forEach(log => {
                // update 함수에 효과음 재생 함수를 인자로 전달
                log.update(canvas, mouseRect, playEatSound);
                log.draw(ctx, img);
            });

            animationId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <>
            <div className={styles.container}>
                <Link to="/" className={styles.homeButton}>
                    HOME
                </Link>
            
                <video autoPlay loop playsInline>
                    <source src="/videos/videoplayback.mp4" type="video/mp4" />
                    브라우저가 비디오 태그를 지원하지 않습니다.
                </video>

                <canvas ref={canvasRef} className={styles.logCanvas} />
                
                <div className={styles.eyesContainer}>    
                    <div className={styles.eye}>
                        <div className={styles.pupilLarge}></div>
                    </div>
                
                    <div className={styles.eye}>
                        <div className={styles.pupilLarge}></div>
                    </div>

                    <div className={styles.mouseContainer}>
                        <div ref={mouseBoxRef} className={styles.mouse}></div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Nature;