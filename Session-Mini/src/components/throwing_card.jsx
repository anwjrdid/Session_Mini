import { useEffect, useRef } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

function throwing_card(){

    const clickHandler = () => {
        if (CardChoice === "Throwcard1") {
            selectCard('ThrowCard 1');
        }
        else if (CardChoice === "Throwcard2") {
            selectCard('ThrowCard 2');
        }
        else if (CardChoice === "Throwcard3") {
            selectCard('ThrowCard 3');
        }
    }

    return(
        <div>
            <div className={styles.container}>
                <Link to="/game">
                게임 시작
                </Link>
            </div>

            <div className={styles.home}>
                <Link to="/Home">
                나가기
                </Link>
            </div>

            <div className={styles.CardChoice}>
                <img src="" alt="ThrowCard 1" onClick={clickHandler} />
                <img src="" alt="ThrowCard 2" onClick={clickHandler} />
                <img src="" alt="ThrowCard 3" onClick={clickHandler} />
            </div>

            <button name="Card1" onClick={clickHandler}>Select Card1</button>
            <button name="Card2" onClick={clickHandler}>Select Card2</button>
            <button name="Card3" onClick={clickHandler}>Select Card3</button>
        </div>
    );
}

export default throwing_card;