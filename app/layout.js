export const metadata = {
  title: "meetup — bengaluru",
  description: "Weekend meetup planner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
