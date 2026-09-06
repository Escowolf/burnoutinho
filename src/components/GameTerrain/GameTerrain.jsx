import React from 'react';
import styles from './GameTerrain.module.css';

function GameTerrain({ className = '', children, onPointerDown, onPointerMove, onPointerUp, onPointerCancel }) {
  return (
    <div
      className={`${styles.terrain} ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {children}
    </div>
  );
}

export default GameTerrain;
