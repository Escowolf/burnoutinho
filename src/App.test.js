import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the Burnoutinho experience', () => {
  render(<App />);
  expect(screen.getAllByRole('button', { name: /começar mais um dia/i })).toHaveLength(2);
  expect(screen.getByRole('heading', { name: /a jornada de neri/i })).toBeInTheDocument();
});
