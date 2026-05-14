import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

const Pocket = () => {
    return (
        <div className={styles.container}>
            <Link to="/" className={styles.homeButton}>
                HOME
            </Link>
        </div>
    )
}

export default Pocket;

// 몬스터볼 이미지, 포켓몬 이미지.. 