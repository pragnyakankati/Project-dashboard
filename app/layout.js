import "./globals.css";

export const metadata = {
  title: "Project Analytics Dashboard",
  description: "Project tracking system"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}



