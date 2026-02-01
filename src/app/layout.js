import './globals.css'
export const metadata = { title: 'Food Rescue', description: 'Connect surplus food with those in need' }
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>
}
