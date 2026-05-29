import { useEffect, useState } from "react";
import styles from "./styles.module.css";

function ThrowingCard({ onWin }) {
    const [selectedCard, setSelectedCard] = useState(null);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [hoveredCard, setHoveredCard] = useState(null);
    const [currentObject, setCurrentObject] = useState(null);
    const [isObjectPressed, setIsObjectPressed] = useState(false);

    useEffect(() => {
        if (!gameStarted || timeLeft <= 0) {
            if (timeLeft <= 0 && gameStarted) {
                setGameStarted(false);
                setGameOver(true);
            }
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, gameStarted]);

    const spawnNextObject = () => {
        const types = ["wood", "ice", "stone"];
        const randomType = types[Math.floor(Math.random() * types.length)];
        setCurrentObject(randomType);
    };

    const startGame = () => {
        setGameStarted(true);
        setGameOver(false);
        setScore(0);
        setTimeLeft(60);
        setSelectedCard(null);
        setIsObjectPressed(false);
        spawnNextObject();
    };

    const selectCard = (cardType) => {
        if (!gameStarted) return;
        setSelectedCard(cardType);
    };

    const handleObjectClick = () => {
        if (!gameStarted || !selectedCard || !currentObject) return;

        const isCorrectTool =
            (currentObject === "wood" && selectedCard === "axe") ||
            (currentObject === "ice" && selectedCard === "torch") ||
            (currentObject === "stone" && selectedCard === "pickax");

        if (!isCorrectTool) return;

        setScore(prev => {
            const nextScore = prev + 1;
            if (nextScore % 10 === 0) {
                onWin?.(1);
            }
            return nextScore;
        });
        spawnNextObject();
    };

    const getObjectEmoji = (type) => {
        const emojis = { wood: "🌳", ice: "🧊", stone: "🪨" };
        return emojis[type];
    };

    const getCardImage = (type) => {
        const images = {
            axe: "/images/axe.png",
            pickax: "/images/pickax.png",
            torch: "/images/torch.png",
        };
        return images[type];
    };

    const getCardFanStyle = (card, index) => {
        const angles = [-14, 0, 14];
        const translatesX = [-18, 0, 18];
        const translatesY = [10, 0, 10];

        const isSelected = selectedCard === card;
        const isHovered = hoveredCard === card;

        let translateY = translatesY[index];
        if (isSelected) {
            translateY -= 50;
        } else if (isHovered && gameStarted) {
            translateY -= 25;
        }

        let zIndex = index === 1 ? 20 : 10;
        if (isHovered && gameStarted) zIndex = 40;
        if (isSelected) zIndex = 50;

        return {
            transform: `translateX(${translatesX[index]}px) translateY(${translateY}px) rotate(${angles[index]}deg)`,
            zIndex,
        };
    };

    const earnedLogs = Math.floor(score / 10);

    return (
        <div className={styles.throwingCardGame}>
            <div className={styles.throwingCardHeader}>
                <div className={`${styles.throwingCardBadge} ${styles.throwingCardTimeBadge}`}>
                    시간: {timeLeft}초
                </div>
                <div className={`${styles.throwingCardBadge} ${styles.throwingCardScoreBadge}`}>
                    점수: {score}
                </div>
                <div className={`${styles.throwingCardBadge} ${styles.throwingCardRewardBadge}`}>
                    획득 통나무: {earnedLogs}개
                </div>
            </div>

            <div className={styles.throwingCardStage}>
                {!gameStarted && !gameOver && (
                    <button className={styles.throwingCardStartBtn} onClick={startGame}>
                        게임 시작
                    </button>
                )}

                {gameStarted && currentObject && (
                    <button
                        type="button"
                        className={`${styles.throwingCardObject} ${isObjectPressed ? styles.throwingCardObjectPressed : ""}`}
                        onClick={handleObjectClick}
                        onMouseDown={() => setIsObjectPressed(true)}
                        onMouseUp={() => setIsObjectPressed(false)}
                        onMouseLeave={() => setIsObjectPressed(false)}
                        disabled={!selectedCard}
                        aria-label="목표 오브젝트"
                    >
                        {getObjectEmoji(currentObject)}
                    </button>
                )}
            </div>

            <div className={styles.throwingCardDeck}>
                {["axe", "pickax", "torch"].map((card, index) => {
                    const isSelected = selectedCard === card;
                    const isHovered = hoveredCard === card;

                    return (
                        <button
                            key={card}
                            type="button"
                            className={`${styles.throwingToolCard} ${isSelected ? styles.throwingToolCardSelected : ""} ${isHovered && gameStarted ? styles.throwingToolCardHovered : ""}`}
                            onClick={() => selectCard(card)}
                            onMouseEnter={() => setHoveredCard(card)}
                            onMouseLeave={() => setHoveredCard(null)}
                            disabled={!gameStarted}
                            style={getCardFanStyle(card, index)}
                        >
                            <img src={getCardImage(card)} alt={card} className={styles.throwingToolImage} />
                        </button>
                    );
                })}
            </div>

            {gameOver && (
                <div className={styles.throwingCardGameOver}>
                    <h1>게임 끝!</h1>
                    <p>최종 점수: {score}점</p>
                    <p>획득 통나무: {earnedLogs}개</p>
                    <button type="button" onClick={startGame}>
                        다시 시작
                    </button>
                </div>
            )}
        </div>
    );
}

export default ThrowingCard;
