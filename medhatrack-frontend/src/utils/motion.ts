import { Transition, Variants } from 'motion/react';

export const FLUID_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_TRANSITIONS: Record<
  'hover' | 'card' | 'modal' | 'page' | 'reveal' | 'leaderboard',
  Transition
> = {
  hover: { duration: 0.175, ease: FLUID_EASE },
  card: { duration: 0.25, ease: FLUID_EASE },
  modal: { duration: 0.3, ease: FLUID_EASE },
  page: { duration: 0.36, ease: FLUID_EASE },
  reveal: { duration: 0.58, ease: FLUID_EASE },
  leaderboard: { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 },
};

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.page },
  exit: { opacity: 0, y: -6, transition: { duration: 0.2, ease: FLUID_EASE } },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

export const cardRevealVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.card,
  },
};

export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
};

export const modalSurfaceVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: MOTION_TRANSITIONS.modal },
  exit: { opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.2, ease: FLUID_EASE } },
};