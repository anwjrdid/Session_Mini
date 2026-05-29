import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";

const CalciferGame = ({ userData, syncWithDB }) => {
    const canvasRef = useRef(null); 
    const [isHovered, setIsHovered] = useState(false); 
    const [cookingStage, setCookingStage] = useState("none"); 
    const [holdingItem, setHoldingItem] = useState("none");
    
    // 🎯 수리 포인트 1: 마우스의 뷰포트 절대 좌표 추적용 상태
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const eatSoundRef = useRef(new Audio("sound/yam.mp3"));

    // 레벨업 요구량 및 불기둥 성장 로직
    const requiredLogs = userData.level * 5;
    // 아궁이 틀 자체의 높이를 위쪽으로 늘리는 계산식 (min 160 ~ max 400)
    const hearthHeight = Math.min(160 + (userData.exp * 20), 400); 

    // 파티클 엔진
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        let animationId;
        let particles = [];

        // 🎯 수리 포인트 2: 아이템 플로팅을 위해 마우스 좌표 저장 기준을 clientX로 통일
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener("mousemove", handleMouseMove);

        class FireParticle {
            constructor(x, y, scale) {
                this.x = x + (Math.random() - 0.5) * 30;
                this.y = y;
                this.vx = (Math.random() - 0.5) * 2;
                this.vy = -Math.random() * 4 - (3 * scale);
                this.radius = Math.random() * 6 + 2 * scale;
                this.alpha = 1;
                this.life = 20 + Math.random() * 20;
                this.maxLife = this.life;
                const colors = ["#ef4444", "#f97316", "#facc15", "#ffffff"];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }
            draw(ctx) {
                ctx.save(); ctx.globalAlpha = this.alpha; ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color; ctx.shadowBlur = 12; ctx.shadowColor = this.color; ctx.fill();
                ctx.restore();
            }
            update() {
                this.x += this.vx; this.y += this.vy; this.life--; this.alpha = this.life / this.maxLife;
                if (this.radius > 0.1) this.radius -= 0.05;
            }
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // 마우스 호버 파티클 좌표 계산 (수리 필요)
            if (isHovered && canvas) {
                const canvasRect = canvas.getBoundingClientRect();
                const mx = mousePos.x - canvasRect.left;
                const my = mousePos.y - canvasRect.top;
                particles.push(new FireParticle(mx, my, 1.0));
            }

            const hearthElement = document.getElementById("hearth-fire-core");
            if (hearthElement) {
                const rect = hearthElement.getBoundingClientRect();
                const canvasRect = canvas.getBoundingClientRect();
                const cx = rect.left - canvasRect.left + rect.width / 2;
                const cy = rect.top - canvasRect.top + rect.height / 2 + 30;
                
                // 레벨에 맞춰서 불꽃을 뿜어냄
                for (let i = 0; i < Math.floor(userData.level + 2); i++) {
                    particles.push(new FireParticle(cx, cy, userData.level * 0.5));
                }
            }

            particles = particles.filter(p => p.life > 0 && p.radius > 0);
            particles.forEach(p => { p.update(); p.draw(ctx); });

            animationId = requestAnimationFrame(animate);
        };
        animate();

        return () => { cancelAnimationFrame(animationId); window.removeEventListener("mousemove", handleMouseMove); };
    }, [isHovered, mousePos, userData.level]);

    // 피딩 상호작용
    const handleCaliciferFeed = () => {
        if (holdingItem === "none") return;

        eatSoundRef.current.play().catch(() => {});

        if (holdingItem === "wood") {
            if (userData.logs < 1) { alert("🪵 통나무 부족!"); setHoldingItem("none"); return; }
            let nextExp = userData.exp + 1;
            let nextLevel = userData.level;
            if (nextExp >= requiredLogs) { nextExp = 0; nextLevel += 1; alert(`🎉 Lv.${nextLevel} 레벨업!`); }
            syncWithDB({ logs: userData.logs - 1, exp: nextExp, level: nextLevel });

        } else if (holdingItem === "pan") {
            // 요리 시 장작 3개 소비 조건
            if (userData.logs < 3) { alert("🪵 요리를 하려면 장작 3개 필요!"); setHoldingItem("none"); return; }
            syncWithDB({ logs: userData.logs - 3 }); // 장작 차감
            setCookingStage("cooking");
            setTimeout(() => { setCookingStage("done"); }, 3000);
        }

        setHoldingItem("none");
    };

    const handleEatFood = (e) => {
        e.stopPropagation();
        syncWithDB({ energy: Math.min(userData.energy + 10, 100) });
        setCookingStage("none");
        alert("🥯 요리 완료! 에너지 +10");
    };

    return (
        <div className={styles.innerGamePanel}>
            {/* 파티클 캔버스 레이어 */}
            <canvas ref={canvasRef} className={styles.logCanvas} />

            {/* 🎯 수리 포인트 3: 마우스 아이템 플로팅 좌표 계산 수정 */}
            {holdingItem !== "none" && (
                <div 
                    className={styles.mouseFollower} 
                    style={{ 
                        position: 'fixed', // 뷰포트 기준 절대 좌표 사용
                        left: `${mousePos.x}px`, 
                        top: `${mousePos.y}px`,
                        transform: 'translate(-50%, -50%)', // 커서 정중앙에 아이템 배치
                    }}
                >
                    {holdingItem === "pan" ? "🍳" : "🪵"}
                </div>
            )}

            <div className={styles.calciferGridInner}>
                {/* 왼쪽: 캘시퍼 아궁이 (원작 감성 비디오 복원) */}
                <div className={styles.fireplaceArea}>
                    <div 
                        id="hearth-fire-core"
                        className={styles.fireplaceHearthOpen}
                        onClick={handleCaliciferFeed}
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                        // 통나무 수에 따라 아궁이 높이가 위로 길어짐
                        style={{ height: `${hearthHeight}px`, transition: 'height 0.4s ease, box-shadow 0.3s ease', boxShadow: `0 0 50px rgba(249, 115, 22, 0.4)` }}
                    >
                        {/* 🎯 복원 포인트 1: 1차 극찬 감성 '불멍 비디오 캘시퍼' 재배치 */}
                        <video autoPlay loop playsInline className={styles.calciferFireVideo}>
                            <source src="/videos/videoplayback.mp4" type="video/mp4" />
                        </video>

                        {/* 얼굴 정보 (비디오 위에 얹음) */}
                        <div className={styles.calciferFaceOverlay}>
                            <div className={styles.calciferEyes}>
                                <div className={styles.calciferEyeAnime}><div className={styles.calciferInnerPupil}></div></div>
                                <div className={styles.calciferEyeAnime}><div className={styles.calciferInnerPupil}></div></div>
                            </div>
                            <div className={styles.calciferMouthAnime}></div>
                        </div>

                        {/* 요리 오버레이 (위치 하단 고정) */}
                        {cookingStage !== "none" && (
                            <div className={styles.cookingPanOverlayDown}>
                                <img src="/images/super.png" alt="프라이팬" className={styles.placedPanImgDown} />
                                {cookingStage === "cooking" && <span className={styles.smokeEffectDown}>🔥 장작 3개 굽는 중...</span>}
                                {cookingStage === "done" && (
                                    <div className={styles.foodDoneDown} onClick={handleEatFood}>
                                        <span>✨ 클릭해서 먹이기</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className={styles.levelIndicator}>Lv.{userData.level} 벌크업: {userData.exp}/{requiredLogs}🪵</div>
                </div>

                {/* 오른쪽: 재료 보관소 */}
                <div className={styles.inventoryArea}>
                    <div className={`${styles.prefabCardClick} ${holdingItem === 'pan' ? styles.selectedCard : ''}`} onClick={() => setHoldingItem("pan")}>
                        <div className={styles.prefabIcon}>🍳</div>
                        <div>
                            <h3>마법 프라이팬 (🪵 3개 소비)</h3>
                            <p>클릭 후 캘시퍼 아궁이를 누르면 에너지를 채우는 요리를 합니다.</p>
                        </div>
                    </div>

                    <div className={`${styles.prefabCardClick} ${holdingItem === 'wood' ? styles.selectedCard : ''}`} onClick={() => setHoldingItem("wood")}>
                        <div className={styles.prefabIcon}>🪵</div>
                        <div>
                            <h3>보유 통나무 ({userData.logs}개)</h3>
                            <p>클릭 후 캘시퍼에게 주면 1개씩 소비하며 불기둥이 길어집니다.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CalciferGame;