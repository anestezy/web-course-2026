import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import './globals.css';

export const metadata = {
  title: 'Zen-Money — лабораторная 12-13',
  description: 'Учёт доходов и расходов на Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="header">
          <h1>Zen-Money</h1>
          <nav>
            <Link href="/">Операции</Link>
            <Link href="/add">Добавить</Link>
          </nav>
          <ThemeToggle />
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}