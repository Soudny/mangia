import { Injectable } from '@nestjs/common';
import { SlidingWindowThrottle } from './domain/sliding-window-throttle.js';

const ORDERS_PER_WINDOW = 6;
const WINDOW_MS = 10 * 60 * 1000;

@Injectable()
export class OrderThrottle extends SlidingWindowThrottle {
  constructor() {
    super(ORDERS_PER_WINDOW, WINDOW_MS);
  }
}
