import { Vector3 } from 'three';

export interface OrnamentData {
  id: number;
  chaosPos: Vector3;
  targetPos: Vector3;
  color: string;
  type: 'gem' | 'pearl' | 'light';
  speed: number;
  scale: number;
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureState {
  isHandDetected: boolean;
  isOpen: boolean; // true = unleash (chaos), false = form (tree)
  handPosition: { x: number; y: number }; // normalized -1 to 1
}

export enum AppState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}