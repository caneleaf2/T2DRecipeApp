import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Unmount rendered trees and reset the DOM between tests.
afterEach(() => {
  cleanup();
});
