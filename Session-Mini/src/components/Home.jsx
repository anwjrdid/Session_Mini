import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import styles from "./styles.module.css";
import CalciferGame from "./CalciferGame";
import Ball_Game from "./Ball_Game";
import ThrowingCard from "./ThrowingCard";

function Home() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userName, setUserName] = useState("");
    const [userData, setUserData] = useState({ level: 1, logs: 5, energy: 100, exp: 0 });
    
    const [activeGame, setActiveGame] = useState("none"); 
    const [typingText, setTypingText] = useState("");
    const [typingInput, setTypingInput] = useState("");
    const [score, setScore] = useState(0);

    const codeSnippets = [
        "@GetMapping(\"/users/{id}\")",
        "@Transactional",
        "return ResponseEntity.ok();",
        "private final UserRepository repo;",
        "INSERT INTO logs VALUES(1);"
    ];

    const toDBFields = (fields) => {
        const dbFields = {};
        if ("level" in fields) dbFields.Level = fields.level;
        if ("logs" in fields) dbFields.Tree = fields.logs;
        if ("energy" in fields) dbFields.Energy = fields.energy;
        if ("exp" in fields) dbFields.Exp = fields.exp;
        return dbFields;
    };

    useEffect(() => {
        if (!isLoggedIn || !userName) return;

        const timer = setInterval(async () => {
            setUserData(prev => {
                const nextEnergy = Math.max(prev.energy - 1, 0);
                supabase.from("lion_data").update({ Energy: nextEnergy }).eq("Name", userName).then();
                return { ...prev, energy: nextEnergy };
            });
        }, 60000); 

        return () => clearInterval(timer);
    }, [isLoggedIn, userName]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!userName.trim()) return;

        const { data } = await supabase.from("lion_data").select("*").eq("Name", userName).single();

        if (data) {
            setUserData({
                level: data.Level ?? 1,
                logs: data.Tree ?? 10,
                energy: data.Energy ?? 100,
                exp: data.Exp ?? 0,
            });
        } else {
            const initialData = { Name: userName, Level: 1, Tree: 10, Energy: 100, Exp: 0 };
            await supabase.from("lion_data").insert([initialData]);
            setUserData({ level: 1, logs: 10, energy: 100, exp: 0 });
        }
        setIsLoggedIn(true);
    };

    const syncWithDB = async (updatedFields) => {
        setUserData(prev => ({ ...prev, ...updatedFields }));
        const dbFields = toDBFields(updatedFields);
        if (Object.keys(dbFields).length > 0) {
            await supabase.from("lion_data").update(dbFields).eq("Name", userName);
        }
    };

    const startTypingGame = () => {
        setScore(0);
        setTypingInput("");
        setTypingText(codeSnippets[0]);
        setActiveGame("typing");
    };

    const handleTypingCheck = (e) => {
        const val = e.target.value;
        setTypingInput(val);

        if (val === typingText) {
            const nextIdx = Math.floor(Math.random() * codeSnippets.length);
            setTypingText(codeSnippets[nextIdx]);
            setTypingInput("");
            setScore(prev => {
                const nextScore = prev + 1;
                if (nextScore % 5 === 0) {
                    syncWithDB({ logs: userData.logs + 1 });
                }
                return nextScore;
            });
        }
    };

    const typingEarnedLogs = Math.floor(score / 5);
    const typingNextReward = 5 - (score % 5);

    if (!isLoggedIn) {
        return (
            <div className={styles.loginContainer}>
                <div className={styles.loginBox}>
                    <div className={styles.gameTitle}>수원대학교 멋사 FE 1조</div>
                    <p>이름을 입력해 주세요.<br/>로비와 기록에 표시됩니다.</p>
                    <form onSubmit={handleLogin}>
                        <label>닉네임</label>
                        <input 
                            type="text" 
                            placeholder="홍길동" 
                            value={userName} 
                            onChange={(e) => setUserName(e.target.value)} 
                        />
                        <button type="submit">로비 입장 🐾</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.lobbyContainer}>
            {/* 상단 프로필 바 */}
            <div className={styles.topProfileBar}>
                <span className={styles.schoolTag}>🏫 {userName}</span>
                <div className={styles.statBadges}>
                    <span>🪵 통나무: <strong>{userData.logs}개</strong></span>
                    <span>⚡ 에너지: <strong>{userData.energy}/100</strong></span>
                    <span>⭐ 캘시퍼 Lv: <strong>{userData.level}</strong></span>
                </div>
            </div>

            {/* 🎯 수정 포인트 1: 랭킹 전광판을 초록 박스에서 아예 탈출시켜 독립 배치 */}
            {/* <div className={styles.independentRankBoard}>
                <div className={styles.podium}>🏆 1등 양 / 2등 멋쟁이 사자</div>
            </div> */}

            {/* 메인 아일랜드 잔디 맵 (초록 박스) */}
            <div className={styles.islandMap}>
                {/* 중앙 캘시퍼 주방 난로 */}
                <div 
                    className={`${styles.mapObject} ${styles.interactiveBuilding}`} 
                    style={{ top: "25%", left: "15%" }}
                    onClick={() => setActiveGame("calcifer")}
                >
                    <div className={styles.buildingIcon}>🔥</div>
                    <div className={styles.buildingName}>캘시퍼의 주방</div>
                </div>

                {/* Last Commit 타이핑 방 */}
                <div 
                    className={`${styles.mapObject} ${styles.interactiveBuilding}`} 
                    style={{ top: "25%", left: "85%" }}
                    onClick={startTypingGame}
                >
                    <div className={styles.buildingIcon}>💻</div>
                    <div className={styles.buildingName}>Last Commit (타이핑)</div>
                </div>

                {/* SoundBall 경기장 */}
                <div 
                    className={`${styles.mapObject} ${styles.interactiveBuilding}`} 
                    style={{ top: "80%", left: "25%" }}
                    onClick={() => setActiveGame("ball")}
                >
                    <div className={styles.buildingIcon}>🔮</div>
                    <div className={styles.buildingName}> CatchBall 경기장</div>
                </div>

                {/* Throwing Card 훈련장 */}
                <div
                    className={`${styles.mapObject} ${styles.interactiveBuilding}`}
                    style={{ top: "75%", left: "72%" }}
                    onClick={() => setActiveGame("throwingCard")}
                >
                    <div className={styles.buildingIcon}>🃏</div>
                    <div className={styles.buildingName}>Throwing Card</div>
                </div>

                <div className={styles.wanderingCharacter}>🦁</div>
            </div>

            {/* 미니게임 팝업창 레이어 */}
            {activeGame !== "none" && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalWindow}>
                        <button className={styles.modalCloseBtn} onClick={() => setActiveGame("none")}>
                            ← 로비로 돌아가기
                        </button>
                        
                        <div className={styles.modalContent}>
                            {activeGame === "calcifer" && (
                                <CalciferGame 
                                    userData={userData} 
                                    syncWithDB={syncWithDB} 
                                />
                            )}
                            
                            {activeGame === "ball" && (
                                <Ball_Game onWin={(earnedLogs) => syncWithDB({ logs: userData.logs + earnedLogs })} />
                            )}

                            {activeGame === "throwingCard" && (
                                <ThrowingCard onWin={(earnedLogs) => syncWithDB({ logs: userData.logs + earnedLogs })} />
                            )}

                            {activeGame === "typing" && (
                                <div className={styles.typingGameWindow}>
                                    <h2>Last Commit</h2>
                                    <p>배포 마감이 코앞! 코드를 빠르고 정확하게 타이핑하세요!</p>
                                    <div className={styles.typingStats}>
                                        <span>성공 횟수: {score}번</span>
                                        <span style={{ marginLeft: "16px" }}>획득한 통나무: {typingEarnedLogs}개</span>
                                        <span style={{ marginLeft: "16px" }}>다음 보상까지: {typingNextReward}번</span>
                                    </div>
                                    <div className={styles.codeDisplay}>
                                        <pre>{typingText}</pre>
                                    </div>
                                    <input 
                                        type="text"
                                        className={styles.typingInputBox}
                                        value={typingInput}
                                        onChange={handleTypingCheck}
                                        placeholder="위 코드를 그대로 입력하세요..."
                                        autoFocus
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Home;
