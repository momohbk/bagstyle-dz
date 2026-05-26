import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders De Iraha brand in the navigation', () => {
  render(<App />);
  const brandElements = screen.getAllByText(/De Iraha/i);
  expect(brandElements.length).toBeGreaterThan(0);
});
