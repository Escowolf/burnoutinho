import React from 'react';
import styled, { keyframes } from 'styled-components';

const drift = keyframes`
  0%, 100% { transform: translate3d(0, 14px, 0) scale(1); opacity: .28; }
  50% { transform: translate3d(18px, -18px, 0) scale(1.12); opacity: .48; }
`;

const rise = keyframes`
  0% { transform: translate3d(0, 35px, 0) scale(.6); opacity: 0; }
  15% { opacity: .7; }
  100% { transform: translate3d(30px, -180px, 0) scale(1); opacity: 0; }
`;

const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
`;

const Glow = styled.div`
  position: absolute;
  width: min(46vw, 620px);
  aspect-ratio: 1;
  right: -8%;
  top: 12%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 104, 34, .2), rgba(255, 174, 31, .08) 34%, transparent 70%);
  filter: blur(10px);
  animation: ${drift} 7s ease-in-out infinite;
`;

const Ember = styled.span`
  position: absolute;
  left: ${({ $left }) => `${$left}%`};
  bottom: ${({ $bottom }) => `${$bottom}%`};
  width: ${({ $size }) => `${$size}px`};
  height: ${({ $size }) => `${$size * 1.35}px`};
  border-radius: 50% 50% 45% 45%;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 10px ${({ $color }) => $color};
  opacity: 0;
  animation: ${rise} ${({ $duration }) => `${$duration}s`} ease-in infinite;
  animation-delay: ${({ $delay }) => `${$delay}s`};
`;

const embers = [
  [8, 3, 1, 5, 0, '#ff6a32'], [22, 2, 2, 7, 2, '#ffb51b'],
  [39, 2, 1, 6, 1, '#f2381d'], [58, 3, 2, 8, 3, '#ff8b25'],
  [74, 2, 1, 5, 4, '#ffb51b'], [91, 3, 2, 7, 1, '#f2381d'],
];

export default function AnimatedBackdrop() {
  return (
    <Backdrop aria-hidden="true">
      <Glow />
      {embers.map(([left, size, bottom, duration, delay, color], index) => (
        <Ember key={index} $left={left} $size={size} $bottom={bottom} $duration={duration} $delay={delay} $color={color} />
      ))}
    </Backdrop>
  );
}
